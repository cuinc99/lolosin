# Usulan: dukungan sukarela dan paket tambahan

Status: **menunggu keputusan pemilik**. Halaman "Dukung Lolosin" sudah ada, tetapi tombol pembayarannya tidak muncul
selama `donasi` di `public/js/pemilik.js` kosong. Tidak ada pembayaran yang dipasang.

Prinsip: 2.200 soal, pembahasan, ujian penuh, nilai, dan latihan **tetap gratis**. Tidak ada kalimat yang menjanjikan kelulusan.

## 1. Dukungan sukarela (bisa dibuka kapan saja)

Muncul hanya di halaman nilai dan halaman Dukung, tidak pernah selama ujian. Pilihannya Rp5 ribu, Rp10 ribu, atau Rp20 ribu.

| Penyedia | Potongan yang tercatat | Cocok untuk Lolosin |
|---|---|---|
| [Trakteer](https://new.trakteer.id/feature-and-pricing) | 5% ditambah biaya pembayaran (QRIS tercatat 0,77%); bisa dibebankan ke pendukung | **Saran saya.** Halaman harganya resmi dan jelas, bentuknya "traktir", tidak perlu kode di Lolosin |
| [Saweria](https://quasa.io/id/media/saweria-atau-sociabuzz-mana-yang-menyisakan-lebih-banyak-dari-rp100000) | 5% ditambah 0,8–2%; dilaporkan ada biaya bila akun lama tidak aktif | Lebih dikenal, tetapi dibuat untuk siaran langsung |
| [SociaBuzz](https://fintar.id/banding/sociabuzz) | 5%; penarikan ke bank dilaporkan Rp4.500 | Setara; penarikan kecil terasa mahal |

Angka Saweria dan SociaBuzz berasal dari tulisan pihak ketiga (November 2026), jadi periksa lagi di akun penyedianya sebelum mendaftar.

Hal yang perlu diperhatikan:

- Nama atau foto di akun penyedia akan terlihat umum. Pakai nama yang memang boleh diketahui orang.
- Pengumpulan sumbangan dari masyarakat bisa memerlukan izin PUB ([UU 9/1961 dan Permensos 8/2024](https://kodenirlaba.org/panduan/donasi-online-yayasan/)). Karena itu sebut sebagai **dukungan untuk pembuat aplikasi**, bukan penggalangan dana sosial. Apakah dukungan seperti ini termasuk PUB belum saya pastikan; tanyakan ke Dinas Sosial atau konsultan bila jumlahnya membesar.
- Penghasilannya tetap dilaporkan di SPT.

Cara membuka: isi `donasi: 'https://trakteer.id/…'` di `public/js/pemilik.js`, jalankan `npm run versi`, lalu tayangkan.

## 2. Paket tambahan sekali bayar

Harga yang diusulkan: **Rp29 ribu**, sekali bayar, berlaku sampai seleksi CPNS berikutnya. Rentang yang Anda sebut Rp19–39 ribu; pembanding pasar Rp10–129 ribu.

| Isi | Mengapa layak dibayar | Apakah mengurangi yang gratis |
|---|---|---|
| Rencana belajar harian sampai tanggal tes | Banyak peserta bingung mulai dari mana | Tidak. "Belajar hari ini" tetap gratis |
| Grafik perkembangan per topik dari semua tes | Berguna bagi yang mengerjakan banyak paket | Tidak. Nilai dan topik lemah tetap gratis |
| Cetak atau simpan PDF berisi soal yang salah dan pembahasannya | Dipakai belajar tanpa layar | Tidak. Pembahasan di layar tetap gratis |
| Latihan berwaktu per topik dengan catatan kecepatan | Melatih waktu, keluhan umum peserta | Tidak. Ujian berwaktu penuh tetap gratis |

Tidak disarankan: soal khusus pembayar, kelas, grup, atau "jaminan lulus".

### Cara kerja tanpa akun

1. Pembeli membayar di halaman penyedia, lalu menerima **kode** lewat email dari penyedia itu.
2. Kode dimasukkan di Pengaturan. Kode berisi tanggal berlaku dan tanda tangan digital; aplikasi memeriksanya di perangkat dengan kunci publik, jadi tetap jalan tanpa internet.
3. Lolosin tidak menerima nama, email, atau data pembayaran. Ganti HP: masukkan kode yang sama, atau pulihkan dari cadangan.

Kekurangannya: kode bisa dibagikan kepada teman. Dengan harga serendah ini, menurut saya itu lebih baik daripada memaksa orang membuat akun.

### Penyedia pembayaran

| Penyedia | Yang tercatat | Catatan |
|---|---|---|
| Mayar | QRIS 0,7%; biaya platform untuk penjualan biasa belum saya temukan | Bisa menjual kode atau produk digital tanpa server sendiri; syarat akun perorangan perlu dicek |
| [Midtrans](https://pay.kasera.id/banding/midtrans) | QRIS 0,7%; perorangan dengan KTP dan NPWP | Perlu server untuk membuat transaksi; tarif produk digital bisa berbeda |
| [Xendit](https://temanqris.com/alternatif-midtrans-xendit-qris) | QRIS 0,7% ditambah biaya proses | Dilaporkan tidak lagi menerima perorangan tanpa badan usaha |

Semua angka di tabel ini dari tulisan pihak ketiga tahun 2026. Yang menentukan adalah halaman harga resmi saat Anda mendaftar.

## Urutan yang saya sarankan

1. **Sekarang:** buka dukungan sukarela lewat Trakteer. Tidak perlu kode baru.
2. **Sesudah SKD Februari 2027:** lihat berapa orang yang mendukung. Bila ada puluhan, baru buat paket tambahan, mulai dari PDF soal yang salah karena paling mudah dipahami nilainya.
3. Ketentuan, Privasi, dan cara pengembalian uang ditulis sebelum pembayaran pertama diterima.
