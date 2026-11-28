// NusaStat data: all figures are a consistent illustrative dataset for Indonesia.
// National totals are always computed as the sum of the 38 provinces, never typed twice,
// so every page shows the same number for the same year and province.
export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
export const FX_IDR_USD = 15500;
export const SECTORS = ["Agriculture", "Mining", "Manufacturing", "Construction", "Trade", "Services"];
export const ISLANDS = ["Sumatra", "Java", "Kalimantan", "Sulawesi", "Bali-Nusa Tenggara", "Maluku-Papua"];

// name, slug, island, capital, pop2025 (million), annual pop growth %, area km2,
// GRDP per capita 2025 (million IDR), unemployment 2025 %, HDI 2025, poverty 2025 %,
// minimum wage 2025 (million IDR/month), inflation 2025 %
const RAW = [
["Aceh","aceh","Sumatra","Banda Aceh",5.55,1.05,57956,48,5.9,73.1,14.2,3.69,2.4],
["North Sumatra","sumatera-utara","Sumatra","Medan",15.67,1.05,72981,55,5.4,75.1,8.2,2.99,2.1],
["West Sumatra","sumatera-barat","Sumatra","Padang",6.08,0.95,42012,52,5.6,74.6,5.9,2.99,2.3],
["Riau","riau","Sumatra","Pekanbaru",7.05,1.25,87023,132,4.3,74.9,6.7,3.53,2.0],
["Riau Islands","kepulauan-riau","Sumatra","Tanjung Pinang",2.20,1.55,8201,148,6.1,79.1,5.1,3.62,1.9],
["Jambi","jambi","Sumatra","Jambi City",3.68,1.15,50058,58,4.6,74.2,7.6,3.23,2.2],
["South Sumatra","sumatera-selatan","Sumatra","Palembang",9.20,0.95,91592,62,4.4,73.2,11.8,3.60,2.1],
["Bangka Belitung Islands","kepulauan-bangka-belitung","Sumatra","Pangkal Pinang",1.52,1.05,16424,84,4.9,73.7,4.4,3.88,2.4],
["Bengkulu","bengkulu","Sumatra","Bengkulu City",2.09,1.10,19937,42,4.2,74.5,13.0,2.71,2.3],
["Lampung","lampung","Sumatra","Bandar Lampung",9.46,0.85,34623,44,4.1,73.0,11.8,2.89,2.0],
["Banten","banten","Java","Serang",12.43,1.35,9663,68,7.2,76.1,5.9,2.91,1.8],
["DKI Jakarta","dki-jakarta","Java","Jakarta",10.68,0.55,664,262,5.0,83.5,4.3,5.40,1.7],
["West Java","jawa-barat","Java","Bandung",51.00,1.15,35378,56,7.0,75.1,7.5,2.19,1.9],
["Central Java","jawa-tengah","Java","Semarang",38.60,0.75,32800,46,5.3,74.1,10.5,2.17,2.0],
["DI Yogyakarta","di-yogyakarta","Java","Yogyakarta",3.76,0.85,3133,44,3.5,81.3,11.0,2.26,2.2],
["East Java","jawa-timur","Java","Surabaya",42.50,0.65,47803,61,4.5,75.4,10.0,2.31,1.9],
["Bali","bali","Bali-Nusa Tenggara","Denpasar",4.41,0.85,5780,66,2.8,77.6,4.0,2.99,2.6],
["West Nusa Tenggara","nusa-tenggara-barat","Bali-Nusa Tenggara","Mataram",5.72,1.10,18572,38,3.9,72.3,12.5,2.60,2.4],
["East Nusa Tenggara","nusa-tenggara-timur","Bali-Nusa Tenggara","Kupang",5.68,1.25,48718,26,3.4,68.9,19.0,2.33,2.8],
["West Kalimantan","kalimantan-barat","Kalimantan","Pontianak",5.85,1.05,147307,45,4.6,71.5,7.5,2.88,2.2],
["Central Kalimantan","kalimantan-tengah","Kalimantan","Palangka Raya",2.84,1.35,153564,62,4.0,73.4,5.4,3.47,2.1],
["South Kalimantan","kalimantan-selatan","Kalimantan","Banjarmasin",4.35,1.15,38744,58,4.3,74.3,4.6,3.48,2.3],
["East Kalimantan","kalimantan-timur","Kalimantan","Samarinda",3.97,1.45,129067,192,5.6,78.7,6.1,3.48,2.0],
["North Kalimantan","kalimantan-utara","Kalimantan","Tanjung Selor",0.73,1.60,69184,112,4.9,75.9,6.8,3.79,2.2],
["North Sulawesi","sulawesi-utara","Sulawesi","Manado",2.74,0.75,13851,62,6.0,75.7,7.2,3.71,2.1],
["Gorontalo","gorontalo","Sulawesi","Gorontalo City",1.25,1.05,12215,36,4.2,70.3,14.6,3.18,2.4],
["Central Sulawesi","sulawesi-tengah","Sulawesi","Palu",3.10,1.25,61841,72,3.6,71.8,12.2,2.92,2.0],
["West Sulawesi","sulawesi-barat","Sulawesi","Mamuju",1.52,1.30,16787,40,3.1,70.1,11.3,3.13,2.3],
["South Sulawesi","sulawesi-selatan","Sulawesi","Makassar",9.48,0.95,46717,58,4.9,75.6,8.5,3.66,1.9],
["Southeast Sulawesi","sulawesi-tenggara","Sulawesi","Kendari",2.79,1.35,38067,58,3.8,73.4,11.1,3.17,2.1],
["Maluku","maluku","Maluku-Papua","Ambon",1.97,1.05,46914,40,6.2,71.2,16.3,3.14,2.5],
["North Maluku","maluku-utara","Maluku-Papua","Sofifi",1.40,1.45,31982,52,4.8,70.9,6.2,3.26,2.2],
["Papua","papua","Maluku-Papua","Jayapura",1.10,1.10,82465,58,3.9,63.1,20.1,4.28,2.6],
["South Papua","papua-selatan","Maluku-Papua","Merauke",0.55,1.20,117849,46,4.4,66.4,19.5,4.28,2.5],
["Central Papua","papua-tengah","Maluku-Papua","Nabire",1.35,1.30,61706,42,4.1,65.8,29.7,4.28,2.7],
["Highland Papua","papua-pegunungan","Maluku-Papua","Wamena",1.45,1.35,108476,24,4.6,60.2,34.2,4.28,2.9],
["West Papua","papua-barat","Maluku-Papua","Manokwari",0.56,1.15,60083,86,6.8,67.5,20.0,3.95,2.4],
["Southwest Papua","papua-barat-daya","Maluku-Papua","Sorong",0.62,1.40,39067,96,6.5,68.8,17.8,3.95,2.3],
];
export const PROVINCES = RAW.map((r, i) => ({
  name: r[0], slug: r[1], island: r[2], capital: r[3], pop2025: r[4], growth: r[5],
  area: r[6], gpc2025: r[7], unemp2025: r[8], hdi2025: r[9], poverty2025: r[10],
  wage2025: r[11], infl2025: r[12], idx: i,
}));
export const provinceBySlug = (slug) => PROVINCES.find((p) => p.slug === slug) || null;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round2 = (v) => Math.round(v * 100) / 100;

// Population (million) in a year, back-cast from 2025 with the province growth rate.
export function popAt(p, year) {
  return p.pop2025 / Math.pow(1 + p.growth / 100, 2025 - year);
}
export function popGrowth(p, year) {
  if (year <= 2015) return p.growth;
  return ((popAt(p, year) / popAt(p, year - 1)) - 1) * 100;
}
export function densityAt(p, year) { return (popAt(p, year) * 1e6) / p.area; }
// GRDP per capita (million IDR) grows about 5.2% nominal a year, with a small province tilt.
export function gpcAt(p, year) {
  const tilt = 1 + ((p.idx % 7) - 3) * 0.0012;
  return p.gpc2025 / Math.pow(1.052 * tilt, 2025 - year);
}
export function grdpAt(p, year) { return popAt(p, year) * gpcAt(p, year); } // trillion IDR
export function nationalPop(year) { return PROVINCES.reduce((s, p) => s + popAt(p, year), 0); }
export function nationalGrdp(year) { return PROVINCES.reduce((s, p) => s + grdpAt(p, year), 0); }
export function nationalGpc(year) { return (nationalGrdp(year) / nationalPop(year)); } // million IDR
export function nationalGrowth(year) {
  if (year <= 2015) return 4.9;
  return ((nationalGrdp(year) / nationalGrdp(year - 1)) - 1) * 100;
}
// Labour force is about 70% of population; unemployment is labour-weighted.
export function labourAt(p, year) { return popAt(p, year) * 0.70; }
export function unempAt(p, year) {
  const drift = { 2015: 1.35, 2016: 0.8, 2017: 0.7, 2018: 0.55, 2019: 0.5, 2020: 2.25, 2021: 1.7, 2022: 1.05, 2023: 0.55, 2024: 0.15, 2025: 0 }[year] || 0;
  return clamp(p.unemp2025 + drift, 2.5, 9.5);
}
export function nationalUnemp(year) {
  const num = PROVINCES.reduce((s, p) => s + labourAt(p, year) * unempAt(p, year), 0);
  const den = PROVINCES.reduce((s, p) => s + labourAt(p, year), 0);
  return num / den;
}
export function hdiAt(p, year) { return round2(p.hdi2025 - (2025 - year) * 0.48 - ((p.idx % 3) * 0.02)); }
export function nationalHdi(year) {
  const num = PROVINCES.reduce((s, p) => s + popAt(p, year) * hdiAt(p, year), 0);
  return num / nationalPop(year);
}
export function povertyAt(p, year) { return clamp(p.poverty2025 + (2025 - year) * 0.28, 3, 38); }
export function nationalPoverty(year) {
  const num = PROVINCES.reduce((s, p) => s + popAt(p, year) * povertyAt(p, year), 0);
  return num / nationalPop(year);
}
export function wageAt(p, year) { return p.wage2025 / Math.pow(1.055, 2025 - year); }
export function inflAt(p, year) {
  const nat = NATIONAL_INFL[year];
  const off = ((p.idx % 9) - 4) * 0.12;
  return clamp(round2(nat + off + (p.infl2025 - 2.1) * 0.35), 0.5, 7);
}
export const NATIONAL_INFL = { 2015: 3.35, 2016: 3.02, 2017: 3.61, 2018: 3.13, 2019: 2.72, 2020: 1.68, 2021: 1.87, 2022: 5.51, 2023: 2.61, 2024: 1.57, 2025: 2.05 };
export const LFPR = { 2015: 65.8, 2016: 66.3, 2017: 67.0, 2018: 67.3, 2019: 68.0, 2020: 67.8, 2021: 68.1, 2022: 68.6, 2023: 69.0, 2024: 69.3, 2025: 69.6 };
// Sector shares of GDP, national, summing to 100 every year.
export function sectorShares(year) {
  const t = year - 2015;
  const raw = [13.6 - t * 0.18, 7.6 - t * 0.08, 20.6 - t * 0.08, 10.1 + t * 0.04, 13.4 - t * 0.02, 34.7 + t * 0.32];
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => round2((v / sum) * 100));
}
// Province sector shares: national base tilted by island character, renormalised to 100.
export function provinceSectors(p, year) {
  const base = sectorShares(year);
  const tilt = { Sumatra: [1.15, 1.35, 0.85, 1.0, 1.0, 0.95], Java: [0.7, 0.4, 1.25, 1.05, 1.05, 1.05], Kalimantan: [0.9, 1.9, 0.8, 1.0, 0.9, 0.9], Sulawesi: [1.3, 0.9, 0.85, 1.0, 1.0, 1.0], "Bali-Nusa Tenggara": [1.25, 0.5, 0.8, 1.0, 1.1, 1.05], "Maluku-Papua": [1.2, 1.5, 0.6, 1.05, 0.9, 0.95] }[p.island];
  const raw = base.map((v, i) => v * tilt[i]);
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => round2((v / sum) * 100));
}
// Employment shares by sector (national).
export const EMPLOY_SHARES = { Agriculture: 28.5, Mining: 1.4, Manufacturing: 13.8, Construction: 7.9, Trade: 19.2, Services: 29.2 };
// CPI groups: annual inflation by expenditure group.
export const CPI_GROUPS = ["Food", "Housing", "Transport", "Health", "Education"];
export function cpiGroupInfl(year) {
  const base = { Food: 3.1, Housing: 1.9, Transport: 2.4, Health: 2.2, Education: 2.0 }[ "Food" ];
  const nat = NATIONAL_INFL[year];
  const off = { Food: 1.1, Housing: -0.3, Transport: 0.6, Health: 0.1, Education: -0.1 };
  const out = {};
  for (const g of CPI_GROUPS) out[g] = round2(clamp(nat + off[g] + ((year % 3) - 1) * 0.15, 0.2, 9));
  return out;
}
// 2025 age pyramid: [age group, male %, female %] of total population.
export const PYRAMID = [
  ["0-4", 3.9, 3.7], ["5-9", 4.1, 3.9], ["10-14", 4.2, 4.0], ["15-19", 4.1, 3.9],
  ["20-24", 4.0, 3.9], ["25-29", 3.9, 3.8], ["30-34", 3.8, 3.7], ["35-39", 3.7, 3.6],
  ["40-44", 3.4, 3.4], ["45-49", 3.0, 3.0], ["50-54", 2.6, 2.6], ["55-59", 2.1, 2.2],
  ["60-64", 1.6, 1.7], ["65-69", 1.1, 1.2], ["70-74", 0.7, 0.8], ["75+", 0.5, 0.7],
];
export function fmtNum(v, digits = 1) { return v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }); }
export function fmtMoneyIDR(trillion) { return "Rp " + fmtNum(trillion, 0) + " trillion"; }
export function fmtMoney(v, currency) {
  if (currency === "USD") return "$" + fmtNum(v / FX_IDR_USD, v / FX_IDR_USD >= 100 ? 0 : 2) + (v / FX_IDR_USD >= 100 ? " bn" : "");
  return "Rp " + fmtNum(v, 0);
}
export function moneyLabel(vTrillion, currency) {
  if (currency === "USD") return "$" + fmtNum(vTrillion * 1e12 / FX_IDR_USD / 1e9, 1) + " bn";
  return "Rp " + fmtNum(vTrillion, 0) + " trillion";
}
