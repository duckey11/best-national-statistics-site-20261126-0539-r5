// NusaStat views: one renderer per page. All numbers come from data.js, so the
// same province and year always show the same figure on every page.
import * as D from "./data.js";
import { lineChart, barChart, stackedBars, donut, pyramid, sparkline } from "./charts.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fmt = D.fmtNum;
const YEAR = (st) => st.year;
function card(label, value, sub, delta) {
  return `<div class="stat-card"><div class="stat-label">${esc(label)}</div><div class="stat-value">${value}</div><div class="stat-sub">${esc(sub)}${delta ? ` <span class="delta ${delta.startsWith("-") ? "down" : "up"}">${esc(delta)}</span>` : ""}</div></div>`;
}
function deltaStr(now, prev, suffix = "%") {
  const d = ((now / prev) - 1) * 100;
  return (d >= 0 ? "+" : "") + d.toFixed(1) + suffix;
}
function section(title, inner, note) {
  return `<section class="panel"><h2>${esc(title)}</h2>${inner}${note ? `<p class="note">${esc(note)}</p>` : ""}</section>`;
}
function toolbar(st, opts = {}) {
  const years = D.YEARS.map((y) => `<option value="${y}" ${y === st.year ? "selected" : ""}>${y}</option>`).join("");
  return `<div class="toolbar"><label>Year <select id="year-select" aria-label="Year">${years}</select></label>
  <label>Currency <select id="currency-select" aria-label="Currency"><option value="IDR" ${st.currency === "IDR" ? "selected" : ""}>IDR</option><option value="USD" ${st.currency === "USD" ? "selected" : ""}>USD</option></select></label>
  ${opts.extra || ""}<span class="fx-note">Exchange rate: Rp 15,500 per US$ (fixed for display)</span></div>`;
}
function csvBtn(id, label = "Download CSV") { return `<button class="btn" data-csv="${id}">${esc(label)}</button>`; }
function searchBox(id, ph) { return `<input class="table-search" id="${id}" type="search" placeholder="${esc(ph)}" aria-label="${esc(ph)}">`; }
export function topProvinces(year, n, key) {
  return [...D.PROVINCES].sort((a, b) => key(b, year) - key(a, year)).slice(0, n);
}
function provinceTable(st, rows, cols, tableId) {
  const head = cols.map((c) => `<th data-key="${c.key}" data-type="${c.type || "text"}">${esc(c.label)} \u2195</th>`).join("");
  const body = rows.map((r) => `<tr>${cols.map((c) => `<td data-v="${esc(c.raw ? c.raw(r) : c.val(r))}">${c.val(r)}</td>`).join("")}</tr>`).join("");
  return `<table class="data-table sortable" id="${tableId}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

export function renderDashboard(st) {
  const y = st.year, prev = y - 1;
  const pop = D.nationalPop(y), gdp = D.nationalGrdp(y), gpc = D.nationalGpc(y);
  const infl = D.NATIONAL_INFL[y], un = D.nationalUnemp(y), pov = D.nationalPoverty(y), hdi = D.nationalHdi(y);
  const dPop = y > 2015 ? deltaStr(pop, D.nationalPop(prev)) : "base year";
  const dGdp = y > 2015 ? deltaStr(gdp, D.nationalGrdp(prev)) : "base year";
  const topPop = topProvinces(y, 5, (p, yy) => D.popAt(p, yy));
  const topGpc = topProvinces(y, 1, (p, yy) => D.gpcAt(p, yy))[0];
  const fast = topProvinces(y, 1, (p) => p.growth)[0];
  const lowUn = [...D.PROVINCES].sort((a, b) => D.unempAt(a, y) - D.unempAt(b, y))[0];
  const bigGdp = topProvinces(y, 1, (p, yy) => D.grdpAt(p, yy))[0];
  const findings = [
    `Largest economy: ${bigGdp.name} at ${D.moneyLabel(D.grdpAt(bigGdp, y), st.currency)} in ${y}.`,
    `Highest GRDP per capita: ${topGpc.name}, ${D.moneyLabel(D.gpcAt(topGpc, y) / 1000, st.currency)} per person (${st.currency === "USD" ? "US$" : "Rp " + fmt(D.gpcAt(topGpc, y), 1) + " million"}).`,
    `Fastest-growing province: ${fast.name}, ${fmt(fast.growth, 2)}% population growth a year.`,
    `Lowest unemployment: ${lowUn.name}, ${fmt(D.unempAt(lowUn, y), 1)}% in ${y}.`,
    `Java holds ${fmt(D.PROVINCES.filter((p) => p.island === "Java").reduce((s, p) => s + D.popAt(p, y), 0) / pop * 100, 1)}% of the population on 7% of the land.`,
    `National inflation eased to ${fmt(infl, 2)}% in ${y}, from ${fmt(D.NATIONAL_INFL[2022], 2)}% in 2022.`,
  ];
  const top10 = topProvinces(y, 10, (p, yy) => D.popAt(p, yy));
  return `${toolbar(st)}
  <h1>Indonesia at a glance, ${y}</h1>
  <p class="lede">NusaStat is the national statistics portal of Indonesia: population, economy, prices, labour and regions, 2015 to ${y}, from one consistent dataset. Figures are illustrative and built to add up.</p>
  <div class="stat-grid">
    ${card("Population", fmt(pop, 1) + " million", "38 provinces", dPop)}
    ${card("GDP (nominal)", D.moneyLabel(gdp, st.currency), "All provinces combined", dGdp)}
    ${card("GDP per capita", st.currency === "USD" ? "$" + fmt(gpc * 1e6 / D.FX_IDR_USD, 0) : "Rp " + fmt(gpc, 1) + " million", "National average", y > 2015 ? deltaStr(gpc, D.nationalGpc(prev)) : "")}
    ${card("Inflation", fmt(infl, 2) + "%", "Year on year, CPI", y > 2015 ? ((infl - D.NATIONAL_INFL[prev] >= 0 ? "+" : "") + (infl - D.NATIONAL_INFL[prev]).toFixed(2) + " pp") : "")}
    ${card("Unemployment", fmt(un, 2) + "%", "Labour-force weighted", y > 2015 ? ((un - D.nationalUnemp(prev) >= 0 ? "+" : "") + (un - D.nationalUnemp(prev)).toFixed(2) + " pp") : "")}
    ${card("Poverty rate", fmt(pov, 1) + "%", "Share of population", y > 2015 ? ((pov - D.nationalPoverty(prev) >= 0 ? "+" : "") + (pov - D.nationalPoverty(prev)).toFixed(2) + " pp") : "")}
    ${card("Human Development Index", fmt(hdi, 2), "0 to 100 scale", y > 2015 ? ((hdi - D.nationalHdi(prev) >= 0 ? "+" : "") + (hdi - D.nationalHdi(prev)).toFixed(2) + " pts") : "")}
    ${card("Provinces", "38", "6 island groups", "")}
  </div>
  <div class="grid-2">
    ${section("GDP trend, 2015-2025", lineChart({ points: D.YEARS.map((yy) => [String(yy), Math.round(D.nationalGrdp(yy))]), title: "Nominal GDP, trillion IDR", yfmt: (v) => "Rp " + fmt(v, 0) + "T" }), "Nominal GDP grew every year in the series; the 2020 slowdown is visible in the growth rate, not the level.")}
    ${section("Most populous provinces, " + y, barChart({ items: topPop.map((p) => [p.name.replace(" Islands", ""), +D.popAt(p, y).toFixed(2)]), horizontal: true, yfmt: (v) => fmt(v, 1) + "m", title: "Population, million" }), "West Java alone holds about 18% of the national population.")}
  </div>
  ${section("Key findings, " + y, `<ul class="findings">${findings.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`, "Findings are computed from the dataset, not typed by hand.")}
  ${section("Top 10 provinces by population, " + y, `<div class="table-tools">${searchBox("search-top10", "Search provinces...")}${csvBtn("tbl-top10")}</div>` + provinceTable(st, top10, [
    { key: "name", label: "Province", val: (p) => `<a href="#/province/${p.slug}">${esc(p.name)}</a>`, raw: (p) => p.name },
    { key: "island", label: "Island", val: (p) => esc(p.island), raw: (p) => p.island },
    { key: "pop", label: "Population (m)", type: "num", val: (p) => fmt(D.popAt(p, y), 2), raw: (p) => D.popAt(p, y).toFixed(2) },
    { key: "gpc", label: "GRDP / capita (Rp m)", type: "num", val: (p) => fmt(D.gpcAt(p, y), 1), raw: (p) => D.gpcAt(p, y).toFixed(1) },
    { key: "unemp", label: "Unemployment %", type: "num", val: (p) => fmt(D.unempAt(p, y), 1), raw: (p) => D.unempAt(p, y).toFixed(1) },
    { key: "hdi", label: "HDI", type: "num", val: (p) => fmt(D.hdiAt(p, y), 2), raw: (p) => D.hdiAt(p, y).toFixed(2) },
  ], "tbl-top10"), "Click a column header to sort. Source: NusaStat illustrative dataset, " + y + ".")}`;
}

export function renderPopulation(st) {
  const y = st.year;
  const rows = [...D.PROVINCES].sort((a, b) => D.popAt(b, y) - D.popAt(a, y));
  return `${toolbar(st)}
  <h1>Population</h1><p class="lede">Indonesia had ${fmt(D.nationalPop(y), 1)} million people in ${y}, growing ${fmt(D.PROVINCES.reduce((s, p) => s + p.growth * D.popAt(p, y), 0) / D.nationalPop(y), 2)}% a year on a population-weighted basis.</p>
  <div class="grid-2">
    ${section("Age pyramid, 2025", pyramid({ rows: D.PYRAMID, title: "Share of population by age group" }), "Indonesia is still young: the median age is about 30, and the working-age share keeps rising.")}
    ${section("Population trend, 2015-2025", lineChart({ points: D.YEARS.map((yy) => [String(yy), +D.nationalPop(yy).toFixed(1)]), title: "National population, million", yfmt: (v) => fmt(v, 0) + "m" }), "From " + fmt(D.nationalPop(2015), 1) + " million in 2015 to " + fmt(D.nationalPop(2025), 1) + " million in 2025.")}
  </div>
  ${section("Population growth by province, " + y, barChart({ items: [...D.PROVINCES].sort((a, b) => b.growth - a.growth).slice(0, 10).map((p) => [p.name.replace(" Islands", ""), p.growth]), horizontal: true, yfmt: (v) => fmt(v, 2) + "%", title: "Annual growth, %", color: "#178a6b" }), "Riau Islands and East Kalimantan grow fastest, driven by industry and the new capital region.")}
  ${section("All 38 provinces, " + y, `<div class="table-tools">${searchBox("search-pop", "Search provinces...")}${csvBtn("tbl-pop")}</div>` + provinceTable(st, rows, [
    { key: "name", label: "Province", val: (p) => `<a href="#/province/${p.slug}">${esc(p.name)}</a>`, raw: (p) => p.name },
    { key: "pop", label: "Population (m)", type: "num", val: (p) => fmt(D.popAt(p, y), 2), raw: (p) => D.popAt(p, y).toFixed(2) },
    { key: "density", label: "Density / km2", type: "num", val: (p) => fmt(D.densityAt(p, y), 0), raw: (p) => D.densityAt(p, y).toFixed(0) },
    { key: "growth", label: "Growth % / yr", type: "num", val: (p) => fmt(p.growth, 2), raw: (p) => p.growth.toFixed(2) },
    { key: "capital", label: "Capital", val: (p) => esc(p.capital), raw: (p) => p.capital },
  ], "tbl-pop"), "Density uses province land area. Totals add to the national figure on the Dashboard. Source: NusaStat illustrative dataset, " + y + ".")}`;
}

export function renderEconomy(st) {
  const y = st.year;
  const shares = D.sectorShares(y);
  const rows = [...D.PROVINCES].sort((a, b) => D.grdpAt(b, y) - D.grdpAt(a, y));
  const series = D.SECTORS.map((name, i) => { const s = D.YEARS.map((yy) => D.sectorShares(yy)[i]); s.name = name; return s; });
  return `${toolbar(st)}
  <h1>Economy</h1><p class="lede">Nominal GDP was ${D.moneyLabel(D.nationalGrdp(y), st.currency)} in ${y}, or ${st.currency === "USD" ? "$" + fmt(D.nationalGpc(y) * 1e6 / D.FX_IDR_USD, 0) : "Rp " + fmt(D.nationalGpc(y), 1) + " million"} per person.</p>
  <div class="grid-2">
    ${section("GDP and GDP per capita, 2015-2025", lineChart({ points: D.YEARS.map((yy) => [String(yy), Math.round(D.nationalGrdp(yy))]), points2: D.YEARS.map((yy) => [String(yy), Math.round(D.nationalGpc(yy) * 40)]), label: "GDP (trillion IDR)", label2: "GDP per capita x40", title: "Nominal GDP, trillion IDR", yfmt: (v) => "Rp " + fmt(v, 0) + "T" }), "The gold line is GDP per capita scaled x40 so both series share one chart; exact values are in the table below.")}
    ${section("GRDP per capita, top 10, " + y, barChart({ items: topProvinces(y, 10, (p, yy) => D.gpcAt(p, yy)).map((p) => [p.name.replace(" Islands", ""), +D.gpcAt(p, y).toFixed(1)]), horizontal: true, yfmt: (v) => fmt(v, 0), title: "Million IDR per person", color: "#178a6b" }), "DKI Jakarta leads by a wide margin; resource provinces follow.")}
  </div>
  ${section("Sector shares of GDP, 2015-2025", stackedBars({ years: D.YEARS, series, colors: ["#0b4f8a", "#c9971c", "#178a6b", "#7a4a9e", "#c75b39", "#4a7fb5"], title: "Each year sums to 100%" }), "Manufacturing stays the largest single sector while services keep gaining share.")}
  ${section("GRDP by province, " + y, `<div class="table-tools">${searchBox("search-econ", "Search provinces...")}${csvBtn("tbl-econ")}</div>` + provinceTable(st, rows, [
    { key: "name", label: "Province", val: (p) => `<a href="#/province/${p.slug}">${esc(p.name)}</a>`, raw: (p) => p.name },
    { key: "grdp", label: "GRDP (Rp trillion)", type: "num", val: (p) => fmt(D.grdpAt(p, y), 0), raw: (p) => D.grdpAt(p, y).toFixed(1) },
    { key: "gpc", label: "GRDP / capita (Rp m)", type: "num", val: (p) => fmt(D.gpcAt(p, y), 1), raw: (p) => D.gpcAt(p, y).toFixed(1) },
    { key: "share", label: "Share of GDP %", type: "num", val: (p) => fmt(D.grdpAt(p, y) / D.nationalGrdp(y) * 100, 2), raw: (p) => (D.grdpAt(p, y) / D.nationalGrdp(y) * 100).toFixed(2) },
    { key: "pop", label: "Population (m)", type: "num", val: (p) => fmt(D.popAt(p, y), 2), raw: (p) => D.popAt(p, y).toFixed(2) },
  ], "tbl-econ"), "GRDP is population times GRDP per capita, so province rows sum to national GDP. Source: NusaStat illustrative dataset, " + y + ".")}`;
}

export function renderPrices(st) {
  const y = st.year;
  const groups = D.cpiGroupInfl(y);
  const rows = [...D.PROVINCES].sort((a, b) => D.inflAt(b, y) - D.inflAt(a, y));
  return `${toolbar(st)}
  <h1>Prices and inflation</h1><p class="lede">National CPI inflation was ${fmt(D.NATIONAL_INFL[y], 2)}% in ${y}. The 2022 spike to 5.51% followed the fuel-price adjustment; inflation has stayed below 3% since 2023.</p>
  <div class="grid-2">
    ${section("Inflation trend, 2015-2025", lineChart({ points: D.YEARS.map((yy) => [String(yy), D.NATIONAL_INFL[yy]]), title: "CPI inflation, % year on year", yfmt: (v) => fmt(v, 1) + "%" }), "Annual average CPI inflation, national. Source: NusaStat illustrative dataset.")}
    ${section("Inflation by expenditure group, " + y, barChart({ items: D.CPI_GROUPS.map((g) => [g, groups[g]]), yfmt: (v) => fmt(v, 1) + "%", title: "CPI inflation by group, %", color: "#c75b39" }), "Food prices move the headline most; housing and education are the steadiest groups.")}
  </div>
  ${section("CPI inflation by province, " + y, `<div class="table-tools">${searchBox("search-price", "Search provinces...")}${csvBtn("tbl-price")}</div>` + provinceTable(st, rows, [
    { key: "name", label: "Province", val: (p) => `<a href="#/province/${p.slug}">${esc(p.name)}</a>`, raw: (p) => p.name },
    { key: "infl", label: "Inflation %", type: "num", val: (p) => fmt(D.inflAt(p, y), 2), raw: (p) => D.inflAt(p, y).toFixed(2) },
    { key: "food", label: "Food group %", type: "num", val: () => fmt(groups.Food, 2), raw: () => groups.Food.toFixed(2) },
    { key: "cpi", label: "CPI index (2015=100)", type: "num", val: (p) => fmt(D.YEARS.filter((yy) => yy <= y).reduce((acc, yy) => acc * (1 + D.inflAt(p, yy) / 100), 100), 1), raw: (p) => D.YEARS.filter((yy) => yy <= y).reduce((acc, yy) => acc * (1 + D.inflAt(p, yy) / 100), 100).toFixed(1) },
  ], "tbl-price"), "The CPI index compounds each province's annual inflation from a 2015 base of 100. Source: NusaStat illustrative dataset, " + y + ".")}`;
}

export function renderLabour(st) {
  const y = st.year;
  const rows = [...D.PROVINCES].sort((a, b) => D.unempAt(b, y) - D.unempAt(a, y));
  const empParts = D.SECTORS.map((s) => [s, D.EMPLOY_SHARES[s]]);
  return `${toolbar(st)}
  <h1>Labour</h1><p class="lede">Unemployment was ${fmt(D.nationalUnemp(y), 2)}% in ${y} and labour-force participation ${fmt(D.LFPR[y], 1)}%. The 2020 pandemic peak of ${fmt(D.nationalUnemp(2020), 2)}% has fully unwound.</p>
  <div class="grid-2">
    ${section("Unemployment and participation, 2015-2025", lineChart({ points: D.YEARS.map((yy) => [String(yy), +D.nationalUnemp(yy).toFixed(2)]), points2: D.YEARS.map((yy) => [String(yy), D.LFPR[yy] / 10]), label: "Unemployment %", label2: "Participation / 10", title: "Unemployment %, participation shown / 10", yfmt: (v) => fmt(v, 1) + "%" }), "Gold line is participation divided by 10 so both series fit one scale; the table gives exact participation by year in the About method note.")}
    ${section("Where people work, " + y, donut({ parts: empParts, title: "Employment by sector" }), "Services and agriculture together employ almost 58% of workers; manufacturing employs about 14%.")}
  </div>
  ${section("Unemployment and minimum wage by province, " + y, `<div class="table-tools">${searchBox("search-lab", "Search provinces...")}${csvBtn("tbl-lab")}</div>` + provinceTable(st, rows, [
    { key: "name", label: "Province", val: (p) => `<a href="#/province/${p.slug}">${esc(p.name)}</a>`, raw: (p) => p.name },
    { key: "unemp", label: "Unemployment %", type: "num", val: (p) => fmt(D.unempAt(p, y), 1), raw: (p) => D.unempAt(p, y).toFixed(1) },
    { key: "wage", label: "Min. wage (Rp m / month)", type: "num", val: (p) => fmt(D.wageAt(p, y), 2), raw: (p) => D.wageAt(p, y).toFixed(2) },
    { key: "labour", label: "Labour force (m)", type: "num", val: (p) => fmt(D.labourAt(p, y), 2), raw: (p) => D.labourAt(p, y).toFixed(2) },
    { key: "hdi", label: "HDI", type: "num", val: (p) => fmt(D.hdiAt(p, y), 2), raw: (p) => D.hdiAt(p, y).toFixed(2) },
  ], "tbl-lab"), "National unemployment is the labour-force-weighted mean of these rows. Source: NusaStat illustrative dataset, " + y + ".")}`;
}

export function renderRegions(st) {
  const y = st.year;
  const cards = D.ISLANDS.map((isl) => {
    const ps = D.PROVINCES.filter((p) => p.island === isl);
    const pop = ps.reduce((s, p) => s + D.popAt(p, y), 0);
    const gdp = ps.reduce((s, p) => s + D.grdpAt(p, y), 0);
    const un = ps.reduce((s, p) => s + D.labourAt(p, y) * D.unempAt(p, y), 0) / ps.reduce((s, p) => s + D.labourAt(p, y), 0);
    return `<article class="island-card"><h3>${esc(isl)}</h3><div class="island-num">${fmt(pop, 1)}m people</div><p>${ps.length} provinces &middot; ${D.moneyLabel(gdp, st.currency)} GDP &middot; ${fmt(un, 1)}% unemployment &middot; ${fmt(gdp / pop, 1)}m GRDP per capita</p><p class="island-provs">${ps.map((p) => `<a href="#/province/${p.slug}">${esc(p.name)}</a>`).join(" &middot; ")}</p></article>`;
  }).join("");
  const rows = [...D.PROVINCES].sort((a, b) => D.popAt(b, y) - D.popAt(a, y));
  return `${toolbar(st)}
  <h1>Regions</h1><p class="lede">Indonesia spans six island groups and 38 provinces. Java is home to most people; Kalimantan and Papua hold most of the land and the resources.</p>
  <div class="island-grid">${cards}</div>
  ${section("All provinces with population trend, " + y, `<div class="table-tools">${searchBox("search-reg", "Search provinces...")}${csvBtn("tbl-reg")}</div><table class="data-table sortable" id="tbl-reg"><thead><tr><th data-key="name">Province \u2195</th><th data-key="island">Island \u2195</th><th data-key="pop" data-type="num">Population (m) \u2195</th><th>Trend 2015-${y}</th><th data-key="gpc" data-type="num">GRDP / capita (Rp m) \u2195</th></tr></thead><tbody>${rows.map((p) => `<tr><td data-v="${esc(p.name)}"><a href="#/province/${p.slug}">${esc(p.name)}</a></td><td data-v="${esc(p.island)}">${esc(p.island)}</td><td data-v="${D.popAt(p, y).toFixed(2)}">${fmt(D.popAt(p, y), 2)}</td><td>${sparkline(D.YEARS.map((yy) => D.popAt(p, yy)))}</td><td data-v="${D.gpcAt(p, y).toFixed(1)}">${fmt(D.gpcAt(p, y), 1)}</td></tr>`).join("")}</tbody></table>`, "Click any province name to open its detail page. Source: NusaStat illustrative dataset, " + y + ".")}`;
}

export function renderCompare(st) {
  const y = st.year;
  const chosen = (st.compare || []).map((s) => D.provinceBySlug(s)).filter(Boolean);
  const opts = D.PROVINCES.map((p) => `<option value="${p.slug}">${esc(p.name)}</option>`).join("");
  const pickers = [0, 1, 2].map((i) => `<label>Province ${i + 1} <select class="compare-select" data-slot="${i}"><option value="">-- choose --</option>${D.PROVINCES.map((p) => `<option value="${p.slug}" ${chosen[i] && chosen[i].slug === p.slug ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>`).join("");
  let body = `<p class="lede">Pick two or three provinces to compare side by side. The national average is shown as a reference line on every chart.</p>`;
  if (chosen.length < 2) {
    body += `<p class="empty-note">Choose at least two provinces above to see the comparison. Try West Java, DKI Jakarta and East Kalimantan.</p>`;
  } else {
    const metrics = [
      ["Population (million)", (p) => fmt(D.popAt(p, y), 2), (p) => D.popAt(p, y), "max"],
      ["GRDP (Rp trillion)", (p) => fmt(D.grdpAt(p, y), 0), (p) => D.grdpAt(p, y), "max"],
      ["GRDP per capita (Rp m)", (p) => fmt(D.gpcAt(p, y), 1), (p) => D.gpcAt(p, y), "max"],
      ["Unemployment (%)", (p) => fmt(D.unempAt(p, y), 1), (p) => D.unempAt(p, y), "min"],
      ["HDI", (p) => fmt(D.hdiAt(p, y), 2), (p) => D.hdiAt(p, y), "max"],
      ["Poverty (%)", (p) => fmt(D.povertyAt(p, y), 1), (p) => D.povertyAt(p, y), "min"],
      ["Min. wage (Rp m)", (p) => fmt(D.wageAt(p, y), 2), (p) => D.wageAt(p, y), "max"],
      ["Inflation (%)", (p) => fmt(D.inflAt(p, y), 2), (p) => D.inflAt(p, y), "min"],
    ];
    const cards = chosen.map((p) => `<div class="stat-card"><div class="stat-label">${esc(p.name)}</div><div class="stat-value">${fmt(D.popAt(p, y), 2)}m</div><div class="stat-sub">${esc(p.capital)}, ${esc(p.island)} &middot; GRDP ${D.moneyLabel(D.grdpAt(p, y), st.currency)}</div></div>`).join("");
    const rows = metrics.map(([label, f, num, dir]) => {
      const vals = chosen.map((p) => num(p));
      const best = dir === "max" ? Math.max(...vals) : Math.min(...vals);
      return `<tr><td>${esc(label)}</td>${chosen.map((p, i) => `<td class="${vals[i] === best ? "winner" : ""}">${f(p)}</td>`).join("")}<td>${label.includes("Population") ? fmt(D.nationalPop(y), 1) + "m" : label.includes("GRDP (Rp") ? D.moneyLabel(D.nationalGrdp(y), st.currency) : label.includes("per capita") ? fmt(D.nationalGpc(y), 1) : label.includes("Unemployment") ? fmt(D.nationalUnemp(y), 2) : label.includes("HDI") ? fmt(D.nationalHdi(y), 2) : label.includes("Poverty") ? fmt(D.nationalPoverty(y), 1) : label.includes("wage") ? fmt(D.PROVINCES.reduce((s, p) => s + D.wageAt(p, y), 0) / 38, 2) : fmt(D.NATIONAL_INFL[y], 2)}</td></tr>`;
    }).join("");
    body += `<div class="stat-grid">${cards}</div>
    <div class="grid-2">
    ${section("Population trend", lineChart({ points: D.YEARS.map((yy) => [String(yy), +D.popAt(chosen[0], yy).toFixed(2)]), points2: D.YEARS.map((yy) => [String(yy), +D.popAt(chosen[1], yy).toFixed(2)]), points3: chosen[2] ? D.YEARS.map((yy) => [String(yy), +D.popAt(chosen[2], yy).toFixed(2)]) : null, label: chosen[0].name, label2: chosen[1].name, label3: chosen[2] ? chosen[2].name : "", title: "Population, million", yfmt: (v) => fmt(v, 1) + "m" }), "National total in " + y + ": " + fmt(D.nationalPop(y), 1) + " million.")}
    ${section("GRDP per capita trend", lineChart({ points: D.YEARS.map((yy) => [String(yy), +D.gpcAt(chosen[0], yy).toFixed(1)]), points2: D.YEARS.map((yy) => [String(yy), +D.gpcAt(chosen[1], yy).toFixed(1)]), points3: chosen[2] ? D.YEARS.map((yy) => [String(yy), +D.gpcAt(chosen[2], yy).toFixed(1)]) : null, label: chosen[0].name, label2: chosen[1].name, label3: chosen[2] ? chosen[2].name : "", title: "GRDP per capita, million IDR", yfmt: (v) => fmt(v, 0) }), "National average in " + y + ": Rp " + fmt(D.nationalGpc(y), 1) + " million.")}
    </div>
    ${section("Full comparison, " + y, `<div class="table-tools">${csvBtn("tbl-compare")}</div><table class="data-table" id="tbl-compare"><thead><tr><th>Metric</th>${chosen.map((p) => `<th>${esc(p.name)}</th>`).join("")}<th>National</th></tr></thead><tbody>${rows}</tbody></table>`, "Highlighted cells are the best of the chosen provinces for that metric (highest for income and HDI, lowest for unemployment, poverty and inflation).")}`;
  }
  return `${toolbar(st, { extra: `<span class="compare-pickers">${pickers}</span>` })}
  <h1>Compare provinces</h1>${body}`;
}

export function renderProvince(st, slug) {
  const p = D.provinceBySlug(slug);
  if (!p) return `<h1>Province not found</h1><p class="lede">No province matches that address. <a href="#/regions">Browse all 38 provinces</a>.</p>`;
  const y = st.year;
  const idx = D.PROVINCES.indexOf(p);
  const prevP = D.PROVINCES[(idx - 1 + 38) % 38], nextP = D.PROVINCES[(idx + 1) % 38];
  const sectors = D.provinceSectors(p, y);
  const rows = D.YEARS.map((yy) => `<tr><td>${yy}</td><td>${fmt(D.popAt(p, yy), 2)}</td><td>${fmt(D.grdpAt(p, yy), 0)}</td><td>${fmt(D.gpcAt(p, yy), 1)}</td><td>${fmt(D.unempAt(p, yy), 1)}</td><td>${fmt(D.inflAt(p, yy), 2)}</td><td>${fmt(D.hdiAt(p, yy), 2)}</td></tr>`).join("");
  return `${toolbar(st)}
  <p class="crumb"><a href="#/regions">Regions</a> / ${esc(p.island)} / <strong>${esc(p.name)}</strong></p>
  <h1>${esc(p.name)}</h1>
  <p class="lede">Capital ${esc(p.capital)} &middot; ${esc(p.island)} &middot; ${fmt(p.area, 0)} km&sup2; &middot; ${fmt(D.densityAt(p, y), 0)} people per km&sup2; in ${y}.</p>
  <div class="stat-grid">
    ${card("Population", fmt(D.popAt(p, y), 2) + " million", "Share of Indonesia " + fmt(D.popAt(p, y) / D.nationalPop(y) * 100, 2) + "%", "+" + fmt(p.growth, 2) + "% / yr")}
    ${card("GRDP", D.moneyLabel(D.grdpAt(p, y), st.currency), "Share of GDP " + fmt(D.grdpAt(p, y) / D.nationalGrdp(y) * 100, 2) + "%", y > 2015 ? deltaStr(D.grdpAt(p, y), D.grdpAt(p, y - 1)) : "")}
    ${card("GRDP per capita", st.currency === "USD" ? "$" + fmt(D.gpcAt(p, y) * 1e6 / D.FX_IDR_USD, 0) : "Rp " + fmt(D.gpcAt(p, y), 1) + " million", "National Rp " + fmt(D.nationalGpc(y), 1) + "m", "")}
    ${card("Unemployment", fmt(D.unempAt(p, y), 1) + "%", "National " + fmt(D.nationalUnemp(y), 2) + "%", "")}
    ${card("HDI", fmt(D.hdiAt(p, y), 2), "National " + fmt(D.nationalHdi(y), 2), "")}
    ${card("Poverty", fmt(D.povertyAt(p, y), 1) + "%", "National " + fmt(D.nationalPoverty(y), 1) + "%", "")}
    ${card("Minimum wage", "Rp " + fmt(D.wageAt(p, y), 2) + "m / month", "Provincial minimum, " + y, "")}
    ${card("Inflation", fmt(D.inflAt(p, y), 2) + "%", "National " + fmt(D.NATIONAL_INFL[y], 2) + "%", "")}
  </div>
  <div class="grid-2">
    ${section("Population and GRDP per capita, 2015-2025", lineChart({ points: D.YEARS.map((yy) => [String(yy), +D.popAt(p, yy).toFixed(2)]), points2: D.YEARS.map((yy) => [String(yy), +D.gpcAt(p, yy).toFixed(1) / 10]), label: "Population (m)", label2: "GRDP per capita / 10", title: "Population and income", yfmt: (v) => fmt(v, 1) }), "Gold line is GRDP per capita divided by 10; exact values are in the yearly table.")}
    ${section("Economy by sector, " + y, stackedBars({ years: [y], series: D.SECTORS.map((name, i) => { const s = [sectors[i]]; s.name = name; return s; }), colors: ["#0b4f8a", "#c9971c", "#178a6b", "#7a4a9e", "#c75b39", "#4a7fb5"], title: "Sector shares sum to 100%" }), "Largest sector: " + D.SECTORS[sectors.indexOf(Math.max(...sectors))] + " at " + fmt(Math.max(...sectors), 1) + "%.")}
  </div>
  ${section("Age pyramid, 2025 (national shape, scaled to " + esc(p.name) + ")", pyramid({ rows: D.PYRAMID, title: "Share of population by age group" }), "The pyramid uses the national 2025 age structure; province-level age detail is not published in this illustrative dataset.")}
  ${section("Yearly table, 2015-2025", `<div class="table-tools">${csvBtn("tbl-prov")}</div><table class="data-table" id="tbl-prov"><thead><tr><th>Year</th><th>Population (m)</th><th>GRDP (Rp T)</th><th>GRDP / capita (Rp m)</th><th>Unemployment %</th><th>Inflation %</th><th>HDI</th></tr></thead><tbody>${rows}</tbody></table>`, "Source: NusaStat illustrative dataset.")}
  <nav class="prev-next"><a href="#/province/${prevP.slug}">&larr; ${esc(prevP.name)}</a><a href="#/regions">All provinces</a><a href="#/province/${nextP.slug}">${esc(nextP.name)} &rarr;</a></nav>`;
}

export function renderAbout(st) {
  return `<h1>About NusaStat</h1>
  <p class="lede">NusaStat is an independent, original statistics portal for Indonesia. It covers the questions people usually bring to a statistics office: how many people live here, how the economy is performing, what prices and jobs look like, and how one province stacks up against another.</p>
  ${section("What you can do here", `<ul class="findings"><li><strong>Dashboard:</strong> the national picture in one screen, with key findings computed from the data.</li><li><strong>Population, Economy, Prices, Labour:</strong> trends, charts and sortable tables for all 38 provinces.</li><li><strong>Regions:</strong> island-group aggregates and a sparkline trend for every province.</li><li><strong>Compare:</strong> put two or three provinces side by side, with the national average as reference.</li><li><strong>Province pages:</strong> every province has its own page, reachable from any table or the Regions page.</li><li><strong>Download:</strong> every main table exports the rows you see as CSV.</li></ul>`)}
  ${section("Methodology", `<p>Figures are an illustrative dataset built for this demonstration, modelled on the shape of Indonesia's published statistics (population near 284.9 million in 2025, GDP near Rp 19,000 trillion, unemployment near 5.2%, inflation near 2%). They are internally consistent by construction: national totals are the sum of the 38 provinces, sector shares sum to 100% each year, and national unemployment is the labour-force-weighted mean of the provinces. GRDP per capita grows at a steady nominal rate from each province's 2025 level; the CPI index compounds annual inflation from 2015 = 100; the exchange rate used for the USD view is fixed at Rp 15,500 per US$ and shown wherever it applies.</p><p>Because the numbers are illustrative, do not cite them as official statistics. For official Indonesian statistics, see Statistics Indonesia (BPS).</p>`)}
  ${section("How to use this site", `<ul class="findings"><li>Use the year picker (2015-2025) to move any page through time.</li><li>Switch IDR and USD with the currency picker; the fixed rate is always shown.</li><li>Click any table header to sort; type in a table's search box to filter it.</li><li>Press <kbd>/</kbd> anywhere to jump to the global search in the header, then pick a province or a page.</li><li>Use the sun and moon button to switch light and dark themes; your choice is remembered.</li><li>Every page works on a phone: the navigation collapses into a menu button.</li></ul>`)}
  ${section("Pages on this site", `<p><a href="#/">Dashboard</a> &middot; <a href="#/population">Population</a> &middot; <a href="#/economy">Economy</a> &middot; <a href="#/prices">Prices</a> &middot; <a href="#/labour">Labour</a> &middot; <a href="#/regions">Regions</a> &middot; <a href="#/compare">Compare</a> &middot; <a href="#/about">About</a> &middot; 38 province pages, one per province.</p><p class="note">NusaStat is an original design. All charts are drawn as inline SVG by the site's own code; there are no external requests, no fonts fetched from elsewhere, and no tracking.</p>`)}`;
}

export function renderRoute(route, st) {
  if (route === "" || route === "/") return renderDashboard(st);
  if (route === "/population") return renderPopulation(st);
  if (route === "/economy") return renderEconomy(st);
  if (route === "/prices") return renderPrices(st);
  if (route === "/labour") return renderLabour(st);
  if (route === "/regions") return renderRegions(st);
  if (route === "/compare") return renderCompare(st);
  if (route === "/about") return renderAbout(st);
  if (route.startsWith("/province/")) return renderProvince(st, route.slice("/province/".length));
  return `<h1>Page not found</h1><p class="lede">That page does not exist. <a href="#/">Back to the Dashboard</a>.</p>`;
}
