# ui-fase2.md: Activity chart produktivitas (Dandelion)

Menggantikan diagram batang besar di tab Produktivitas. `ui.md` (Fase 1) tetap berlaku untuk bagian lain.

## 1. File

| File                                   | Perubahan                                                                                                                                     |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/view/components/ActivityGrid.js`  | Baru. `levelOf`, `buildGrid`, `ActivityGrid`.                                                                                                 |
| `src/view/components/ActivityGrid.css` | Baru.                                                                                                                                         |
| `src/view/page/index.html`             | Tambah `<link>` ke CSS baru.                                                                                                                  |
| `scripts/copy-static.js`               | Daftarkan CSS baru.                                                                                                                           |
| `src/view/page/index.js`               | Ganti blok `prod-chart-section`; hapus `chartDays`, `rangeData`, `maxVal` yang tidak dipakai. Jangan sentuh `rangeData` milik panel Pro Tier. |
| `src/view/page/index.css`              | Hapus `.prod-chart*` setelah tidak dipakai.                                                                                                   |
| `test/view/activityGrid.test.js`       | Baru.                                                                                                                                         |
| `docs/v1/config-productivity.md`       | Perbarui bagian "Grafik Produktivitas".                                                                                                       |

## 2. Layout

```
┌ AKTIVITAS PRODUKTIVITAS          12.340 poin dalam 52 minggu, 41 hari aktif ┐
│      Jan     Feb     Mar  ...                                          Des  │
│ Sen  ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ...                                           ■   │
│      ■ ■ ...                                                           ■   │
│ Rab  ■ ■ ...                                                               │
│      ...                                                                   │
│ Jum  ■ ■ ...                                                               │
│                                                  Sedikit □ ▢ ▣ ■ ■ Banyak  │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 3. Ukuran

| Elemen                     | Nilai                                                                                  |
| -------------------------- | -------------------------------------------------------------------------------------- |
| Panel                      | putih, border `1px solid #e5e7eb`, radius 18px, padding 20px 24px, gap 14px            |
| Kotak                      | 11×11px, radius 3px, jarak 3px                                                         |
| Kolom label hari           | 28px                                                                                   |
| Label bulan, hari, legenda | 10–11px, `#5f6673`                                                                     |
| Judul                      | 13px/700, huruf besar, `#5f6673`                                                       |
| Grid                       | `grid-auto-flow: column; grid-template-rows: repeat(7, 11px); grid-auto-columns: 11px` |

## 4. Warna

| Tingkat | Poin    | Warna     |
| ------- | ------- | --------- |
| 0       | 0       | `#ebedf0` |
| 1       | 1–50    | `#dcdaf7` |
| 2       | 51–399  | `#b9b5ee` |
| 3       | 400–999 | `#918bdd` |
| 4       | ≥ 1.000 | `#635cbf` |

Warna dipasang lewat class `activity-l0` sampai `activity-l4`, juga dipakai legenda.

## 5. Kontrak

```js
export const LEVEL_MIN = [1, 51, 400, 1000]; // batas bawah tingkat 1..4

levelOf(points);
// -> 0..4 ; points kosong, negatif, atau bukan angka = 0

buildGrid(history, now, (weeks = 52));
// -> { cells: [{ date, points, level }], months: [string], total, activeDays }
// cells: mulai Senin (weeks - 1) minggu sebelum minggu berjalan, sampai `now`

ActivityGrid({ history, now }); // -> HTMLElement
```

- Kunci tanggal dari waktu lokal, sama seperti `todayKey()`. Jangan pakai `toISOString()`.
- Majukan tanggal dengan `new Date(y, m, d + i)`, bukan menambah milidetik.
- Nilai per kotak: `history[date]?.dayTotal`.

## 6. Perilaku

- **Label bulan:** tampil di kolom yang bulan hari Seninnya berbeda dari kolom sebelumnya. Lewati jika jarak ke label berikutnya kurang dari 3 kolom atau jika berada di 2 kolom terakhir.
- **Hover:** `title="29 Des 2026: 480 poin"`.
- **Scroll:** pembungkus grid `overflow-x: auto`; setelah dipasang ke DOM, set `scrollLeft = scrollWidth`.
- **Tidak bisa diklik:** tanpa hover style dan tanpa kursor pointer.
- Legenda diberi `title` rentang poin tiap tingkat.

## 7. Aksesibilitas

- Grid: `role="img"` dengan `aria-label` berisi ringkasan, misalnya "12.340 poin dalam 52 minggu, 41 hari aktif".
- Angka ringkasan juga tampil sebagai teks, jadi informasi utama tidak hanya lewat warna atau hover.

## 8. Urutan kerja (satu commit per langkah, tunggu persetujuan di antaranya)

1. `levelOf` dan `buildGrid` beserta tes.
2. `ActivityGrid`, CSS, dan penggantian diagram lama.
3. Dokumentasi.
