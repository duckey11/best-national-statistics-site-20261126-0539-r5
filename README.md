# NusaStat — Indonesia in Numbers

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node-22.18%2B-green.svg)](https://nodejs.org/)
[![make.fun entry](https://img.shields.io/badge/make.fun-entry-blue.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

Situs statistik nasional Indonesia: penduduk, ekonomi, harga, dan tenaga
kerja 2015–2025, dari 38 provinsi sampai angka nasional. Situs statis dengan
hash-routing, semua data tertanam lokal, nol permintaan jaringan, semua grafik
SVG buatan sendiri. Dilengkapi unduh CSV per tabel, toggle IDR/USD, tema
terang/gelap, dan pencarian global.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

## Halaman

- `#/` Dashboard — angka kunci nasional, tren 2015–2025, temuan kunci, 10 provinsi teratas
- `#/population` Population — piramida penduduk, tren, tabel 38 provinsi
- `#/economy` Economy — PDB dan PDB per kapita, pangsa sektor, GRDP provinsi
- `#/prices` Prices — inflasi tahunan dan per kelompok pengeluaran
- `#/labour` Labour — pengangguran, partisipasi angkatan kerja, upah minimum
- `#/regions` Regions — agregat per pulau, tabel 38 provinsi dengan sparkline
- `#/compare` Compare — bandingkan 2–3 provinsi dengan acuan nasional
- `#/province/<slug>` Detail tiap provinsi (38 halaman)
- `#/about` About — metodologi dan cara memakai situs

## Data

Angka 2015–2025 konsisten antar halaman: jumlah populasi provinsi sama
dengan total nasional, pangsa sektor berjumlah 100% tiap tahun, dan
pengangguran provinsi tertimbang mendekati angka nasional. Data bersifat
ilustratif untuk demo.
