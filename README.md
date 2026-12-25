# Lolosin

Simulasi SKD CPNS 2026 di peramban: tanpa akun, data tersimpan lokal, alur mengikuti CAT BKN.
Ini simulasi latihan, bukan aplikasi resmi BKN.

- Aturan, kisi-kisi, pembanding, dan sumbernya ada di [RISET.md](RISET.md).
- Tidak ada dependensi dan tidak ada langkah build. Isi `public/` langsung disajikan apa adanya.

## Mulai mengembangkan

Perlu Node 22 ke atas.

```sh
npm install        # sekaligus memasang pemeriksaan sebelum commit
npm run siapkan    # sekali saja: mengunduh Chromium untuk tes peramban
npm run dev        # http://localhost:8787
npm run semua      # versi, tipe, tes unit, dan tes peramban
```

Perintah lain, peta kode, dan aturan proyek ada di [CLAUDE.md](CLAUDE.md). Cara menayangkan ada di [DEPLOY.md](DEPLOY.md).

## Perintah

Semuanya memerlukan Node 22 atau lebih baru.

```sh
node --test                 # semua tes
node alat/hitung-bank.mjs   # isi bank per paket, subtes, dan subtopik
node alat/versi.mjs         # tulis ulang daftar berkas dan versi di public/sw.js
npx wrangler dev            # pratinjau lokal beserta Worker
```

**Jalankan `node alat/versi.mjs` setiap kali isi `public/` berubah.** Tanpa itu, pengguna lama tetap menerima versi yang tersimpan di perangkatnya. Tes `berkas.test.js` gagal bila langkah ini terlewat.

## Isi

| Letak | Isi |
|---|---|
| `public/js/skd.js` | jumlah soal, waktu, ambang batas, subtopik, jadwal |
| `public/js/bank/` | 330 soal: `p1`–`p3`, masing-masing `twk`, `tiu`, `figural`, `tkp` |
| `public/js/penilaian.js`, `ujian.js`, `ulang.js`, `analisa.js`, `statistik.js`, `simpanan.js` | logika tanpa DOM, diuji di `test/` |
| `public/js/tampilan/` | satu berkas per halaman; `app.js` berisi rute |
| `public/sw.js` | pekerja layanan untuk pemakaian luring |
| `worker/index.js` | file statis dan `POST /api/analisa` |
| `alat/` | skrip pemeliharaan, tidak ikut disajikan |
| `.kerja/` | bahan riset lokal, tidak ikut di Git |

## Fitur

- Tiga paket penuh, paket acak, dan tes kilat 22 soal.
- Layar ujian ala CAT: simpan dan lanjutkan, lewatkan, panel nomor, tanda ragu-ragu, selesai otomatis. "Mode ketat CAT" meniru perilaku asli: "Selesai Ujian" aktif setelah semua soal terjawab, tanpa ragu-ragu dan alat bantu di bawah ini.
- Alat bantu ujian: kertas buram per soal, lompat antarsubtes, saringan nomor (kosong, ragu, terjawab), peringatan soal kosong per subtes, dan catatan berapa kali layar ujian ditinggalkan.
- Jawaban dan sisa waktu tetap ada setelah halaman dimuat ulang atau ditutup.
- Catatan Belajar: analisis per subtopik dan waktu, peluang terhadap ambang, serta rencana harian sampai H-1 yang bisa dicentang.
- Pembahasan dengan saringan, bank kesalahan berjarak (1, 2, 4, 7, 12 hari), latihan per subtopik dengan kunci langsung dan batas waktu opsional, target nilai pribadi, materi ringkas, riwayat, dan grafik.
- Ekspor dan impor data, mode gelap, lima ukuran huruf, pintasan papan ketik, cetak catatan, dan pemakaian luring.

## Bank soal

| | Paket 1 | Paket 2 | Paket 3 | Jumlah |
|---|---|---|---|---|
| TWK | 30 | 30 | 30 | 90 |
| TIU (6 figural per paket) | 35 | 35 | 35 | 105 |
| TKP | 45 | 45 | 45 | 135 |
| Total | 110 | 110 | 110 | **330** |

Letak kunci dan letak bobot 5 terbagi rata di A sampai E pada tiap subtes di setiap paket.

**Jawab ulang independen.** Dua agen lain menjawab ulang semua soal TWK dan TIU tanpa melihat kunci. Hasilnya cocok 90 dari 90 untuk TWK dan 105 dari 105 untuk TIU. Catatan mereka tetap ditindaklanjuti:

- P1-TIU-19: pengecoh 48 bisa dibenarkan dengan pola lain, diganti 47.
- P2-TIU-20: pembahasannya diperjelas.
- P1-TWK-06, P1-TWK-25, P1-TWK-26, P3-TWK-08, dan P3-TWK-29: kalimat atau contohnya diperbaiki.
- Tanda elipsis di akhir pokok soal diseragamkan menurut EYD V.

**Yang masih perlu mata manusia**

- Urutan bobot TKP adalah penilaian penulis soal dan belum ditinjau orang lain. Yang paling berdekatan: P1-TKP-05, P1-TKP-13, P1-TKP-21, P1-TKP-28, P2-TKP-10, P2-TKP-41, P3-TKP-08, P3-TKP-14, P3-TKP-25, P3-TKP-34, P3-TKP-35.
- Bila revisi UU ASN, UU 23/2019, atau UU Pemerintahan Daerah disahkan, periksa ulang P1-TWK-11, P1-TWK-15, P1-TWK-22, P2-TWK-07, P2-TWK-12, P3-TWK-13, dan P3-TWK-23.

**Sesudah rilis, jangan mengubah id soal atau urutan opsinya.** Riwayat pengguna menyimpan id dan nomor opsi. Perbaikan kalimat tidak masalah.

## Analisis AI dan privasi

- Semua angka dihitung di peramban. AI hanya menulis narasi dan mengurutkan fokus. Bila AI gagal, kuota habis, atau luring, analisis berbasis aturan yang dipakai, dan halaman menyebutkan sumbernya.
- Yang dikirim: jenis kebutuhan, hari menuju SKD, nilai, dan waktu per subtopik. Nama, jawaban, dan tulisan pengguna tidak dikirim. AI mati sampai pengguna mencentangnya di layar persiapan atau Pengaturan, atau menekan "Minta analisis AI".
- Worker menolak kunci atau nilai di luar daftar, badan di atas 4 KB, dan asal selain situs sendiri. Batasnya 6 permintaan per menit per alamat IP dan 100 analisis per hari untuk semua pengunjung. Isi permintaan tidak dicatat.
- Model: SEA-LION v4 27B, lalu Gemma 4 26B, lalu Llama 3.3 70B. Perkiraan sendiri: 103 neuron per analisis, jadi jatah gratis harian cukup untuk sekitar 95 analisis. Belum diukur.

## Catatan untuk yang melakukan deploy

1. `npm run deploy` (lihat DEPLOY.md). Semua pemeriksaan dijalankan lebih dulu.
2. Domain ada di `routes` pada `wrangler.jsonc`. Binding yang dibutuhkan: `ASSETS`, `AI`, dan `JATAH` (Durable Object `Jatah`, pagar biaya). `LAJU` opsional; ganti `namespace_id` bila bentrok dengan Worker lain di akun yang sama.
3. `public/_headers` memasang header keamanan untuk file statis. Header yang sama ada di Worker untuk jalur API; tes memastikan keduanya sama.

## Status uji

Sudah: `node --test` (113 lolos); di peramban lewat server lokal (dengan AI tiruan yang selalu gagal): alur ujian, hasil, catatan, dua tab, dan lebar ponsel 390 dan 360 px. Di situs hidup (24 Des 2026): berkas sama dengan sumber, header keamanan, asal lain ditolak, jawaban AI asli, batas laju, serta satu tes kilat sampai catatan.

Batas yang terlihat: batas laju 6 per menit longgar bila tiap permintaan membuka sambungan baru, jadi pagar utamanya jatah 100 per hari. Narasi AI kadang keliru, misalnya menyebut subtopik bernilai 0 "kosong" padahal dijawab salah.

Belum: jatah harian di server sungguhan, mode gelap, mode luring, pembaca layar, pemasangan sebagai aplikasi, dan ponsel fisik.
