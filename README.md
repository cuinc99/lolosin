# Lolosin

Simulasi SKD CPNS 2026 di peramban: tanpa akun, data tersimpan di perangkat, alur ujian mengikuti CAT BKN.
Ini simulasi latihan, bukan aplikasi resmi BKN.

- Aturan, kisi-kisi, pola soal, pembanding, dan sumbernya ada di [RISET.md](RISET.md).
- Tidak ada dependensi dan tidak ada langkah build. Isi `public/` langsung disajikan apa adanya.

## Mulai mengembangkan

Perlu Node 22 ke atas.

```sh
npm install        # sekaligus memasang pemeriksaan sebelum commit
npm run siapkan    # sekali saja: mengunduh Chromium untuk tes peramban
npm run dev        # http://localhost:8787
npm run semua      # validator soal, status, tipe, tes unit, dan tes peramban
npm run hitung     # isi bank soal per subtopik
npm run status     # menghitung ulang status pemeriksaan tiap soal
npm run regulasi   # soal yang perlu dibaca ulang bila sebuah peraturan berubah
```

Peta kode dan aturan proyek ada di [CLAUDE.md](CLAUDE.md). Cara menayangkan ada di [DEPLOY.md](DEPLOY.md).

**Jalankan `npm run versi` setiap kali isi `public/` berubah** (sudah termasuk dalam `npm run cek`). Tanpa itu, pengguna lama tetap menerima versi yang tersimpan di perangkatnya.

## Fitur

Lolosin dibuat untuk orang yang jarang memakai aplikasi. Menunya empat: Beranda, Latihan, Nilai, dan Pengaturan. Tiap layar punya satu tombol utama.

- **Belajar hari ini**: sesudah tes pertama, tombol utama Beranda berisi sepuluh soal: paling banyak lima yang pernah salah, sisanya dari topik yang belum kuat. Tanpa jadwal dan tanpa hari beruntun.
- **Ujian**: 20 paket penuh (110 soal, 100 menit) dan tes singkat 22 soal. Simpan dan lanjutkan, lewatkan, tandai ragu-ragu, daftar nomor, dan selesai otomatis saat waktu habis. Jawaban dan sisa waktu tetap ada setelah halaman ditutup.
- **Kartu nilai**: gambar berisi nilai TWK, TIU, dan TKP yang bisa dibagikan. Dibuat di perangkat, tanpa nama, formasi, atau tanggal.
- **Nilai**: lolos atau belum, nilai per bagian terhadap ambang batas, paling banyak tiga topik yang perlu dipelajari dulu, pemakaian waktu, dan pembahasan semua soal.
- **Pembahasan interaktif**: tiap soal dibuka langkah demi langkah. Soal hitungan menampilkan perhitungannya, dan kelima pilihan di semua soal punya alasan yang bisa diketuk.
- **Latihan**: sepuluh soal per materi atau per topik, langsung dibahas, tanpa batas waktu. Tiap topik punya materi ringkas dan satu contoh soal yang dibahas langkah demi langkah (dari Paket 20).
- **Ulangi soal yang salah**: soal yang salah bisa langsung diulang, lalu muncul lagi setelah 3 dan 7 hari. Tiga kali benar, soal itu keluar dari daftar.
- **Laporkan soal ini**: ada di bawah setiap pembahasan. Yang terkirim hanya nomor soal dan alasannya. Pemilik membacanya dengan `npm run laporan`.
- **Menjaga nilai**: sesudah tes ada ajakan mengirim cadangan ke WhatsApp, dan pengguna iPhone mendapat petunjuk memasang di layar utama.
- **Persiapan hari tes**: daftar bawaan dan aturan muncul di Beranda sejak 7 hari sebelum tes.
- **Halaman kepercayaan**: Tentang, Cara soal diperiksa, Koreksi soal, Privasi, Ketentuan, Kontak, dan Dukung, semuanya lewat tautan di kaki halaman.
- **Saran AI**: hanya bila tombolnya ditekan.
- Huruf bisa diperbesar, mode gelap, cadangan ke berkas, pemakaian luring, dan bisa dipasang di layar utama.

Yang sengaja dihapus pada 26 Desember 2026 supaya sederhana: paket acak, mode ketat, kertas buram, lompat subtes dan saringan nomor, target nilai, perkiraan peluang, rencana harian, hari beruntun, cetak, catatan bebas, dan latihan berwaktu. Tanda ragu-ragu ikut dihapus waktu itu, lalu dikembalikan pada 2 Januari 2027 karena diminta pemilik. Riwayat dan catatan dari versi lama tetap terbaca.

## Bank soal

2.200 soal dipakai: 20 paket, masing-masing 30 TWK, 35 TIU (6 di antaranya gambar), dan 45 TKP. Letaknya di `public/soal/`, satu berkas per paket dan subtes. Letak kunci dan letak bobot 5 terbagi rata di A sampai E pada tiap subtes di setiap paket; `npm run validasi` memeriksanya.

Berkasnya juga menyimpan 660 soal lama (240 TWK, 120 TIU, 300 TKP) yang digantikan pada 2 Januari 2027. Soal itu tidak dipilih lagi, tetapi riwayat pengguna masih memerlukannya.

**Asal soal.** Semua soal ditulis baru dengan bantuan AI dari kisi-kisi dan pola yang dilaporkan peserta tes (RISET.md bagian 5). Tidak ada soal asli CAT atau soal situs lain yang disalin. Paket 1–3 berasal dari rilis pertama, Paket 4–20 ditulis pada 26 Desember 2026, dan 660 pengganti ditulis pada 2 Januari 2027.

**Seberapa benar kuncinya?** Lihat [laporan/akurasi.md](laporan/akurasi.md). Ringkasnya: semua soal dijawab ulang oleh dua model AI tanpa melihat kunci, tiap selisih ditinjau, dan 200 soal TWK dan TIU yang diundi acak diperiksa lagi dengan naskah resmi atau hitungan ulang. Hasilnya 200 dari 200 benar, jadi batas bawah 95%-nya 98,1%. Semua pemeriksanya AI.

**Yang masih perlu mata manusia**

- Belum ada pengajar atau penguji manusia yang meninjau soalnya. Catat hasilnya dengan `node alat/status.mjs --tinjau <id ...>`; angkanya langsung tampil di aplikasi.
- Bobot TKP adalah penilaian penulis soal. BKN tidak menerbitkan kunci TKP, jadi kecocokan antarmodel bukan bukti bahwa bobotnya sama dengan tes asli.
- Bila sebuah undang-undang berubah, baca ulang soal di barisnya pada [laporan/regulasi.md](laporan/regulasi.md).

**Sesudah rilis, jangan mengubah id soal atau urutan opsinya.** Riwayat pengguna menyimpan id dan nomor opsi. Perbaikan kalimat tidak masalah, asalkan dicatat di `public/data/koreksi.json`. Langkahnya ada di CLAUDE.md.

## Saran AI dan privasi

- Semua angka dan daftar topik dihitung di peramban. AI hanya menulis saran bila pengguna menekan "Minta saran AI".
- Yang dikirim: jenis kebutuhan, hari menuju SKD, nilai, dan waktu per subtopik. Nama, jawaban, dan tulisan pengguna tidak dikirim.
- Worker menolak kunci atau nilai di luar daftar, badan di atas 4 KB, dan asal selain situs sendiri. Batasnya 6 permintaan per menit per alamat IP dan 100 saran per hari untuk semua pengunjung. Isi permintaan tidak dicatat.
- Model: SEA-LION v4 27B, lalu Gemma 4 26B, lalu Llama 3.3 70B. Perkiraan sendiri: 103 neuron per saran, jadi jatah gratis harian cukup untuk sekitar 95 saran. Belum diukur.

## Apakah data pengguna hilang saat rilis baru?

Tidak. Nilai, catatan, dan ujian yang sedang berjalan ada di `localStorage` peramban pengguna. Rilis baru hanya mengganti berkas aplikasi dan cache-nya. `e2e/pembaruan.spec.js` memeriksanya setiap kali tes dijalankan.

Yang bisa menghapus data:

- Pengguna membersihkan data peramban, memakai mode penyamaran, atau berganti HP tanpa cadangan.
- Safari di iPhone, sesudah tujuh hari pemakaian Safari tanpa Lolosin disentuh ([WebKit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)). Aplikasi di layar utama tidak terkena, tetapi penyimpanannya terpisah dari Safari dan mulai kosong. Karena itu petunjuknya meminta cadangan dikirim dulu.
- Pindah domain. `localStorage` terikat pada alamat situs.
- Rilis yang mengubah bentuk data tanpa membaca bentuk lamanya. Aturannya ada di CLAUDE.md.

## Catatan untuk yang melakukan deploy

1. `npm run deploy` (lihat DEPLOY.md). Semua pemeriksaan dijalankan lebih dulu.
2. Domain ada di `routes` pada `wrangler.jsonc`. Binding yang dibutuhkan: `ASSETS`, `AI`, `JATAH` (Durable Object `Jatah`, pagar biaya), dan `LAPORAN` (D1, laporan soal). `LAJU` opsional; ganti `namespace_id` bila bentrok dengan Worker lain di akun yang sama.
3. `public/_headers` memasang header keamanan untuk file statis. Header yang sama ada di Worker untuk jalur API; tes memastikan keduanya sama.
4. Pemakaian luring menyimpan seluruh bank soal di perangkat, sekitar 1,7 MB sesudah dimampatkan (1,3 MB sebelum 2 Januari 2027). Selisihnya terutama 660 soal lama yang tetap disimpan dan alasan baru di setiap pilihan.

## Status uji

2 Januari 2027: 141 tes unit dan 136 tes peramban (desktop dan ponsel) lulus, termasuk ujian penuh tanpa jaringan dan pembaruan ke rilis baru dengan data yang tetap utuh. Belum dicoba di ponsel sungguhan (termasuk memasang di iPhone dan mengirim cadangan ke WhatsApp) dan belum dicoba oleh orang yang jarang memakai aplikasi.

Di lingkungan yang membatasi jumlah thread, seperti sandbox agen, tes yang membuka tab kedua bisa gagal dengan `net::ERR_ABORTED` bila semua tes dijalankan sekaligus. Jalankan per bagian: `npx playwright test --workers=1 --shard=1/4`, lalu 2/4, 3/4, dan 4/4.
