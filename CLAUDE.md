# Lolosin

Simulasi SKD CPNS. JavaScript murni (ES Modules, tanpa framework dan tanpa langkah build) di Cloudflare Workers.
Isi `public/` disajikan apa adanya. Nama kode, komentar, dan teks antarmuka memakai bahasa Indonesia.

## Perintah

- `npm run dev`: server lokal di http://localhost:8787. AI mati di sini, jadi analisis memakai aturan.
- `npm run cek`: halaman statis, versi cache luring, validator bank soal, status pemeriksaan soal, tipe, dan tes unit. Beberapa detik; berjalan otomatis sebelum commit.
- `npm run e2e`: tes peramban (desktop dan ponsel). Satu tes: `npx playwright test -g "luring"`.
- `npm run semua`: `cek` lalu `e2e`. Jalankan sebelum menyatakan pekerjaan selesai.
- `npm run deploy`: menayangkan ke situs publik. Hanya bila pemilik memintanya. Hanya dari `main` yang bersih dan sudah di-push; `alat/cek-rilis.mjs` menolaknya bila tidak. Bila terpaksa memakai `npx wrangler deploy`, jalankan penjaga itu dulu.

## Peta

- `public/js/app.js`: rute. `public/js/tampilan/`: satu berkas per layar, mengembalikan `Tampilan`.
- `public/js/alur.js`: memulai dan menutup tes. `ujian.js`, `penilaian.js`, `analisa.js`, `ulang.js`, `harian.js` (isi "Belajar hari ini"): logika murni tanpa DOM.
- `public/js/gerak.js`: semua animasi dari skrip (pindah layar, isi baru, gulir). `public/js/tampilan/memuat.js`: tanda menunggu, kerangka layar, dan tombol sibuk.
- `public/js/simpanan.js`: localStorage, penyaringan data, ekspor, dan impor.
- `public/soal/pNN-<subtes>.json`: 2.860 soal, satu berkas per paket (1–20) dan subtes, satu soal per baris. 2.200 dipakai; 660 sudah digantikan dan hanya disimpan supaya riwayat lama terbaca. `public/js/bank.js` mengambilnya saat diperlukan, `public/js/pengganti.js` mencatat siapa menggantikan siapa.
- `public/js/tampilan/cadangan.js`: kirim cadangan, pengingatnya, dan petunjuk pasang iPhone. `public/js/lapor.js`: alasan laporan soal.
- `public/js/pemilik.js`: nama pembuat, kontak, dan tautan donasi. Yang kosong tidak muncul di aplikasi.
- `public/panduan/` dan `public/sitemap.xml`: halaman statis untuk mesin pencari, ditulis `alat/halaman.mjs` dari `materi.js` dan `info.js`.
- `worker/index.js`: `POST /api/analisa` dan `POST /api/lapor`. `npm run laporan` menampilkan soal yang dilaporkan.
- `types/lolosin.d.ts`: bentuk data (`Soal`, `Sesi`, `Riwayat`, `Catatan`, `DataPengguna`), global untuk JSDoc.
- `laporan/`: akurasi kunci, status tiap soal, jawaban uji buta, soal per regulasi, dan keputusan yang menunggu pemilik. `public/data/koreksi.json`: log koreksi yang tampil di aplikasi.
- `test/`: tes unit. `e2e/`: tes peramban. `RISET.md`: aturan SKD dan sumbernya.

## Menambah layar

1. Buat `public/js/tampilan/nama.js` yang mengekspor fungsi pengembali `{ el, judul }`; susun DOM dengan `h()` dari `util.js`.
2. Daftarkan di `RUTE` pada `app.js`, dan di `kerangka.js` bila perlu masuk menu.
3. Tambahkan rutenya ke daftar halaman di `e2e/ujian.spec.js`.

## Mengganti atau membetulkan soal

1. Salah ketik, pembahasan, atau kalimat yang dipertegas: sunting langsung di berkas soalnya. Isi yang berubah banyak: tambahkan soal baru lewat `node alat/pasang-soal.mjs`, yang memberi nomor baru dan memensiunkan soal lama.
2. Soal yang sudah tayang dicatat di `public/data/koreksi.json` (`kunci: true` bila kuncinya berubah; satu baris per soal per tanggal).
3. Status soal yang isinya berubah otomatis kembali menjadi "draf". Uji lagi: `node alat/uji-buta/siapkan.mjs <folder di luar proyek> <gelombang>`, minta dua model berbeda menjawab, simpan jawabannya di `laporan/uji-buta/jawab/`, lalu `npm run status`.
4. Selisih yang kuncinya dipertahankan ditulis beserta alasannya di `laporan/uji-buta/selisih.json`.
5. Soal yang diperiksa manusia dicatat dengan `node alat/status.mjs --tinjau <id ...>`. Jangan menandai apa pun sebagai ditinjau manusia bila yang memeriksa adalah AI.

## Aturan

- Jangan mengubah `id` soal atau urutan opsinya: riwayat pengguna menyimpan keduanya. Soal lama tidak pernah dihapus.
- Subtopik soal ditentukan oleh nomornya (`SUBTOPIK` di `skd.js`); soal pengganti mewarisi subtopik soal yang digantikannya.
- Sesudah menyunting soal, jalankan `npm run hitung` dan `npm run cek`. Letak kunci tiap paket harus tetap rata.
- Tiap soal punya `uraian` (pembahasan interaktif). Bila teks, opsi, atau kunci berubah, perbarui juga uraiannya. Uraian soal hitungan disusun dari `alat/uraian/*.txt` lewat `node alat/uraian.mjs`; soal lain disunting langsung di berkas soalnya.
- Layar dibuat untuk orang yang jarang memakai aplikasi: satu tombol utama per layar, kalimat sehari-hari, sasaran ketuk minimal 44 px.
- Apa pun yang menunggu jaringan harus menampilkan tanda menunggu: `sibukkan()` untuk tombol, `layarMemuat()` untuk layar (dipasang otomatis oleh `app.js`). Tulisannya wajib ada karena gerak bisa dimatikan.
- Ganti isinya dulu, baru gerakkan lewat `gerak.js`, paling lama sekitar 250 ms. Jangan memanggil `animate()` langsung: `gerak.js` yang menghormati `prefers-reduced-motion`.
- Data baru yang disimpan harus melewati penyaring di `simpanan.js` (yang tidak dikenal dibuang) dan masuk ke `types/lolosin.d.ts`. Data versi lama harus tetap terbaca: `e2e/pembaruan.spec.js` memeriksa bahwa rilis baru tidak menghapus apa pun.
- CSP melarang skrip dan gaya inline serta sumber luar. Jangan memakai `innerHTML`.
- Header di `public/_headers` dan `worker/index.js` harus sama.
- Data pengguna terikat pada alamat situs. Memindahkan domain berarti semua pengguna mulai dari kosong, kecuali yang punya cadangan.
- Worker tetap satu berkas tanpa impor, di bawah 13 KB, dan tidak mencatat isi permintaan.
- Jangan menjanjikan kelulusan, di aplikasi maupun di halaman statis.
- Jangan mengirim nama, jawaban, atau tulisan pengguna ke server. Laporan soal hanya berisi nomor soal dan alasan dari daftar.
- `VERSI` dan `BERKAS` di `public/sw.js` ditulis oleh `npm run versi`.
- `.kerja/` berisi bahan riset milik pihak lain. Jangan di-commit atau disalin ke aplikasi.
