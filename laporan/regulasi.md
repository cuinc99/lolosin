# Soal per regulasi

Ditulis oleh `node alat/regulasi.mjs`, jangan disunting. Keadaan peraturan diperiksa pada 2 Januari 2027.

Bila sebuah peraturan berubah: baca ulang semua soal di barisnya, betulkan yang terdampak, catat di
`public/data/koreksi.json`, lalu jalankan `npm run cek` dan uji ulang soalnya (lihat `laporan/akurasi.md`).

431 dari 600 soal TWK punya rujukan. Sisanya soal bacaan dan penerapan nilai yang jawabannya ada di teks soal.

## Yang perlu dipantau

| Peraturan | Soal | Catatan | Nomor soal |
|---|---|---|---|
| UUD 1945 | 98 | Hanya berubah lewat amendemen MPR. | P1-TWK-14, P1-TWK-20, P1-TWK-24, P1-TWK-31, P1-TWK-38, P1-TWK-39, P1-TWK-40, P2-TWK-17, P2-TWK-18, P2-TWK-38, P2-TWK-39, P2-TWK-40, P3-TWK-04, P3-TWK-32, P3-TWK-36, P3-TWK-38, P3-TWK-39, P3-TWK-40, P4-TWK-11, P4-TWK-17, P4-TWK-37, P4-TWK-40, P5-TWK-34, P5-TWK-36, P5-TWK-37, P5-TWK-40, P6-TWK-23, P6-TWK-24, P6-TWK-35, P6-TWK-37, P6-TWK-38, P6-TWK-39, P7-TWK-04, P7-TWK-17, P7-TWK-23, P7-TWK-38, P7-TWK-39, P8-TWK-22, P8-TWK-38, P8-TWK-39, P8-TWK-40, P9-TWK-16, P9-TWK-37, P9-TWK-38, P9-TWK-40, P10-TWK-22, P10-TWK-36, P10-TWK-38, P10-TWK-39, P10-TWK-40, P11-TWK-37, P11-TWK-38, P11-TWK-40, P12-TWK-18, P12-TWK-37, P12-TWK-38, P12-TWK-39, P12-TWK-40, P13-TWK-37, P13-TWK-38, P13-TWK-39, P13-TWK-40, P14-TWK-01, P14-TWK-05, P14-TWK-17, P14-TWK-18, P14-TWK-40, P15-TWK-19, P15-TWK-23, P15-TWK-37, P15-TWK-38, P15-TWK-39, P16-TWK-20, P16-TWK-31, P16-TWK-37, P16-TWK-38, P16-TWK-39, P17-TWK-12, P17-TWK-15, P17-TWK-34, P17-TWK-36, P17-TWK-37, P17-TWK-38, P17-TWK-39, P18-TWK-16, P18-TWK-21, P18-TWK-36, P18-TWK-37, P18-TWK-39, P18-TWK-40, P19-TWK-35, P19-TWK-36, P19-TWK-38, P19-TWK-39, P19-TWK-40, P20-TWK-22, P20-TWK-37, P20-TWK-38 |
| UU 23/2019 | 38 | Pengelolaan sumber daya nasional untuk pertahanan. Kabar revisi ada pada 2026, tetapi pengesahannya tidak ditemukan. | P1-TWK-11, P1-TWK-36, P2-TWK-35, P2-TWK-36, P2-TWK-37, P3-TWK-15, P3-TWK-37, P4-TWK-34, P4-TWK-36, P5-TWK-11, P5-TWK-13, P5-TWK-35, P7-TWK-11, P7-TWK-36, P8-TWK-35, P8-TWK-36, P9-TWK-34, P10-TWK-35, P10-TWK-36, P11-TWK-11, P11-TWK-35, P12-TWK-15, P12-TWK-35, P13-TWK-34, P13-TWK-35, P13-TWK-36, P14-TWK-35, P15-TWK-11, P15-TWK-36, P16-TWK-35, P16-TWK-36, P17-TWK-35, P18-TWK-34, P18-TWK-35, P19-TWK-12, P20-TWK-12, P20-TWK-35, P20-TWK-36 |
| UU 24/2009 | 18 | Bendera, bahasa, lambang negara, dan lagu kebangsaan. Pelaksana bahasanya Perpres 63/2019. | P1-TWK-32, P2-TWK-31, P3-TWK-31, P6-TWK-31, P7-TWK-31, P7-TWK-32, P8-TWK-31, P8-TWK-32, P9-TWK-22, P9-TWK-31, P10-TWK-31, P11-TWK-31, P12-TWK-31, P12-TWK-37, P14-TWK-01, P14-TWK-31, P20-TWK-02, P20-TWK-40 |
| UU 23/2014 | 13 | Pemerintahan daerah. Sering diubah lewat undang-undang lain. | P1-TWK-22, P3-TWK-23, P6-TWK-40, P7-TWK-21, P8-TWK-19, P8-TWK-23, P9-TWK-39, P11-TWK-36, P11-TWK-39, P12-TWK-18, P12-TWK-36, P14-TWK-39, P16-TWK-40 |
| UU 20/2023 | 12 | ASN. Pantau revisinya dan peraturan pelaksana yang baru. Kabar revisi ada, tetapi pengesahannya tidak ditemukan. | P2-TWK-33, P5-TWK-33, P13-TWK-32, P14-TWK-33, P14-TWK-34, P15-TWK-34, P16-TWK-09, P18-TWK-33, P19-TWK-07, P19-TWK-33, P20-TWK-01, P20-TWK-08 |
| UU 20/2001 | 11 | Perubahan UU Tipikor. Sejak 2 Januari 2026 Pasal 5, 11, dan 13 digantikan KUHP baru. | P1-TWK-06, P5-TWK-32, P6-TWK-33, P6-TWK-34, P7-TWK-34, P7-TWK-35, P8-TWK-33, P8-TWK-34, P12-TWK-08, P12-TWK-33, P13-TWK-08 |
| PP 94/2021 | 10 | Disiplin PNS. Dapat diganti bila peraturan pelaksana UU ASN yang baru terbit. | P4-TWK-08, P4-TWK-33, P12-TWK-34, P14-TWK-33, P14-TWK-34, P16-TWK-33, P17-TWK-06, P18-TWK-31, P19-TWK-07, P20-TWK-34 |
| UU 12/2011 | 9 | Pembentukan peraturan. Sudah diubah UU 15/2019, UU 13/2022, dan UU 1/2026 (yang terakhir mengubah Pasal 15). | P1-TWK-37, P4-TWK-38, P5-TWK-38, P5-TWK-39, P10-TWK-17, P14-TWK-37, P17-TWK-20, P19-TWK-37, P20-TWK-39 |
| UU 13/2022 | 2 | Perubahan kedua UU 12/2011. Baca bersama UU 1/2026. | P6-TWK-36, P7-TWK-40 |
| UU 19/2019 | 2 | KPK. Tugas dan susunannya sering dipersoalkan di MK. | P9-TWK-33, P14-TWK-32 |
| UU 31/1999 | 2 | Tipikor. Sejak 2 Januari 2026 beberapa pasalnya digantikan KUHP baru (UU 1/2023); sebut nomor pasal hanya sesudah diperiksa. | P12-TWK-33, P17-TWK-08 |
| Peraturan KPK 2/2019 | 1 | Pelaporan gratifikasi. Diubah Peraturan KPK 1/2026. | P6-TWK-34 |
| UU 1/2023 | 1 | KUHP baru, berlaku sejak 2 Januari 2026. | P13-TWK-08 |
| UU 2/2024 | 1 | Daerah Khusus Jakarta. | P10-TWK-37 |
| UU 21/2025 | 1 | Pengelolaan ruang udara. | P18-TWK-38 |
| UU 3/2022 | 1 | Ibu Kota Negara, diubah UU 21/2023. Pemindahan ditetapkan dengan keputusan presiden. | P10-TWK-37 |

## Lainnya

| Peraturan | Soal | Nomor soal |
|---|---|---|
| UU 3/2002 | 10 | P2-TWK-35, P8-TWK-37, P9-TWK-35, P13-TWK-34, P15-TWK-36, P16-TWK-11, P17-TWK-11, P17-TWK-34, P19-TWK-34, P19-TWK-35 |
| UU 28/1999 | 6 | P1-TWK-35, P2-TWK-34, P3-TWK-35, P10-TWK-32, P10-TWK-33, P11-TWK-32 |
| UU 30/2014 | 6 | P1-TWK-34, P3-TWK-33, P11-TWK-34, P12-TWK-32, P13-TWK-09, P17-TWK-33 |
| Keppres 316/1959 | 3 | P1-TWK-02, P2-TWK-14, P7-TWK-03 |
| Keppres 24/2016 | 2 | P3-TWK-16, P9-TWK-22 |
| Keppres 28/2006 | 2 | P1-TWK-12, P9-TWK-15 |
| Peraturan KPK 3/2024 | 2 | P9-TWK-10, P15-TWK-08 |
| TAP MPR XVIII/MPR/1998 | 2 | P9-TWK-22, P19-TWK-17 |
| UU 17/1985 | 2 | P10-TWK-15, P17-TWK-40 |
| UU 43/2008 | 2 | P2-TWK-23, P17-TWK-16 |
| UU 5/1983 | 2 | P2-TWK-22, P2-TWK-23 |
| Keppres 150/1959 | 1 | P9-TWK-36 |
| Keppres 22/2015 | 1 | P17-TWK-02 |
| Peraturan KPK 7/2016 | 1 | P15-TWK-08 |
| Perpres 63/2019 | 1 | P10-TWK-31 |
| PP 37/2002 | 1 | P13-TWK-24 |
| PP 43/2018 | 1 | P17-TWK-08 |
| PP 53/2010 | 1 | P17-TWK-06 |
| UU 1/2009 | 1 | P18-TWK-38 |
| UU 1/2026 | 1 | P4-TWK-38 |
| UU 13/2012 | 1 | P13-TWK-37 |
| UU 15/2004 | 1 | P11-TWK-37 |
| UU 15/2019 | 1 | P4-TWK-39 |
| UU 2/2021 | 1 | P12-TWK-39 |
| UU 29/2000 | 1 | P16-TWK-32 |
| UU 3/2014 | 1 | P6-TWK-32 |
| UU 32/2014 | 1 | P15-TWK-40 |
| UU 7/2011 | 1 | P2-TWK-15 |
