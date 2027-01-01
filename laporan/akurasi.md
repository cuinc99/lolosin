# Akurasi kunci bank soal

Keadaan 2 Januari 2027, branch `perbaikan-rilis`. Angka status dihitung `npm run status`; angka per gelombang dihitung `node alat/uji-buta/banding.mjs`.

## Ringkasan

- **Selisih tersisa: 0.** Semua 2.200 soal yang dipakai sudah dijawab ulang oleh dua model tanpa melihat kunci.
- **Akurasi kunci TWK dan TIU: 200 dari 200 soal sampel acak benar.** Interval keyakinan 95%: 98,1%–100% (Wilson). Target 98% tercapai pada batas bawahnya.
- **Semua pemeriksa adalah AI.** Belum ada satu pun soal yang ditinjau manusia, jadi angka di atas berarti "menurut pemeriksaan AI dengan rujukan", bukan pengesahan ahli.
- Tidak ada kunci atau poin soal lama yang diganti hurufnya. Beberapa soal lama memang cacat dan dibetulkan lewat kalimat atau pilihannya; daftarnya di bawah.

## Definisi

Akurasi = persentase soal TWK dan TIU yang kuncinya benar sesudah diverifikasi. Kunci dianggap benar bila (1) didukung naskah resmi, sumber tepercaya, atau hitungan ulang, dan (2) tidak ada pilihan lain yang sama benarnya.

TKP tidak masuk hitungan. BKN tidak menerbitkan kunci TKP, jadi yang bisa diukur hanya kesepakatan, bukan kebenaran.

## Keadaan akhir

"Langsung sepakat" berarti GPT-6.2 Sol dan Gemini 4 Neon sama-sama memilih kunci pada isi soal yang sekarang.

| Subtes | Soal | Langsung sepakat | Selisih, kunci dipertahankan | Belum diuji | Ditinjau manusia |
|---|--:|--:|--:|--:|--:|
| TWK | 600 | 600 | 0 | 0 | 0 |
| TIU | 700 | 698 | 2 | 0 | 0 |
| TKP | 900 | 900 | 0 | 0 | 0 |
| Jumlah | 2.200 | 2.198 | 2 | 0 | 0 |

Dua selisih yang dipertahankan adalah P12-TIU-31 dan P3-TIU-33: GPT salah membaca gambar, Gemini menjawab sesuai kunci, dan gambarnya sudah dihitung ulang.

Status terikat pada isi soal. Begitu teks, tabel, gambar, pilihan, kunci, atau poin berubah, soal kembali menjadi draf dan `npm run cek` menolaknya sampai statusnya diperbarui.

## Uji buta per gelombang

Gelombang 1 memakai bank lama. Sesudah itu 660 soal diganti (gelombang 2 dan 3) dan soal yang dipertegas diuji lagi (gelombang 3 sampai 5). "Cocok" dihitung terhadap kunci sekarang; tidak ada kunci yang berubah di antaranya.

| Gelombang | Lembar | Soal | GPT cocok | Gemini cocok | GPT beda | Gemini beda |
|--:|---|--:|--:|--:|--:|--:|
| 1 | TWK | 600 | 600 | 600 | 0 | 0 |
| 1 | TIU tulisan | 580 | 580 | 580 | 0 | 0 |
| 1 | TKP | 900 | 860 | 892 | 40 | 8 |
| 2 | TWK | 253 | 253 | 253 | 0 | 0 |
| 2 | TIU tulisan | 122 | 122 | 122 | 0 | 0 |
| 2 | TIU gambar | 120 | 116 | 120 | 4 | 0 |
| 3 | TWK | 4 | 4 | 4 | 0 | 0 |
| 3 | TIU tulisan | 1 | 1 | 1 | 0 | 0 |
| 3 | TIU gambar | 7 | 7 | 7 | 0 | 0 |
| 3 | TKP | 339 | 326 | 337 | 13 | 2 |
| 4 | TWK | 1 | 1 | 1 | 0 | 0 |
| 4 | TKP | 29 | 28 | 29 | 1 | 0 |
| 5 | TWK | 11 | 11 | 11 | 0 | 0 |
| 5 | TIU tulisan | 1 | 1 | 1 | 0 | 0 |
| 5 | TIU gambar | 4 | 4 | 4 | 0 | 0 |
| 5 | TKP | 4 | 4 | 4 | 0 | 0 |

Kedua penguji mendapat soal tanpa kunci, tanpa pembahasan, dan dilarang membuka proyek ini. Petunjuknya juga meminta mereka menandai soal yang cacat, dan temuan itu ikut ditindaklanjuti walaupun jawabannya cocok.

## Audit sampel acak dengan rujukan

Dua model bisa salah dengan cara yang sama, jadi sesudah uji buta diambil sampel acak (benih 2027): 100 soal TWK dan 100 soal TIU. Pemeriksa ketiga menjawab tanpa kunci, lalu mencatat dasar dan sumbernya satu per satu di [audit-sampel.json](audit-sampel.json).

| Sampel | Soal | Kunci benar | Batas bawah 95% |
|---|--:|--:|--:|
| TWK | 100 | 100 | 96,3% |
| TIU | 100 | 100 | 96,3% |
| **TWK dan TIU** | **200** | **200** | **98,1%** |

- Batas bawah 98,1% hanya berlaku untuk gabungan TWK dan TIU. Per subtes, sampelnya terlalu kecil untuk mengklaim 98%.
- Sesudah audit, 2 soal sampel disunting (P14-TIU-34 dan P7-TIU-12): warna panah dan ejaan. Keduanya diuji buta lagi dan cocok; kuncinya tidak berubah.
- 23 soal lain yang diragukan penulisnya diperiksa terpisah, di luar sampel acak: 23 dari 23 kuncinya cocok. Sesudah itu tiga dipertegas kalimatnya (P9-TWK-38, P15-TWK-33, P19-TWK-36) dan dua dibetulkan ejaannya (P13-TWK-31, P14-TWK-36); kelimanya diuji buta lagi dan cocok.

## Keterbatasan

1. Semua pemeriksa adalah AI. Kesalahan yang dimiliki bersama oleh ketiganya tidak akan terlihat di angka ini. Obatnya peninjau manusia; `node alat/status.mjs --tinjau <id ...>` mencatat hasilnya.
2. Sebagian rujukan audit adalah sumber sekunder (Wikipedia, media, situs kampus), terutama untuk sejarah dan tokoh. Soal nilai (Pancasila, sikap warga negara) dinilai dari prinsip umum, bukan satu naskah.
3. Isi PermenPANRB 17/2024 diperiksa dari ringkasan, bukan naskah lengkapnya.
4. Peraturan bisa berubah menjelang tes. Daftar soal per peraturan ada di [regulasi.md](regulasi.md).
5. Uji buta mengukur kunci, bukan kemiripan dengan soal BKN. BKN tidak menerbitkan soalnya, jadi kemiripan hanya bisa diperkirakan dari kisi-kisi dan cerita peserta.

## TKP

- Gelombang 1 menemukan 44 soal yang pilihan terbaiknya dijawab lain oleh setidaknya satu penguji. Semua sudah dipertegas atau diganti.
- **P11-TKP-35**, yang dipertanyakan di permintaan awal, memang bermasalah: kedua penguji memilih jawaban yang berbeda dari kunci. Soalnya dibetulkan, lalu tetap digantikan soal baru dan tidak lagi muncul di tes.
- Di 49 soal, kedua penguji memilih kunci tetapi sama-sama menandai dua pilihan teratasnya hampir setara. Ini wajar untuk TKP, tetapi soal inilah yang paling berguna ditinjau manusia lebih dulu: P1-TKP-08, P1-TKP-33, P1-TKP-39, P1-TKP-42, P1-TKP-60, P2-TKP-27, P2-TKP-39, P2-TKP-41, P2-TKP-50, P3-TKP-06, P3-TKP-31, P4-TKP-46, P6-TKP-05, P6-TKP-06, P6-TKP-09, P6-TKP-35, P6-TKP-48, P6-TKP-52, P6-TKP-58, P7-TKP-07, P7-TKP-29, P7-TKP-60, P8-TKP-23, P8-TKP-33, P9-TKP-38, P9-TKP-60, P10-TKP-25, P10-TKP-31, P10-TKP-50, P10-TKP-56, P10-TKP-58, P11-TKP-34, P11-TKP-45, P11-TKP-57, P11-TKP-58, P12-TKP-39, P12-TKP-57, P13-TKP-31, P13-TKP-57, P14-TKP-13, P14-TKP-41, P14-TKP-59, P17-TKP-56, P17-TKP-60, P19-TKP-34, P19-TKP-40, P19-TKP-57, P19-TKP-59, P20-TKP-59.

## Semua selisih dan tindak lanjutnya

60 soal pernah dijawab berbeda dari kunci: 0 TWK, 4 TIU, 56 TKP. 10 di antaranya sudah diganti soal baru.

<details><summary>Daftar lengkap</summary>

| Soal | Kunci | Jawaban berbeda | Akhirnya |
|---|---|---|---|
| P1-TKP-03 | B | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P1-TKP-05 | B | GPT E (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P1-TKP-10 | D | GPT C (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P1-TKP-18 | E | GPT C (gel. 1) | Diganti soal baru |
| P1-TKP-44 | E | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P1-TKP-56 | A | GPT E (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P2-TKP-03 | A | GPT C (gel. 1) | Diganti soal baru |
| P2-TKP-04 | A | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P2-TKP-17 | E | GPT D (gel. 1), GPT D (gel. 3), GPT C (gel. 4) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P2-TKP-19 | A | GPT B (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P3-TIU-33 | A | GPT B (gel. 2) | Kunci dipertahankan, alasannya di `selisih.json` |
| P3-TKP-07 | A | GPT E (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P3-TKP-08 | E | GPT B (gel. 1) | Diganti soal baru |
| P3-TKP-25 | C | Gemini A (gel. 1) | Diganti soal baru |
| P3-TKP-27 | D | GPT B (gel. 1) | Diganti soal baru |
| P3-TKP-37 | E | Gemini D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P3-TKP-42 | B | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P3-TKP-45 | A | GPT B (gel. 1) | Diganti soal baru |
| P4-TKP-30 | C | Gemini B (gel. 1), GPT B (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P5-TKP-05 | D | GPT E (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P5-TKP-34 | C | GPT D (gel. 1) | Diganti soal baru |
| P6-TKP-15 | B | GPT A (gel. 1), GPT C (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P7-TKP-06 | B | GPT E (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P7-TKP-17 | A | GPT B (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P7-TKP-42 | E | GPT B (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P7-TKP-50 | A | GPT B (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P7-TKP-59 | B | GPT E (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P8-TKP-34 | E | GPT C (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P9-TKP-37 | C | GPT B (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P9-TKP-59 | C | GPT B (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P10-TKP-23 | B | GPT A (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P10-TKP-28 | E | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P10-TKP-39 | B | Gemini D (gel. 1), GPT D (gel. 1) | Diganti soal baru |
| P11-TIU-32 | B | GPT E (gel. 2) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P11-TKP-17 | B | Gemini D (gel. 1), GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P11-TKP-35 | A | Gemini D (gel. 1), GPT D (gel. 1) | Diganti soal baru |
| P11-TKP-39 | E | GPT C (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P11-TKP-50 | C | GPT A (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P12-TIU-31 | B | GPT E (gel. 2) | Kunci dipertahankan, alasannya di `selisih.json` |
| P12-TIU-33 | C | GPT A (gel. 2) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P12-TKP-26 | A | Gemini B (gel. 1) | Diganti soal baru |
| P12-TKP-32 | A | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P12-TKP-35 | C | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P12-TKP-39 | A | GPT E (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P13-TKP-06 | B | Gemini A (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P13-TKP-40 | E | GPT C (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P13-TKP-42 | E | GPT C (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P13-TKP-58 | A | GPT B (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P13-TKP-59 | A | GPT B (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P14-TKP-26 | E | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P14-TKP-48 | D | GPT E (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P15-TKP-59 | A | Gemini D (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P16-TKP-18 | C | GPT A (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P16-TKP-30 | E | GPT B (gel. 1), GPT B (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P16-TKP-34 | C | GPT E (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P16-TKP-39 | A | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P16-TKP-47 | D | GPT E (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P17-TKP-28 | E | GPT D (gel. 1) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P19-TKP-54 | B | Gemini A (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |
| P20-TKP-48 | A | GPT E (gel. 3) | Dipertegas, lalu dijawab sesuai kunci oleh keduanya |

</details>

## Koreksi soal

103 soal yang sudah pernah tayang dibetulkan (37 TWK, 22 TIU, 44 TKP), termasuk 5 koreksi Desember 2026. Daftar yang sama tampil di aplikasi di halaman "Perubahan dan koreksi soal" (`public/data/koreksi.json`).

Yang paling penting, karena jawaban lamanya tidak bisa dipertahankan apa adanya:

- P9-TWK-30: kelima pilihan memuat ejaan tidak baku, jadi tidak ada jawaban yang benar sepenuhnya.
- P6-TWK-01: jawaban benarnya kurang dari bunyi aturan.
- P17-TWK-17: rumusan Kaelan disebut sebagai rumusan Alfian.
- P7-TWK-01, P16-TWK-03, P12-TWK-10, P11-TWK-24: kalimatnya tidak sesuai undang-undang atau fakta sejarah.
- P9-TIU-04, P4-TWK-28, dan tujuh soal matriks gambar: ada pilihan kedua yang ikut benar.

<details><summary>TWK</summary>

| Soal | Bagian | Yang dibetulkan |
|---|---|---|
| P1-TWK-04 | pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P4-TWK-28 | kalimat soal | Tanpa kaidah penulisan nol sen, dua pilihan sama-sama memenuhi syarat. |
| P5-TWK-24 | pilihan jawaban, pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P6-TWK-01 | pilihan jawaban, pembahasan | Jawaban benar hanya menyebut “tidak lebih besar”, padahal aturannya lebih kecil dan lebih rendah daripada Merah Putih. |
| P6-TWK-03 | kalimat soal, rujukan | dr. Kariadi gugur pada 14 Oktober 1945, sehari sebelum pertempuran dimulai, bukan saat pertempuran. |
| P6-TWK-08 | kalimat soal | Hadiah keluarga pun gratifikasi dalam arti luas. Yang ditanyakan kini jelas: gratifikasi terkait jabatan. |
| P6-TWK-28 | pilihan jawaban | Data dua sekolah menunjukkan hubungan, belum membuktikan sebab, jadi simpulannya dilunakkan. |
| P7-TWK-01 | pilihan jawaban | Kalimat jawabannya disamakan dengan bunyi Pasal 64: yang dilarang untuk tujuan komersial adalah menyebarluaskan hasil ubahannya. |
| P7-TWK-09 | kalimat soal, pembahasan | Unsur pasalnya adalah ditugaskan mengurus atau mengawasi pengadaan. Keterangan itu kini ada di soal. |
| P7-TWK-22 | kalimat soal, rujukan | Rumusan tiga hak berasal dari Putusan MK 91/PUU-XVIII/2020. Rujukannya ditambahkan. |
| P9-TWK-17 | kalimat soal, rujukan | Isi pidato Yamin 29 Mei bersumber dari naskah terbitannya sendiri, jadi soal kini menyebut sumber itu. |
| P9-TWK-30 | pilihan jawaban, pembahasan | KBBI menulis “cendera mata” sebagai dua kata. Kelima pilihan ditulis serangkai, jadi tidak ada jawaban yang sepenuhnya baku. |
| P10-TWK-01 | kalimat soal, pembahasan, rujukan | Perpres 63/2019 memberi pengecualian terbatas. Pembahasannya kini menyebut hal itu. |
| P10-TWK-30 | pilihan jawaban, pembahasan | Kalimat jawabannya sendiri masih bisa dibaca dua arah (“di loket dua”). Susunannya diperbaiki. |
| P11-TWK-17 | kalimat soal | Pengakuan negara lain tidak menjadi syarat berdirinya negara. Kalimat pengantarnya diperbaiki. |
| P11-TWK-24 | kalimat soal, pilihan jawaban | Bab Pemerintahan Daerah sudah ada sejak 1945. Perubahan Kedua memperluas isinya, bukan menambah babnya. |
| P12-TWK-07 | pembahasan, rujukan | Pembahasan kini mencatat bahwa sebagian pasal korupsi sudah dipindahkan ke KUHP baru. |
| P12-TWK-10 | kalimat soal, pilihan jawaban, pembahasan | Toko bunga itu ditutup menjelang Hoegeng memimpin Jawatan Imigrasi, bukan ketika menjadi Kapolri. |
| P13-TWK-04 | pilihan jawaban, pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P13-TWK-14 | pilihan jawaban | Yang diterobos adalah blokade darat dan laut; pesawat itu menembusnya lewat udara. |
| P13-TWK-29 | kalimat soal | Kalimat (3) memuat biaya (fakta) dan penilaian (opini). Yang ditanyakan kini kalimat yang seluruhnya fakta. |
| P14-TWK-02 | pilihan jawaban, pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P14-TWK-16 | pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P14-TWK-22 | kalimat soal, rujukan | Kehadiran K.H. Wahid Hasyim diperdebatkan, jadi soal kini menyebut sumbernya, yaitu catatan Hatta. |
| P14-TWK-23 | kalimat soal | Kabupaten baru memerlukan paling sedikit lima kecamatan, jadi contoh satu kecamatan diganti. |
| P16-TWK-03 | kalimat soal, pilihan jawaban | Varietas tanaman dilindungi dengan hak Perlindungan Varietas Tanaman (UU 29/2000), bukan hak paten. |
| P17-TWK-01 | kalimat soal, pilihan jawaban, pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P17-TWK-03 | pilihan jawaban, pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P17-TWK-06 | kalimat soal, pembahasan, rujukan | Pasal 42 masih memberlakukan daftar hukuman sedang yang lama selama masa peralihan. Soal kini menanyakan isi Pasal 8, dan pembahasannya menjelaskan peralihan itu. |
| P17-TWK-09 | pilihan jawaban | Kata “atau” membuat menilai tanpa melapor seolah cukup. Konflik kepentingan tetap harus dilaporkan. |
| P17-TWK-17 | kalimat soal, rujukan | Ketiga dimensi itu rumusan Kaelan. Alfian menyebut realitas, idealisme, dan fleksibilitas. |
| P17-TWK-27 | kalimat soal | Jawabannya hitungan dari data di bacaan, bukan informasi tambahan. |
| P18-TWK-15 | kalimat soal, pembahasan | Pendataan saja belum membuat aset menjadi Komponen Pendukung; harus ada verifikasi dan penetapan. |
| P18-TWK-22 | kalimat soal | Pemaksaan mendarat didahului peringatan. Keterangan itu kini ada di soal. |
| P19-TWK-01 | kalimat soal | Soekarno ditangkap pada 29 Desember 1929; yang berlangsung pada 1930 adalah sidangnya. |
| P19-TWK-13 | pilihan jawaban | “Unsur bangsa lain” bisa dibaca sebagai negara asing. |

</details>

<details><summary>TIU</summary>

| Soal | Bagian | Yang dibetulkan |
|---|---|---|
| P4-TIU-32 | pilihan jawaban | Pilihan E diganti karena ikut benar bila isian dianggap selalu sama, bukan dibalik. |
| P5-TIU-33 | pilihan jawaban | Pilihan E diganti karena ikut benar bila isian dianggap selalu sama, bukan dibalik. |
| P7-TIU-12 | kalimat soal | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P9-TIU-04 | kalimat soal, pilihan jawaban, pembahasan | “Mobil Pak Darto” bisa dibaca sebagai mobil miliknya, sehingga dua pilihan sama-sama benar. |
| P10-TIU-27 | pembahasan | Pembahasan menyebut pecahan yang tidak ada di pilihan. |
| P11-TIU-32 | pilihan jawaban | Pilihan E diganti karena ikut benar bila isian dianggap selalu sama, bukan dibalik. |
| P12-TIU-09 | kalimat soal | “Tepat di antara” bisa diartikan di tengah tanpa harus bersebelahan. Kini ditulis “diapit langsung”. |
| P12-TIU-33 | pilihan jawaban | Pilihan A diganti karena ikut benar bila isian dianggap selalu sama, bukan dibalik. |
| P12-TIU-35 | gambar | Panah di satu baris selalu hitam. Kini warnanya mengikuti pola kolom seperti bentuk lainnya. |
| P13-TIU-14 | pembahasan | Asal pengecoh 100 dan 10 tertukar di pembahasan. |
| P13-TIU-35 | gambar | Panah di satu baris selalu hitam. Kini warnanya mengikuti pola kolom seperti bentuk lainnya. |
| P14-TIU-25 | pembahasan | Satuan luas di alasan pengecoh tertulis m², seharusnya cm². |
| P14-TIU-33 | pilihan jawaban | Pilihan B diganti karena ikut benar bila isian dianggap selalu sama, bukan dibalik. |
| P14-TIU-34 | gambar | Panah di satu baris selalu hitam. Kini warnanya mengikuti pola kolom seperti bentuk lainnya. |
| P16-TIU-32 | pilihan jawaban | Pilihan A diganti karena ikut benar bila isian dianggap selalu sama, bukan dibalik. |
| P17-TIU-33 | pilihan jawaban | Pilihan C diganti karena ikut benar bila isian dianggap selalu sama, bukan dibalik. |
| P18-TIU-26 | pembahasan | Pembahasan salah menyebut asal pengecoh 1 jam 30 menit. |
| P18-TIU-34 | gambar | Panah di satu baris selalu hitam. Kini warnanya mengikuti pola kolom seperti bentuk lainnya. |

</details>

<details><summary>TKP</summary>

| Soal | Bagian | Yang dibetulkan |
|---|---|---|
| P1-TKP-03 | pilihan jawaban, kalimat soal | Soal tidak memastikan ada benda yang boleh diraba. Kini disebut ada beberapa replika. |
| P1-TKP-05 | pilihan jawaban | Pilihan B diperjelas: ubinya dinikmati bersama warga, bukan diterima petugas. Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P1-TKP-10 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P1-TKP-44 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P2-TKP-04 | pilihan jawaban, kalimat soal | Soal belum menyebut apakah obat boleh ditunda. Kini disebut harus diminum malam itu. Situasi dilengkapi: resep lain di antrean tidak mendesak. |
| P2-TKP-17 | pilihan jawaban, kalimat soal, pembahasan | Situasi dilengkapi: penyuluhan biasa sudah pernah dicoba. Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P2-TKP-19 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P3-TKP-07 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P3-TKP-37 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P3-TKP-42 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P4-TKP-30 | pilihan jawaban, pembahasan | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P4-TKP-41 | pilihan jawaban | Dua pilihan teratas terlalu mirip. Kini jelas bahwa yang satu hanya sebatas urusan kantor. |
| P5-TKP-05 | pilihan jawaban, pembahasan | Anjuran keselamatan diperbaiki: warga dipandu keluar dahulu, tidak diminta membuka ventilasi. Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P5-TKP-26 | pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P6-TKP-15 | pilihan jawaban, pembahasan, kalimat soal | Situasi dilengkapi: kewenangan memutuskan ada pada Anda. Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P7-TKP-06 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P7-TKP-17 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P7-TKP-21 | pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P7-TKP-42 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P8-TKP-34 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P9-TKP-37 | pilihan jawaban, pembahasan | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P10-TKP-23 | pilihan jawaban, pembahasan | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P10-TKP-28 | kalimat soal | Situasi dilengkapi: kewenangan mengatur pendaftaran ada pada Anda. |
| P11-TKP-02 | pilihan jawaban | Anak yang demam tinggi harus diperiksa dulu. Hal itu kini disebut jelas di pilihan terbaik. |
| P11-TKP-17 | pilihan jawaban, pembahasan | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P11-TKP-35 | pilihan jawaban, pembahasan | Kedua pilihan teratas sama-sama dapat dibela. Kini hanya satu yang menghitung ulang sekaligus mencatat. |
| P11-TKP-39 | pilihan jawaban, pembahasan | Pilihan C dipertegas supaya tidak setara dengan pilihan terbaik. Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P12-TKP-32 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P12-TKP-35 | pilihan jawaban, kalimat soal, pembahasan | Bila naskah tidak boleh keluar dari ruang simpan, memotret di ruang baca pun melanggar. Aturannya kini: tidak boleh keluar dari gedung. |
| P12-TKP-39 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P12-TKP-45 | pembahasan | Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P13-TKP-06 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P13-TKP-40 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P13-TKP-42 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P14-TKP-26 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P16-TKP-18 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P16-TKP-30 | pilihan jawaban, pembahasan, kalimat soal | Situasi dilengkapi: nama penerima memang sudah diumumkan, yang harus dijaga NIK dan alamatnya. Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P16-TKP-34 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P16-TKP-39 | pilihan jawaban | Beda pilihan bernilai 5 dan 4 dipertegas. Poin tiap pilihan tetap. |
| P17-TKP-28 | pilihan jawaban, kalimat soal | Dua pilihan teratas masing-masing hanya menangani separuh masalah. Kini pilihan terbaiknya melindungi warga sekaligus memperbaiki penyebabnya. Ejaan disesuaikan dengan bentuk baku di KBBI. |
| P17-TKP-29 | pilihan jawaban | Kata sandi yang sudah terbaca harus diganti. Hal itu kini masuk ke pilihan terbaik. |
| P18-TKP-25 | kalimat soal | Soal tidak menjelaskan mengapa peladen masih menyala saat listrik padam. Kini disebut memakai baterai yang hampir habis. |
| P18-TKP-37 | pilihan jawaban, pembahasan | Soal tidak menyebut prosedur mana yang sah. Kini jawabannya menyeragamkan langkah bersama atasan sambil meminta penegasan. |
| P19-TKP-32 | pilihan jawaban | Kalimat lama seolah membuka rincian medis pekerja kepada pimpinan. Kini hanya kelayakan kerjanya yang disampaikan. |

</details>
