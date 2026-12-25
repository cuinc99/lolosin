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
npm run semua      # versi, tipe, tes unit, dan tes peramban
npm run hitung     # isi bank soal per subtopik
```

Peta kode dan aturan proyek ada di [CLAUDE.md](CLAUDE.md). Cara menayangkan ada di [DEPLOY.md](DEPLOY.md).

**Jalankan `npm run versi` setiap kali isi `public/` berubah** (sudah termasuk dalam `npm run cek`). Tanpa itu, pengguna lama tetap menerima versi yang tersimpan di perangkatnya.

## Fitur

Lolosin dibuat untuk orang yang jarang memakai aplikasi. Menunya empat: Beranda, Latihan, Nilai, dan Pengaturan. Tiap layar punya satu tombol utama.

- **Ujian**: 20 paket penuh (110 soal, 100 menit) dan tes singkat 22 soal. Simpan dan lanjutkan, lewatkan, daftar nomor, dan selesai otomatis saat waktu habis. Jawaban dan sisa waktu tetap ada setelah halaman ditutup.
- **Nilai**: lolos atau belum, nilai per bagian terhadap ambang batas, paling banyak tiga topik yang perlu dipelajari dulu, pemakaian waktu, dan pembahasan semua soal.
- **Latihan**: sepuluh soal per materi atau per topik, langsung dibahas, tanpa batas waktu. Materi ringkas ada di tiap topik.
- **Ulangi soal yang salah**: soal yang salah bisa langsung diulang, lalu muncul lagi setelah 3 dan 7 hari. Tiga kali benar, soal itu keluar dari daftar.
- **Saran AI**: hanya bila tombolnya ditekan.
- Huruf bisa diperbesar, mode gelap, cadangan ke berkas, pemakaian luring, dan bisa dipasang di layar utama.

Yang sengaja dihapus pada 26 Desember 2026 supaya sederhana: paket acak, mode ketat, tanda ragu-ragu, kertas buram, lompat subtes dan saringan nomor, target nilai, perkiraan peluang, rencana harian, hari beruntun, cetak, catatan bebas, dan latihan berwaktu. Riwayat dan catatan dari versi lama tetap terbaca.

## Bank soal

2.200 soal: 20 paket, masing-masing 30 TWK, 35 TIU (6 di antaranya gambar), dan 45 TKP. Letaknya di `public/soal/`, satu berkas per paket dan subtes. Letak kunci dan letak bobot 5 terbagi rata di A sampai E pada tiap subtes di setiap paket.

**Asal soal.** Semua soal ditulis baru dari kisi-kisi dan dari pola yang dilaporkan peserta tes 2018–2024 (RISET.md bagian 5). Tidak ada soal asli CAT atau soal situs lain yang disalin. Paket 1–3 berasal dari rilis pertama. Paket 4–20 ditulis pada 26 Desember 2026 dengan bantuan beberapa model AI, lalu diperiksa seperti di bawah ini.

**Jawab ulang tanpa kunci.** Setiap bahan dijawab ulang oleh model AI lain yang tidak melihat kuncinya. Angka di bawah adalah hasil pertama, sebelum soal yang berbeda dibetulkan. Soal yang sudah dibetulkan tidak diuji ulang.

| Bahan paket 4–20 | Cocok dengan kunci |
|---|---|
| TWK | 536 dari 540 |
| TIU silogisme dan analitis | 162 dari 162 |
| TIU berhitung, deret, dan perbandingan | 215 dari 216 (satu lagi penguji yang keliru) |
| TIU penalaran induktif | 72 dari 72 |
| TIU soal cerita | 66 dari 72 (lima sudah diganti sebelum hasilnya keluar, satu penguji yang keliru) |
| TIU gambar | 34 dari 34 yang diperiksa, dari 102 soal |
| TKP, jawaban terbaik | 791 dari 810 |

Paket 1–3 dulu dijawab ulang dengan cara yang sama: TWK 90 dari 90 dan TIU 105 dari 105. Isi TWK paket 4–20 yang menyebut pasal atau peristiwa juga dicocokkan dengan naskah resminya, dan 13 soal dibetulkan.

**Yang masih perlu mata manusia**

- Belum ada pengajar atau penguji manusia yang meninjau paket 4–20.
- Bobot TKP adalah penilaian penulis soal. BKN tidak menerbitkan kunci TKP, jadi kecocokan antarmodel bukan bukti bahwa bobotnya sama dengan tes asli. Di paket 1–3 yang paling berdekatan: P1-TKP-05, P1-TKP-13, P1-TKP-21, P1-TKP-28, P2-TKP-10, P2-TKP-41, P3-TKP-08, P3-TKP-14, P3-TKP-25, P3-TKP-34, dan P3-TKP-35.
- Bila sebuah undang-undang direvisi, cari nomornya di berkas TWK, misalnya `grep -l "Nomor 23 Tahun 2019" public/soal/*-twk.json`. Yang paling sering dipakai: UU 23/2019, UU 24/2009, UU 23/2014, UU 12/2011, UU 20/2023, dan PP 94/2021. Di paket 1–3: P1-TWK-11, P1-TWK-15, P1-TWK-22, P2-TWK-07, P2-TWK-12, P3-TWK-13, dan P3-TWK-23.

**Sesudah rilis, jangan mengubah id soal atau urutan opsinya.** Riwayat pengguna menyimpan id dan nomor opsi. Perbaikan kalimat tidak masalah.

## Saran AI dan privasi

- Semua angka dan daftar topik dihitung di peramban. AI hanya menulis saran bila pengguna menekan "Minta saran AI".
- Yang dikirim: jenis kebutuhan, hari menuju SKD, nilai, dan waktu per subtopik. Nama, jawaban, dan tulisan pengguna tidak dikirim.
- Worker menolak kunci atau nilai di luar daftar, badan di atas 4 KB, dan asal selain situs sendiri. Batasnya 6 permintaan per menit per alamat IP dan 100 saran per hari untuk semua pengunjung. Isi permintaan tidak dicatat.
- Model: SEA-LION v4 27B, lalu Gemma 4 26B, lalu Llama 3.3 70B. Perkiraan sendiri: 103 neuron per saran, jadi jatah gratis harian cukup untuk sekitar 95 saran. Belum diukur.

## Catatan untuk yang melakukan deploy

1. `npm run deploy` (lihat DEPLOY.md). Semua pemeriksaan dijalankan lebih dulu.
2. Domain ada di `routes` pada `wrangler.jsonc`. Binding yang dibutuhkan: `ASSETS`, `AI`, dan `JATAH` (Durable Object `Jatah`, pagar biaya). `LAJU` opsional; ganti `namespace_id` bila bentrok dengan Worker lain di akun yang sama.
3. `public/_headers` memasang header keamanan untuk file statis. Header yang sama ada di Worker untuk jalur API; tes memastikan keduanya sama.
4. Pemakaian luring menyimpan seluruh bank soal di perangkat, sekitar 730 KB sesudah dimampatkan.

## Status uji

26 Desember 2026: 109 tes unit dan 54 tes peramban (desktop dan ponsel) lulus, termasuk ujian penuh tanpa jaringan. Belum dicoba di ponsel sungguhan dan belum dicoba oleh orang yang jarang memakai aplikasi.
