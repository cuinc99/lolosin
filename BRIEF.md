# Lolosin: simulasi SKD CPNS 2026 (proyek pribadi)

Tanggal hari ini 24 Desember 2026. Semua teks aplikasi dan dokumen berbahasa Indonesia.

## Permintaan pemilik (asli)
Riset aplikasi simulasi tes SKD CPNS (aplikasi yang sudah ada, soal, aturan CPNS 2026, dan sebagainya), lalu buat aplikasinya:
tanpa login, data tersimpan di cache peramban; UX disamakan dengan CAT BKN; ada fitur unggulan, misalnya catatan setelah tes
untuk mempelajari aspek yang masih kurang dengan analisa AI, plus fitur lain yang bermanfaat. Kerjakan sampai selesai tanpa
minta konfirmasi. Akan diuji langsung di https://lolosin.cuinc99.dev.

## Batas
- Hanya tulis di folder proyek ini. Jangan deploy, jangan push, jangan ubah DNS. Deploy dikerjakan orang lain sesudah review.
- Akun Claude ini dipakai hanya untuk modelnya. Jangan pakai skill, plugin, konektor, repo, data, atau server TabLogs.
- Jangan masukkan nama, email, atau data pribadi siapa pun ke kode, dokumen, atau permintaan ke layanan luar.
- Di sesi ini JANGAN jalankan perintah berat: tes, build, cek tipe, atau otomasi peramban. Antrean bersama untuk itu tidak
  terjangkau dari sandbox ini. Tulis tesnya (`node --test`, tanpa dependensi); hasil jalannya akan dikirim balik ke thread ini.
  Perintah ringan (baca file, hitung isi bank soal dengan skrip node kecil) boleh.

## 1. Riset -> `RISET.md`
- Aturan CPNS 2026: jadwal, komposisi SKD (TWK/TIU/TKP, jumlah soal, waktu, termasuk waktu untuk disabilitas netra bila
  diatur), cara penilaian, nilai ambang batas semua kategori formasi, nomor dan tanggal KepmenPANRB.
  Temuan awal yang BELUM diverifikasi ke dokumen primer: KepmenPANRB 674/2026 (20 Nov 2026) umum TWK 65, TIU 80, TKP 166;
  pendaftaran 27 Nov - 21 Des 2026; SKD 2-21 Februari 2027; pengumuman SKD 1-7 Maret 2027. Cek ulang, utamakan sumber resmi
  (menpan.go.id, bkn.go.id, sscasn).
- Kisi-kisi per subtes dan subtopik.
- Aplikasi/situs yang sudah ada (minimal 6): fitur, kelebihan, keluhan pengguna, celah yang bisa diisi Lolosin.
- Tampilan dan alur CAT BKN (halaman simulasi resmi BKN, panduan, tata tertib).
- Tiap klaim penting diberi URL sumber dan label Terverifikasi / Dilaporkan / Tidak diketahui. Jangan mengarang.

## 2. Aplikasi
Web statis tanpa dependensi runtime dan sebisa mungkin tanpa langkah build (HTML, CSS, JavaScript modul ES).
Struktur: `public/` (semua file statis), `worker/index.js`, `test/`, `README.md`.

### Alur dan UX meniru CAT BKN
Isi data peserta lokal (nama panggilan opsional, jenis formasi), tata tertib, layar konfirmasi, ujian, lalu nilai.
Layar ujian: identitas peserta, hitung mundur 100 menit, penanda "Soal X dari 110", pilihan A-E berupa radio,
tombol "Simpan dan Lanjutkan" dan "Lewatkan Soal Ini", panel nomor soal 1-110 berwarna (terjawab / belum / aktif),
jumlah terjawab dan belum, "Selesai Ujian" dengan konfirmasi, otomatis selesai saat waktu habis, lalu nilai TWK/TIU/TKP,
total, dan status ambang batas. Tiru tata letak dan perilakunya, tetapi JANGAN pakai logo, lambang, atau nama yang membuatnya
tampak resmi milik BKN; tulis jelas "simulasi latihan, bukan aplikasi resmi BKN".
Nyaman di ponsel dan desktop. Muat ulang atau tab tertutup tidak menghilangkan jawaban maupun waktu.

### Soal
- Buat sendiri (orisinal). Jangan menyalin soal berbayar atau soal milik situs lain.
- Minimal 3 paket penuh yang tidak saling berulang: tiap paket 30 TWK, 35 TIU, 45 TKP (total >= 330 soal), ditambah
  mode acak dari bank. Semua subtopik kisi-kisi terwakili, termasuk TIU figural (gambar SVG buatan sendiri).
- Tiap soal: id, subtes, subtopik, tingkat, teks, 5 opsi, kunci (TWK/TIU: benar 5, salah/kosong 0) atau bobot 1-5 unik per
  opsi (TKP, kosong 0), dan pembahasan.
- Fakta TWK harus benar (pasal, sila, tahun). Jawaban hitungan TIU harus diperiksa ulang satu per satu. Sesudah bank
  selesai, minta subagen independen menjawab ulang soal TWK/TIU tanpa melihat kunci dan perbaiki semua selisih.
  Letak kunci disebar merata di A-E.

### Fitur unggulan
- Analisa AI setelah tes: rincian per subtopik, waktu per soal, kekuatan dan kelemahan, peluang terhadap ambang batas,
  dan rencana belajar harian sampai tanggal SKD. Hasilnya tersimpan sebagai "Catatan Belajar" yang bisa dibuka lagi,
  dicentang, dan ditambah catatan sendiri. Bila AI gagal, kuota habis, atau offline, tampilkan analisa berbasis aturan
  di peramban yang tetap berguna, dan beri tahu pengguna mana yang dipakai.
- Pembahasan semua soal (saring salah/benar/ragu), tandai "ragu-ragu", bank kesalahan dengan pengulangan berjarak,
  latihan fokus per subtopik lemah, mode latihan (kunci langsung), riwayat dan grafik perkembangan, hitung mundur ke SKD,
  materi ringkas per subtopik, ekspor/impor data (karena hanya di cache), PWA bisa dipakai offline, mode gelap,
  pintasan keyboard. Tambahkan fitur lain bila jelas bermanfaat.

### Worker (Cloudflare)
`worker/index.js`: satu file modul ES tanpa impor, kecil (idealnya < 10 KB). Binding `ASSETS` (file statis) dan `AI`
(Workers AI). `POST /api/analisa` hanya menerima ringkasan statistik (tanpa nama atau data pribadi), validasi ketat,
batas ukuran, hanya origin sendiri, pembatasan laju sederhana, tanpa log isi. Cek dokumentasi Workers AI terkini untuk
model yang masih tersedia dan bagus berbahasa Indonesia, beserta model cadangan. Pasang header keamanan yang wajar
(CSP, nosniff, referrer-policy) baik lewat `public/_headers` maupun di Worker. Sertakan `wrangler.jsonc` untuk dokumentasi.
Keluaran AI harus dirender sebagai teks, bukan HTML mentah.

## 3. Tes
`test/`: penilaian, ambang batas tiap kategori, pemilihan paket, keutuhan bank soal (jumlah, id unik, bobot TKP, sebaran
kunci, tidak ada duplikat), analisa berbasis aturan, penyimpanan/impor data rusak, dan Worker dengan AI tiruan.
