# Usulan: perbandingan skor anonim

Status: **menunggu keputusan pemilik**. Belum ada kode server yang dibuat.

## Yang dilihat pengguna

Di halaman nilai paket penuh, di bawah nilai per bagian:

> **Bandingkan dengan peserta lain**
> Nilai Anda 342. Lebih tinggi dari sekitar 6 dari 10 orang yang mengerjakan Paket 4.
> [Bandingkan nilai saya]  · Yang dikirim hanya nomor paket dan tiga nilai.

- Tidak ada yang dikirim sebelum tombolnya ditekan, sama seperti saran AI dan laporan soal.
- Tanpa nama, tanpa peringkat, dan tanpa papan juara. Papan juara mudah dicurangi dan membuat peserta pemula berkecil hati.
- Hanya percobaan pertama tiap paket yang bisa dibandingkan, karena mengulang paket yang sama menaikkan nilai.

## Yang dikirim dan disimpan

Kiriman: `{"paket": 4, "twk": 95, "tiu": 110, "tkp": 168}`. Tidak ada tanggal, formasi, lama pengerjaan, jawaban, atau penanda perangkat.

Server tidak menyimpan kirimannya satu per satu, hanya **hitungan per rentang nilai**:

| paket | bagian | rentang | jumlah |
|---|---|---|---|
| 4 | total | 340–349 | 27 |
| 4 | TWK | 95–99 | 31 |

Dengan begitu tidak ada baris yang bisa ditelusuri ke satu orang. Hasil baru ditampilkan bila paket itu sudah punya paling sedikit 50 kiriman; sebelumnya tertulis "Pembandingnya belum cukup".

## Cara kerja

- Satu tambahan jalur di Worker, `POST /api/banding`, memakai database D1 `LAPORAN` yang sudah ada (tabel baru). Ukuran Worker tetap di bawah 13 KB.
- Pemeriksaan yang sama dengan `/api/lapor`: asal situs sendiri, badan kecil, nilai harus mungkin (TWK dan TIU kelipatan 5, TKP 0 atau 45–225), batas laju per alamat.
- Jawabannya hitungan per rentang untuk paket itu; persentasenya dihitung di perangkat.

## Batasnya

- Siapa pun bisa mengirim nilai palsu. Batas laju mengurangi, bukan menghilangkan. Karena itu kalimatnya "sekitar 6 dari 10", bukan angka persis.
- Pengguna Lolosin bukan gambaran semua pelamar. Halaman harus mengatakan bahwa ini bukan peluang lulus.
- Biaya: dua sampai empat baris D1 per kiriman, masih dalam jatah gratis untuk ribuan kiriman per hari.

## Yang perlu diputuskan

1. Setuju dibuat atau tidak. Saran saya: **tunda sampai sesudah SKD Februari 2027**, kecuali pemakainya sudah ratusan per paket; sebelum itu kebanyakan paket tidak akan mencapai 50 kiriman.
2. Bila setuju, halaman Privasi dan ringkasan "Data Anda di Lolosin" diubah pada rilis yang sama.
