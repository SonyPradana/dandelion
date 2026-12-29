# PRD Dandelion: activity chart (Fase 2)

Dec 29, 2026 · @Angger Pradana

## Latar belakang dan lingkup

Diagram batang “Grafik Produktivitas” diganti activity chart kotak-kotak ala GitHub selama 52 minggu. Fase 1 (card “Hari Ini”) sudah selesai.

**Tujuan:** pola kerja harian terlihat dalam jangka panjang, dengan arti warna yang tetap.

Skala dirancang untuk Pro Tier. Free Tier memakai skala yang sama, sehingga hanya akan tampil di tingkat 0 dan 1.

**Di luar lingkup**

- Mini chart batang di card “Hari Ini”.
- Panel Ringkasan dan Progress.
- Tanda khusus untuk batas 13.200 poin.
- Skala terpisah untuk Free Tier atau ambang yang bisa diatur.
- Perubahan storage, bobot poin, atau kuota.

## Skala warna

Ambang tetap berdasarkan `dayTotal` (poin berbobot). Rata-rata pemakaian pribadi 400–500 poin jatuh di tingkat 3.

| Tingkat | Poin per hari | Arti                   |
| ------- | ------------- | ---------------------- |
| 0       | 0             | Tidak ada aktivitas    |
| 1       | 1–50          | Setara kuota Free Tier |
| 2       | 51–399        | Di bawah kebiasaan     |
| 3       | 400–999       | Hari normal            |
| 4       | 1.000 ke atas | Sangat produktif       |

Ambang ini berstatus sementara dan akan ditinjau setelah dipakai dengan data nyata.

## Kebutuhan fungsional

| ID  | Kebutuhan                                                                                  |
| --- | ------------------------------------------------------------------------------------------ |
| F1  | Grid 52 minggu, 7 baris, minggu dimulai Senin. Kolom terakhir adalah minggu berjalan.      |
| F2  | Tanggal setelah hari ini tidak digambar.                                                   |
| F3  | Tanggal tanpa catatan tampil sebagai tingkat 0.                                            |
| F4  | Tiap kotak punya keterangan tanggal dan poin saat hover.                                   |
| F5  | Tampilkan label bulan, label Sen/Rab/Jum, dan legenda Sedikit–Banyak.                      |
| F6  | Judul “Aktivitas produktivitas” disertai total poin dan jumlah hari aktif dalam 52 minggu. |
| F7  | Di layar sempit hanya grid yang digeser, dan posisi awalnya di minggu terbaru.             |
| F8  | Rentang adaptif 7H/14H/30H dan CSS diagram batang lama dihapus.                            |

Data diambil dari `getFullHistory()` yang sudah dimuat saat render. Tanpa dependensi baru dan tanpa `innerHTML`.

## Kriteria terima dan catatan

- [ ] Nilai 0, 1, 50, 51, 399, 400, 999, 1000 menghasilkan tingkat 0, 1, 1, 2, 2, 3, 3, 4.
- [ ] Tanggal 29 Des 2026 (Selasa) ada di kolom terakhir, baris kedua, tanpa kotak setelahnya.
- [ ] Riwayat kosong menampilkan seluruh grid di tingkat 0 tanpa galat.
- [ ] Lintas tahun tidak menggandakan atau melompati tanggal.
- [ ] `pnpm test`, `pnpm lint`, `pnpm format:check`, dan `pnpm build` lulus.
- [ ] `docs/v1/config-productivity.md` diperbarui.

**Cek sebelum mulai:** screenshot setelah Fase 1 menunjukkan Grand Total dan Hari Aktif 0, padahal sebelumnya 1,907 dan 4. Pastikan ini karena profil atau pemasangan baru, bukan regresi.
