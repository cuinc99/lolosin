# Lolosin

Simulasi SKD CPNS. JavaScript murni (ES Modules, tanpa framework dan tanpa langkah build) di Cloudflare Workers.
Isi `public/` disajikan apa adanya. Nama kode, komentar, dan teks antarmuka memakai bahasa Indonesia.

## Perintah

- `npm run dev`: server lokal di http://localhost:8787. AI mati di sini, jadi analisis memakai aturan.
- `npm run cek`: versi cache luring, tipe, dan tes unit. Beberapa detik; berjalan otomatis sebelum commit.
- `npm run e2e`: tes peramban (desktop dan ponsel). Satu tes: `npx playwright test -g "luring"`.
- `npm run semua`: `cek` lalu `e2e`. Jalankan sebelum menyatakan pekerjaan selesai.
- `npm run deploy`: menayangkan ke situs publik. Hanya bila pemilik memintanya.

## Peta

- `public/js/app.js`: rute. `public/js/tampilan/`: satu berkas per layar, mengembalikan `Tampilan`.
- `public/js/alur.js`: memulai dan menutup tes. `ujian.js`, `penilaian.js`, `analisa.js`, `ulang.js`: logika murni tanpa DOM.
- `public/js/simpanan.js`: localStorage, penyaringan data, ekspor, dan impor.
- `public/soal/pNN-<subtes>.json`: 2.200 soal, satu berkas per paket (1–20) dan subtes, satu soal per baris. `public/js/bank.js` mengambilnya saat diperlukan.
- `worker/index.js`: `POST /api/analisa`.
- `types/lolosin.d.ts`: bentuk data (`Soal`, `Sesi`, `Riwayat`, `Catatan`, `DataPengguna`), global untuk JSDoc.
- `test/`: tes unit. `e2e/`: tes peramban. `RISET.md`: aturan SKD dan sumbernya.

## Menambah layar

1. Buat `public/js/tampilan/nama.js` yang mengekspor fungsi pengembali `{ el, judul }`; susun DOM dengan `h()` dari `util.js`.
2. Daftarkan di `RUTE` pada `app.js`, dan di `kerangka.js` bila perlu masuk menu.
3. Tambahkan rutenya ke daftar halaman di `e2e/ujian.spec.js`.

## Aturan

- Jangan mengubah `id` soal atau urutan opsinya: riwayat pengguna menyimpan keduanya.
- Subtopik soal ditentukan oleh nomornya (`SUBTOPIK` di `skd.js`), jadi soal pengganti harus bersubtopik sama.
- Sesudah menyunting soal, jalankan `npm run hitung` dan `npm run cek`. Letak kunci tiap paket harus tetap rata.
- Layar dibuat untuk orang yang jarang memakai aplikasi: satu tombol utama per layar, kalimat sehari-hari, sasaran ketuk minimal 44 px.
- Data baru yang disimpan harus melewati penyaring di `simpanan.js` (yang tidak dikenal dibuang) dan masuk ke `types/lolosin.d.ts`. Data versi lama harus tetap terbaca.
- CSP melarang skrip dan gaya inline serta sumber luar. Jangan memakai `innerHTML`.
- Header di `public/_headers` dan `worker/index.js` harus sama.
- Worker tetap satu berkas tanpa impor, di bawah 11 KB, dan tidak mencatat isi permintaan.
- Jangan mengirim nama, jawaban, atau tulisan pengguna ke server.
- `VERSI` dan `BERKAS` di `public/sw.js` ditulis oleh `npm run versi`.
- `.kerja/` berisi bahan riset milik pihak lain. Jangan di-commit atau disalin ke aplikasi.
