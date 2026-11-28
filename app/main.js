// NusaStat app shell: hash routing, global state, search, sorting, CSV, theme.
import * as D from "./data.js";
import { renderRoute } from "./views.js";

const state = {
  year: 2025,
  currency: "IDR",
  theme: "light",
  compare: ["jawa-barat", "dki-jakarta", "kalimantan-timur"],
};
try {
  const saved = JSON.parse(localStorage.getItem("nusastat") || "{}");
  if (saved.theme) state.theme = saved.theme;
  if (saved.currency) state.currency = saved.currency;
  if (saved.year) state.year = saved.year;
} catch (e) { /* storage unavailable: keep defaults */ }
function saveState() {
  try { localStorage.setItem("nusastat", JSON.stringify({ theme: state.theme, currency: state.currency, year: state.year })); } catch (e) { /* ignore */ }
}
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const NAV = [
  ["", "Dashboard"], ["/population", "Population"], ["/economy", "Economy"],
  ["/prices", "Prices"], ["/labour", "Labour"], ["/regions", "Regions"],
  ["/compare", "Compare"], ["/about", "About"],
];
function route() {
  const h = location.hash.replace(/^#/, "") || "/";
  return h.startsWith("/") ? h : "/" + h;
}
function render() {
  const r = route();
  document.documentElement.setAttribute("data-theme", state.theme);
  $("#theme-btn").textContent = state.theme === "light" ? "Dark" : "Light";
  $$(".nav-link").forEach((a) => {
    const href = a.getAttribute("href").replace(/^#/, "") || "/";
    a.classList.toggle("active", href === r || (r.startsWith("/province/") && href === "/regions"));
  });
  $("#view").innerHTML = renderRoute(r, state);
  bindPage();
  window.scrollTo(0, 0);
}
function bindPage() {
  const ys = $("#year-select");
  if (ys) ys.addEventListener("change", () => { state.year = parseInt(ys.value, 10); saveState(); render(); });
  const cs = $("#currency-select");
  if (cs) cs.addEventListener("change", () => { state.currency = cs.value; saveState(); render(); });
  $$(".compare-select").forEach((sel) => sel.addEventListener("change", () => {
    const slot = parseInt(sel.dataset.slot, 10);
    const next = [...state.compare];
    next[slot] = sel.value;
    state.compare = next.filter(Boolean);
    render();
  }));
  // Sortable tables: click a header to sort its column (numeric when data-type=num).
  $$("table.sortable th[data-key]").forEach((th) => th.addEventListener("click", () => {
    const table = th.closest("table");
    const idx = Array.from(th.parentNode.children).indexOf(th);
    const num = th.dataset.type === "num";
    const asc = th.dataset.dir !== "asc";
    $$("th", table).forEach((t) => delete t.dataset.dir);
    th.dataset.dir = asc ? "asc" : "desc";
    const rows = $$("tbody tr", table);
    rows.sort((a, b) => {
      const av = a.children[idx].dataset.v ?? a.children[idx].textContent;
      const bv = b.children[idx].dataset.v ?? b.children[idx].textContent;
      const c = num ? parseFloat(av) - parseFloat(bv) : String(av).localeCompare(String(bv));
      return asc ? c : -c;
    });
    rows.forEach((row) => table.querySelector("tbody").appendChild(row));
  }));
  // Table search boxes filter the table on the same page.
  $$(".table-search").forEach((input) => input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    const table = input.closest("section").querySelector("table");
    if (!table) return;
    $$("tbody tr", table).forEach((row) => { row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none"; });
  }));
  // CSV download: the visible rows of the named table, as a real file.
  $$("[data-csv]").forEach((btn) => btn.addEventListener("click", () => {
    const table = document.getElementById(btn.dataset.csv);
    if (!table) return;
    const lines = [];
    $$("tr", table).forEach((tr) => {
      const cells = $$("th, td", tr).filter((c) => c.style.display !== "none" && c.closest("tr").style.display !== "none");
      if (!cells.length) return;
      lines.push(cells.map((c) => '"' + c.textContent.trim().replace(/\s*↕\s*/g, "").replace(/"/g, '""') + '"').join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = btn.dataset.csv + "-" + state.year + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }));
}
// Global search: provinces and pages, keyboard shortcut "/".
const SEARCH_INDEX = [
  ...D.PROVINCES.map((p) => ({ label: p.name + " (province)", href: "#/province/" + p.slug, hay: (p.name + " " + p.capital + " " + p.island).toLowerCase() })),
  ...NAV.map(([r, n]) => ({ label: n + " (page)", href: "#" + (r || "/"), hay: n.toLowerCase() })),
  { label: "Compare provinces (page)", href: "#/compare", hay: "compare comparison" },
  { label: "About NusaStat (page)", href: "#/about", hay: "about methodology source" },
];
function bindSearch() {
  const input = $("#global-search"), box = $("#search-results");
  const close = () => { box.innerHTML = ""; box.hidden = true; };
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { close(); return; }
    const hits = SEARCH_INDEX.filter((i) => i.hay.includes(q)).slice(0, 8);
    if (!hits.length) { box.innerHTML = `<div class="search-empty">No results for "${input.value.trim()}"</div>`; box.hidden = false; return; }
    box.innerHTML = hits.map((h) => `<a class="search-hit" href="${h.href}">${h.label}</a>`).join("");
    box.hidden = false;
  });
  input.addEventListener("keydown", (e) => { if (e.key === "Escape") { input.value = ""; close(); input.blur(); } });
  box.addEventListener("click", (e) => { if (e.target.closest("a")) { input.value = ""; close(); } });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search-wrap")) close(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== input && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); input.focus();
    }
  });
}
function buildNav() {
  $("#main-nav").innerHTML = NAV.map(([r, n]) => `<a class="nav-link" href="#${r || "/"}">${n}</a>`).join("");
  $("#nav-toggle").addEventListener("click", () => {
    const nav = $("#main-nav");
    nav.classList.toggle("open");
    $("#nav-toggle").setAttribute("aria-expanded", nav.classList.contains("open") ? "true" : "false");
  });
  $$(".nav-link").forEach((a) => a.addEventListener("click", () => $("#main-nav").classList.remove("open")));
  $("#theme-btn").addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    saveState(); render();
  });
}
buildNav();
bindSearch();
window.addEventListener("hashchange", render);
render();
