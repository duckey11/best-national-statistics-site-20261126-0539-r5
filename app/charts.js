// NusaStat charts: hand-drawn pure SVG, no chart library, no network.
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
function fmtTick(v) {
  if (v >= 1e6) return (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + "M";
  if (v >= 1e3) return (v / 1e3).toFixed(v % 1e3 ? 1 : 0) + "k";
  return String(Math.round(v * 10) / 10);
}
export function lineChart({ points, width = 640, height = 260, color = "#0b4f8a", color2 = null, points2 = null, points3 = null, label = "", label2 = "", label3 = "", yfmt = fmtTick, title = "" }) {
  const padL = 78, padR = 14, padT = title ? (label2 ? 48 : 28) : 12, padB = 28;
  const all = (points2 ? points.concat(points2) : points).concat(points3 || []);
  const max = niceMax(Math.max(...all.map((p) => p[1])) * 1.08);
  const min = Math.min(0, Math.min(...all.map((p) => p[1])) * 0.92);
  const xs = (i) => padL + (i * (width - padL - padR)) / (points.length - 1);
  const ys = (v) => padT + (1 - (v - min) / (max - min)) * (height - padT - padB);
  const path = (pts) => pts.map((p, i) => (i ? "L" : "M") + xs(i).toFixed(1) + " " + ys(p[1]).toFixed(1)).join(" ");
  let grid = "";
  for (let g = 0; g <= 4; g++) {
    const v = min + ((max - min) * g) / 4, y = ys(v);
    grid += `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="var(--grid)" stroke-width="1"/><text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${esc(yfmt(v))}</text>`;
  }
  let dots = points.map((p, i) => `<circle cx="${xs(i)}" cy="${ys(p[1])}" r="3.2" fill="${color}"><title>${esc(p[0])}: ${esc(yfmt(p[1]))}</title></circle>`).join("");
  let line2 = "", dots2 = "", line3 = "", dots3 = "";
  if (points2) {
    line2 = `<path d="${path(points2)}" fill="none" stroke="#c9971c" stroke-width="2.2"/>`;
    dots2 = points2.map((p, i) => `<circle cx="${xs(i)}" cy="${ys(p[1])}" r="2.6" fill="#c9971c"><title>${esc(p[0])}: ${esc(yfmt(p[1]))}</title></circle>`).join("");
  }
  if (points3) {
    line3 = `<path d="${path(points3)}" fill="none" stroke="#178a6b" stroke-width="2.2"/>`;
    dots3 = points3.map((p, i) => `<circle cx="${xs(i)}" cy="${ys(p[1])}" r="2.6" fill="#178a6b"><title>${esc(p[0])}: ${esc(yfmt(p[1]))}</title></circle>`).join("");
  }
  const labels = points.filter((_, i) => i % 2 === 0 || i === points.length - 1).map((p) => {
    const i = points.indexOf(p);
    return `<text x="${xs(i)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">${esc(p[0])}</text>`;
  }).join("");
  const legendItems = label2 ? [[color, label], ["#c9971c", label2]].concat(label3 ? [["#178a6b", label3]] : []) : [];
  const legendY = title ? 32 : 14;
  const legend = legendItems.map(([c, l], i) => `<text x="${padL + i * 195}" y="${legendY}" font-size="12" fill="${c}">\u25CF ${esc(l)}</text>`).join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(title || label)} chart">${title ? `<text x="${padL}" y="14" font-size="13" font-weight="700" fill="var(--ink)">${esc(title)}</text>` : ""}${legend}${grid}<path d="${path(points)}" fill="none" stroke="${color}" stroke-width="2.4"/>${line2}${line3}${dots}${dots2}${dots3}${labels}</svg>`;
}
export function barChart({ items, width = 640, height = 260, color = "#0b4f8a", horizontal = false, yfmt = fmtTick, title = "", valueSuffix = "" }) {
  const padL = horizontal ? 130 : 52, padR = 14, padT = title ? 26 : 12, padB = horizontal ? 12 : 48;
  const max = niceMax(Math.max(...items.map((i) => i[1])) * 1.1);
  if (!horizontal) {
    const bw = (width - padL - padR) / items.length;
    const bars = items.map((it, i) => {
      const h = ((height - padT - padB) * it[1]) / max, x = padL + i * bw + 4, y = height - padB - h;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 8).toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${it[2] || color}"><title>${esc(it[0])}: ${esc(yfmt(it[1]))}${esc(valueSuffix)}</title></rect><text x="${(x + bw / 2 - 4).toFixed(1)}" y="${height - padB + 16}" text-anchor="middle" font-size="11" fill="var(--muted)">${esc(it[0])}</text><text x="${(x + bw / 2 - 4).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">${esc(yfmt(it[1]))}</text>`;
    }).join("");
    return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(title)} chart">${title ? `<text x="${padL}" y="14" font-size="13" font-weight="700" fill="var(--ink)">${esc(title)}</text>` : ""}${bars}</svg>`;
  }
  const bh = (height - padT - padB) / items.length;
  const rows = items.map((it, i) => {
    const w = ((width - padL - padR) * it[1]) / max, y = padT + i * bh + 4;
    return `<text x="${padL - 8}" y="${(y + bh / 2 - 2).toFixed(1)}" text-anchor="end" font-size="12" fill="var(--ink)">${esc(it[0])}</text><rect x="${padL}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(bh - 9).toFixed(1)}" rx="3" fill="${it[2] || color}"><title>${esc(it[0])}: ${esc(yfmt(it[1]))}${esc(valueSuffix)}</title></rect><text x="${(padL + w + 6).toFixed(1)}" y="${(y + bh / 2 - 2).toFixed(1)}" font-size="12" font-weight="700" fill="var(--ink)">${esc(yfmt(it[1]))}${esc(valueSuffix)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(title)} chart">${title ? `<text x="4" y="14" font-size="13" font-weight="700" fill="var(--ink)">${esc(title)}</text>` : ""}${rows}</svg>`;
}
export function stackedBars({ years, series, colors, width = 640, height = 280, title = "" }) {
  const padL = 46, padR = 10, padT = title ? 26 : 12, padB = 30;
  const bw = (width - padL - padR) / years.length;
  let bars = "";
  years.forEach((y, i) => {
    let acc = 0;
    series.forEach((s, si) => {
      const h = ((height - padT - padB) * s[i]) / 100, yy = height - padB - acc - h;
      bars += `<rect x="${(padL + i * bw + 5).toFixed(1)}" y="${yy.toFixed(1)}" width="${(bw - 10).toFixed(1)}" height="${h.toFixed(1)}" fill="${colors[si]}"><title>${esc(y)} ${esc(s.name || "")}: ${s[i]}%</title></rect>`;
      acc += h;
    });
    bars += `<text x="${(padL + i * bw + bw / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${esc(String(y).slice(2))}</text>`;
  });
  const legend = series.map((s, i) => `<span class="lg"><i style="background:${colors[i]}"></i>${esc(s.name)}</span>`).join("");
  return `<div class="chart-title">${esc(title)}</div><div class="legend">${legend}</div><svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(title)}">${bars}</svg>`;
}
export function donut({ parts, size = 220, title = "" }) {
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, ir = r * 0.58;
  const colors = ["#0b4f8a", "#c9971c", "#178a6b", "#7a4a9e", "#c75b39", "#4a7fb5"];
  let a0 = -Math.PI / 2, slices = "", legend = "";
  parts.forEach((p, i) => {
    const a1 = a0 + (p[1] / 100) * Math.PI * 2;
    const large = p[1] > 50 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1), xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    slices += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ir} ${ir} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${colors[i % colors.length]}"><title>${esc(p[0])}: ${p[1]}%</title></path>`;
    legend += `<span class="lg"><i style="background:${colors[i % colors.length]}"></i>${esc(p[0])} ${p[1]}%</span>`;
    a0 = a1;
  });
  return `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(title)}">${slices}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">Workers</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="12" fill="var(--muted)">by sector</text></svg><div class="legend col">${legend}</div></div>`;
}
export function pyramid({ rows, width = 640, height = 340, title = "" }) {
  const padT = title ? 26 : 8, mid = width / 2;
  const max = Math.max(...rows.map((r) => Math.max(r[1], r[2])));
  const bh = (height - padT - 24) / rows.length;
  let body = "";
  rows.forEach((r, i) => {
    const y = padT + i * bh + 2;
    const wm = (r[1] / max) * (mid - 60), wf = (r[2] / max) * (mid - 60);
    body += `<rect x="${(mid - wm).toFixed(1)}" y="${y}" width="${wm.toFixed(1)}" height="${(bh - 4).toFixed(1)}" fill="#0b4f8a"><title>Male ${esc(r[0])}: ${r[1]}%</title></rect><rect x="${mid}" y="${y}" width="${wf.toFixed(1)}" height="${(bh - 4).toFixed(1)}" fill="#c9971c"><title>Female ${esc(r[0])}: ${r[2]}%</title></rect><text x="${mid}" y="${(y + bh / 2 - 2).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="var(--ink)">${esc(r[0])}</text><text x="${(mid - wm - 5).toFixed(1)}" y="${(y + bh / 2 - 2).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--muted)">${r[1]}%</text><text x="${(mid + wf + 5).toFixed(1)}" y="${(y + bh / 2 - 2).toFixed(1)}" font-size="10" fill="var(--muted)">${r[2]}%</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Population pyramid">${title ? `<text x="8" y="14" font-size="13" font-weight="700" fill="var(--ink)">${esc(title)}</text>` : ""}<text x="${mid - 70}" y="${padT + 12}" text-anchor="middle" font-size="12" fill="#0b4f8a">Male</text><text x="${mid + 70}" y="${padT + 12}" text-anchor="middle" font-size="12" fill="#c9971c">Female</text>${body}</svg>`;
}
export function sparkline(points, width = 120, height = 32, color = "#0b4f8a") {
  const max = Math.max(...points), min = Math.min(...points);
  const xs = (i) => (i * width) / (points.length - 1);
  const ys = (v) => 3 + (1 - (v - min) / (max - min || 1)) * (height - 6);
  const d = points.map((v, i) => (i ? "L" : "M") + xs(i).toFixed(1) + " " + ys(v).toFixed(1)).join(" ");
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="1.6"/></svg>`;
}
