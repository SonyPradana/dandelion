# Produktivitas

Tab statistik kerja Anda di halaman pengaturan lengkap. Semua angka dihitung **lokal di perangkat ini** — tidak dikirim ke mana pun. Segarkan tampilan kapan saja lewat tombol **↻** di judul tab.

## Statistik

<!-- config-section:produktifitas-main -->

## Panel "Hari Ini"

Satu card **Total hari ini** menampilkan total poin berbobot hari ini, selisih dibanding kemarin, dan mini bar chart 5 hari. Di bawahnya ada enam card kategori dengan urutan tetap:

| Card          | Kategori                                 |
| ------------- | ---------------------------------------- |
| Radio         | jawaban radio (Skrining & Skrining Form) |
| Teks          | isian teks bebas                         |
| Dropdown      | pilihan dropdown                         |
| Tidak Periksa | baris lewati yang diproses Zero Mode     |
| Zen           | baris yang diproses Zen Mode             |
| Register      | section pendaftaran yang selesai         |

Tiap card kategori memuat ikon, nilai hari ini, total sepanjang masa (`total n`), selisih dibanding kemarin, dan mini bar chart 5 hari kalender yang berakhir hari ini. Hari tanpa catatan bernilai 0 dan tampil sebagai bar minimum; skala bar relatif terhadap nilai tertinggi di card itu sendiri. Bar hari ini pekat, empat bar lainnya muda, dan label tanggal (`DD`) tampil di bawah tiap bar.

Selisih ditampilkan dengan arah: naik `▲ n` (hijau), turun `▼ n` (merah), atau tetap `= 0` (abu-abu). Bila belum ada aktivitas hari ini, card tetap tampil bernilai 0 dengan keterangan `Belum ada data hari ini.` di bawah judul **Hari Ini**.

## Panel "Ringkasan" dan "Progress"

Kedua panel tampil berdampingan, lalu tersusun atas-bawah di layar sempit. Isi dan teksnya sama seperti sebelumnya:

- 🏆 **Grand Total** — total poin sepanjang waktu
- 📆 **Hari Aktif** — jumlah hari yang punya catatan
- ⚡ **Rata-rata/hari** — grand total dibagi hari aktif
- **Progress bar** — `Progress Minggu Ini (target 30.000 poin)`: poin dari Senin sampai hari ini dibanding target **30.000 poin per minggu**. Target ini tetap, tidak bisa diubah lewat pengaturan, dan tidak ada penanda "tercapai" — bar berhenti di penuh bila lewat target.
- **Pro Tier** (token terpasang): bar **Total Limit** menampilkan pemakaian sejak token dibuat (`x / limit poin`) beserta periode token yang berlaku.
- **Free Tier**: keterangan `50 poin/hari · tanpa total limit`. **Sisa poin harian tidak tampil di tab ini** — cek di tab **Batas Pemakaian** ([Config → Kuota](/doc/v1/config-quota)).

## Aktivitas Produktivitas

- Grid kotak ala GitHub selama **52 minggu**, 7 baris, dengan minggu dimulai Senin. Kolom terakhir adalah minggu berjalan; tanggal setelah hari ini tidak digambar.
- Tiap kotak mewakili satu hari dan menampilkan keterangan tanggal serta poin saat hover, misalnya `29 Des 2026: 480 poin`. Hari tanpa catatan bernilai 0.
- Warna kotak mengikuti tingkat poin harian (`dayTotal`):

| Tingkat | Poin per hari | Arti                   |
| ------- | ------------- | ---------------------- |
| 0       | 0             | Tidak ada aktivitas    |
| 1       | 1–50          | Setara kuota Free Tier |
| 2       | 51–399        | Di bawah kebiasaan     |
| 3       | 400–999       | Hari normal            |
| 4       | ≥ 1.000       | Sangat produktif       |

- Judul panel disertai total poin dan jumlah hari aktif dalam 52 minggu, misalnya `12.340 poin dalam 52 minggu, 41 hari aktif`.
- Tersedia label bulan, label hari Senin/Rabu/Jumat, dan legenda **Sedikit–Banyak** dengan rentang poin tiap tingkat.
- Di layar sempit hanya grid yang digeser horizontal, dengan posisi awal di minggu terbaru. Grid tidak bisa diklik.
- Tanpa data sama sekali, seluruh grid tampil di tingkat 0.

## Yang perlu diingat

- **Tidak ada** tombol reset statistik atau ekspor di tab ini — angka menumpuk mengikuti aktivitas harian.
- Bobot poin tiap aksi tercantum di [Penerapan](/doc/v1/penerapan).
- Tab ini tanpa pengaturan tersendiri — angka mengikuti aktivitas fitur dari grup [Handler](/doc/v1/skrining).
- Statistik **lokal per perangkat** dan **tidak ikut ter-ekspor** bersama konfigurasi ([Ekspor & Impor](/doc/v1/config-others)).
