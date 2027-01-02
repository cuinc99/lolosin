# Yang perlu diputuskan pemilik

Semua hal di bawah sengaja tidak saya lakukan sendiri. Urutannya dari yang paling mendesak sebelum SKD 2–21 Februari 2027.

| # | Keputusan | Saran saya | Cara melakukannya |
|---|---|---|---|
| 1 | Menayangkan branch `perbaikan-rilis` | Tayangkan, lalu baca `npm run laporan` tiap hari selama masa SKD | `npm run deploy`. Deploy pertama juga membuat database D1 untuk laporan soal bila belum ada; simpan perubahan `wrangler.jsonc` |
| 2 | Alamat kontak | **Sudah diputuskan 2 Januari 2027.** Emailnya tampil di halaman Kontak dan di dialog laporan yang gagal terkirim | Mengubahnya: `email` (atau `pesan`, tautan `https://wa.me/…`) di `public/js/pemilik.js`, lalu tayangkan |
| 3 | Nama pembuat | Kini tertulis `cuinc99`, dari alamat situsnya. Nama asli lebih dipercaya, tetapi itu pilihan Anda | Ubah `nama` di `public/js/pemilik.js` |
| 4 | Peninjau manusia | Minta guru atau alumni CPNS memeriksa 100–200 soal TWK dan TKP. Semua pemeriksaan sejauh ini dilakukan AI | `node alat/status.mjs --tinjau P1-TWK-01 …` mencatat soal yang sudah mereka periksa |
| 5 | Dukungan sukarela | Trakteer | [usulan-premium.md](usulan-premium.md) bagian 1 |
| 6 | Paket tambahan berbayar | Tunda sampai sesudah SKD | [usulan-premium.md](usulan-premium.md) bagian 2 |
| 7 | Perbandingan skor anonim | Tunda sampai sesudah SKD | [usulan-perbandingan-skor.md](usulan-perbandingan-skor.md) |
| 8 | Boleh tidaknya soal dipakai ulang orang lain | Halaman Ketentuan kini mengizinkan pemakaian pribadi dan belajar bersama, bukan dijual. Pastikan Anda setuju | `public/js/tampilan/ketentuan.js` |

## Pengaturan Cloudflare (zona cuinc99.dev)

Diperiksa 2 Januari 2027 dari luar, tanpa mengubah apa pun.

1. **Always Use HTTPS: nyalakan.** `http://lolosin.cuinc99.dev/` masih menjawab 200, tidak dialihkan. Browser mengabaikan HSTS yang dikirim lewat http, jadi kunjungan pertama lewat http tidak terlindungi. Selain itu, pemakaian luring dan penyimpanan nilai berbeda antara http dan https. Letaknya: SSL/TLS → Edge Certificates → Always Use HTTPS. Ini berlaku untuk seluruh zona; bila situs lain di zona itu masih butuh http, pakai Redirect Rule khusus `lolosin.cuinc99.dev`.
2. **Web Analytics: matikan injeksi otomatis** untuk `lolosin.cuinc99.dev`. Skripnya (`static.cloudflareinsights.com/beacon.min.js`) disisipkan zona dan diblokir CSP, jadi tidak menghasilkan data apa pun dan hanya memunculkan galat di konsol. Letaknya: Analytics & Logs → Web Analytics → situs → Manage site → nonaktifkan pemasangan otomatis. Bila Anda memang ingin statistik kunjungan, itu berarti melonggarkan CSP dan mengubah halaman Privasi yang kini menyatakan "tanpa pelacak".
3. **Network Error Logging (boleh dibiarkan).** Cloudflare mengirim header `nel` dan `report-to`, sehingga browser bisa melaporkan kegagalan jaringan ke Cloudflare. Halaman Privasi sudah menyebutnya. Bisa dimatikan di Network → Network Error Logging.

Saya tidak mengubah DNS, zona, atau Worker apa pun, tidak melakukan push, dan tidak men-deploy.
