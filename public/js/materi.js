// Materi ringkas per subtopik. Ditulis sendiri mengikuti kisi-kisi KepmenPANRB 674/2026.
import { SUBTOPIK, nomorAktif, susunId } from './skd.js';

/** Nomor soal Paket 20 yang menjadi contoh di tiap topik. Dipilih yang mudah dan langkahnya jelas. */
const CONTOH = {
  nasionalisme: 1, integritas: 7, 'bela-negara': 12, konsensus: 22, bahasa: 28,
  silogisme: 3, induktif: 5, analitis: 12, berhitung: 14, deret: 21, perbandingan: 24, cerita: 29, serial: 31, analogi: 33, matriks: 34,
  pelayanan: 3, jejaring: 10, sosbud: 18, tik: 26, profesionalisme: 31, antiradikal: 41,
};
/** @param {string} s subtopik */
export const idContoh = (s) => susunId(20, SUBTOPIK[s].subtes, nomorAktif(20, SUBTOPIK[s].subtes)[CONTOH[s] - 1]);

export const MATERI = {
  nasionalisme: {
    inti: 'Yang diukur adalah sikap mencintai tanah air, menghargai keberagaman, serta menjaga persatuan dan identitas nasional. Soalnya kebanyakan berupa kasus, bukan hafalan.',
    poin: [
      'Tonggak sejarah: Budi Utomo 20 Mei 1908, Sumpah Pemuda 28 Oktober 1928, Proklamasi 17 Agustus 1945.',
      'Sumpah Pemuda memuat tiga hal: satu tanah air, satu bangsa, dan menjunjung bahasa persatuan, yaitu bahasa Indonesia.',
      'Nasionalisme yang sehat terbuka pada bangsa lain. Chauvinisme merasa bangsanya paling unggul, sedangkan primordialisme mengutamakan ikatan asal.',
      'Contoh penerapan: memakai produk dalam negeri dengan pertimbangan mutu, menyaring budaya luar, dan menolak ujaran yang memecah belah.',
    ],
    kiat: 'Pilih tindakan yang aktif dan mempersatukan. Hindari jawaban yang menutup diri dari dunia luar atau hanya bersifat seremonial.',
  },
  integritas: {
    inti: 'Integritas berarti pikiran, perkataan, sikap, dan tindakan selaras dengan kejujuran, juga ketika tidak ada yang mengawasi.',
    poin: [
      'Korupsi mencakup lebih dari mengambil uang negara. UU 31/1999 jo. UU 20/2001 juga mengatur suap, gratifikasi, pemerasan, penggelapan dalam jabatan, dan benturan kepentingan dalam pengadaan.',
      'Gratifikasi yang berhubungan dengan jabatan dan berlawanan dengan tugas dianggap suap. Penerima wajib melaporkannya ke KPK paling lambat 30 hari kerja.',
      'Benturan kepentingan ditangani dengan mengungkapkannya dan menarik diri dari pengambilan keputusan.',
      'Sembilan nilai antikorupsi KPK: jujur, peduli, mandiri, disiplin, tanggung jawab, kerja keras, sederhana, berani, dan adil.',
    ],
    kiat: 'Jawaban terbaik biasanya menolak atau melaporkan lewat saluran resmi, bukan sekadar diam atau menegur di depan umum.',
  },
  'bela-negara': {
    inti: 'Bela negara adalah tekad, sikap, dan tindakan warga negara untuk menjaga kedaulatan, keutuhan wilayah, dan keselamatan bangsa sesuai peran masing-masing.',
    poin: [
      'Pasal 27 ayat (3) UUD 1945: setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara. Pasal 30 ayat (1) mengatur usaha pertahanan dan keamanan negara.',
      'UU 23/2019 mengatur Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara, termasuk pembinaan kesadaran bela negara.',
      'Nilai dasarnya: cinta tanah air, sadar berbangsa dan bernegara, setia pada Pancasila, rela berkorban, dan kemampuan awal bela negara.',
      'Hari Bela Negara diperingati setiap 19 Desember, merujuk pada Pemerintah Darurat Republik Indonesia (PDRI) yang dibentuk pada 1948.',
      'Ancaman tidak selalu militer. Hoaks, narkoba, serangan siber, dan bencana juga dihadapi lewat bela negara.',
    ],
    kiat: 'Cocokkan tindakan dengan peran tokoh dalam soal. Dokter, guru, dan mahasiswa membela negara lewat profesinya, tidak harus memanggul senjata.',
  },
  konsensus: {
    inti: 'Empat konsensus kebangsaan: Pancasila sebagai dasar dan ideologi negara, UUD 1945 sebagai hukum dasar tertulis, NKRI sebagai bentuk negara, dan Bhinneka Tunggal Ika sebagai semboyan.',
    poin: [
      'BPUPKI bersidang pertama pada 29 Mei–1 Juni 1945. Pancasila disahkan sebagai bagian Pembukaan UUD 1945 oleh PPKI pada 18 Agustus 1945.',
      'UUD 1945 diamendemen empat kali: 1999, 2000, 2001, dan 2002. Kedaulatan berada di tangan rakyat dan dilaksanakan menurut UUD (Pasal 1 ayat 2); Indonesia adalah negara hukum (Pasal 1 ayat 3).',
      'Bentuk negara kesatuan tidak dapat diubah (Pasal 37 ayat 5).',
      'Semboyan Bhinneka Tunggal Ika berasal dari kakawin Sutasoma karya Mpu Tantular. Dasarnya kini Pasal 36A UUD 1945.',
      'Lembaga: MPR mengubah dan menetapkan UUD; DPR membentuk undang-undang bersama Presiden; MK menguji undang-undang terhadap UUD; MA menguji peraturan di bawah undang-undang.',
    ],
    kiat: 'Untuk soal sila, cari kata kuncinya: musyawarah mengarah ke sila ke-4, pemerataan dan hak sosial ke sila ke-5, martabat manusia ke sila ke-2.',
  },
  bahasa: {
    inti: 'Soal bahasa menguji pemahaman bacaan dan ketepatan berbahasa. Acuan ejaannya EYD edisi V.',
    poin: [
      'Ide pokok adalah gagasan yang didukung semua kalimat lain. Letaknya bisa di awal, di akhir, atau tersirat.',
      'Simpulan hanya boleh memakai informasi dalam bacaan. Pernyataan yang masuk akal tetapi tidak ada dasarnya di teks adalah pengecoh.',
      'Kalimat efektif punya subjek dan predikat yang jelas serta tidak mubazir. "Bagi para siswa diharapkan hadir" kehilangan subjek; yang tepat "Para siswa diharapkan hadir".',
      'Kata depan "di", "ke", dan "dari" ditulis terpisah (di rumah). Awalan "di-" ditulis serangkai (ditulis).',
      'Kata baku yang sering keliru: apotek, risiko, izin, aktivitas, analisis, praktik, nasihat, jadwal.',
    ],
    kiat: 'Baca pertanyaannya dulu, lalu bacaannya. Coret opsi yang memuat kata mutlak seperti "semua" atau "pasti" bila teks tidak menyebutnya.',
  },
  silogisme: {
    inti: 'Tarik simpulan yang pasti benar dari premis, tanpa menambah pengetahuan umum.',
    poin: [
      'Semua A adalah B, semua B adalah C → semua A adalah C.',
      'Semua A adalah B, sebagian C adalah A → sebagian C adalah B.',
      'Jika P maka Q. Bila P terjadi, Q terjadi. Bila Q tidak terjadi, P tidak terjadi. Bila P tidak terjadi atau Q terjadi, tidak ada simpulan pasti.',
      'Dua premis "sebagian" tidak menghasilkan simpulan pasti. Dua premis negatif juga tidak.',
      'Ingkaran "semua A adalah B" adalah "ada A yang bukan B", bukan "semua A bukan B".',
    ],
    kiat: 'Gambar lingkaran himpunan di kepala. Bila Anda bisa membayangkan satu keadaan yang membuat opsi itu salah, opsi itu bukan simpulan.',
  },
  induktif: {
    inti: 'Dari beberapa fakta, cari pola, penjelasan, atau perkiraan yang paling didukung. Jawabannya paling mungkin benar, bukan pasti benar.',
    poin: [
      'Pilih generalisasi yang cakupannya sama dengan data. Data tiga desa tidak cukup untuk menyimpulkan seluruh provinsi.',
      'Kejadian yang bersamaan belum tentu sebab-akibat. Cari faktor lain yang ikut berubah.',
      'Untuk soal memperkuat atau memperlemah, periksa apakah opsi menyentuh penghubung antara data dan simpulan.',
      'Penjelasan terbaik mencakup semua fakta, termasuk yang tampak janggal.',
    ],
    kiat: 'Waspadai kata "semua", "selalu", dan "pasti". Simpulan induktif yang baik biasanya memakai "cenderung" atau "kemungkinan".',
  },
  analitis: {
    inti: 'Susun kemungkinan dari sejumlah syarat: urutan, jadwal, tempat duduk, atau pembagian kelompok.',
    poin: [
      'Buat simbol pendek untuk tiap syarat, misalnya A < B untuk "A sebelum B".',
      'Tempatkan syarat yang paling mengikat lebih dulu: posisi pasti, lalu yang berdampingan, lalu yang relatif.',
      'Bila bercabang, tulis paling banyak dua atau tiga kemungkinan. Yang sama di semua kemungkinan adalah yang pasti benar.',
      'Bedakan "pasti benar", "mungkin benar", dan "tidak mungkin".',
    ],
    kiat: 'Untuk "mungkin benar", uji opsi satu per satu dan coret yang melanggar satu syarat saja. Tidak perlu menyusun semua kemungkinan.',
  },
  berhitung: {
    inti: 'Hitungan sederhana dengan pecahan, persen, desimal, dan urutan operasi, tanpa kalkulator.',
    poin: [
      'Urutan operasi: kurung, pangkat atau akar, kali dan bagi dari kiri, lalu tambah dan kurang dari kiri.',
      'Pecahan yang perlu hafal: 1/8 = 12,5%; 3/8 = 37,5%; 5/8 = 62,5%; 7/8 = 87,5%; 1/6 ≈ 16,67%; 1/3 ≈ 33,33%.',
      'a% dari b sama dengan b% dari a. Jadi 16% dari 25 sama dengan 25% dari 16, yaitu 4.',
      'a² − b² = (a + b)(a − b). Contoh: 53² − 47² = 100 × 6 = 600.',
      'Kalikan dengan 25 dengan cara dikali 100 lalu dibagi 4.',
    ],
    kiat: 'Perkirakan hasilnya dulu. Sering kali tiga opsi bisa dicoret dari besaran atau angka satuannya saja.',
  },
  deret: {
    inti: 'Cari aturan yang berlaku untuk semua angka, lalu lanjutkan. Bentuknya bisa deret biasa, tabel, atau rumus suku ke-n.',
    poin: [
      'Langkah pertama: tulis selisih antarsuku. Bila belum tetap, tulis selisih dari selisihnya.',
      'Bila suku membesar cepat, cari pengali: ×2, ×3, atau ×2 lalu +1.',
      'Bila naik turun, pecah menjadi dua deret: suku ganjil dan suku genap.',
      'Pola lain: bilangan kuadrat, kubik, prima, dan jumlah dua suku sebelumnya (Fibonacci).',
      'Tabel: cari hubungan di satu baris yang lengkap, misalnya angka pertama × angka kedua. Uji di baris lain sebelum mengisi tanda tanya.',
      'Suku ke-n: bila selisihnya tetap, suku ke-n = suku pertama + (n − 1) × selisih.',
    ],
    kiat: 'Pastikan aturan cocok untuk semua suku yang tersedia, bukan hanya tiga suku pertama. Lewati bila 60 detik belum menemukan pola.',
  },
  perbandingan: {
    inti: 'Ada dua bentuk. Yang pertama mengurutkan tiga data P, Q, dan R. Yang kedua menilai apakah keterangan yang diberikan sudah cukup untuk menjawab.',
    poin: [
      'Mengurutkan P, Q, dan R: samakan bentuknya dulu, misalnya semua menjadi pecahan, desimal, atau pangkat.',
      'Bila ada huruf seperti x, uji nilai positif, negatif, nol, dan pecahan. Pilih pernyataan yang benar untuk semuanya.',
      'Kecukupan data: uji keterangan (1) sendirian, lalu lupakan dan uji (2) sendirian. Bila keduanya kurang, baru gabungkan.',
      'Keterangan disebut cukup bila jawabannya hanya satu. Anda tidak perlu menghitung sampai selesai.',
      'x² = 9 punya dua penyelesaian, yaitu 3 dan −3, jadi belum cukup untuk memastikan nilai x.',
    ],
    kiat: 'Pada soal kecukupan data, jangan memakai isi keterangan (1) saat menilai keterangan (2). Ini kekeliruan yang paling sering.',
  },
  cerita: {
    inti: 'Ubah cerita menjadi persamaan, lalu selesaikan dengan langkah paling pendek.',
    poin: [
      'Kecepatan rata-rata = jarak total : waktu total, bukan rata-rata dari dua kecepatan.',
      'Pekerjaan bersama: 1/t = 1/a + 1/b. Berpapasan: kecepatan dijumlahkan. Menyusul: kecepatan dikurangkan.',
      'Berbalik nilai: pekerja × hari tetap. Bila pekerja bertambah, hari berkurang.',
      'Diskon bertingkat 20% lalu 10% berarti 0,8 × 0,9 = 0,72, yaitu potongan 28%, bukan 30%.',
      'Untuk rata-rata gabungan, jumlahkan total nilai lalu bagi total orang.',
    ],
    kiat: 'Tandai yang ditanyakan sebelum menghitung. Banyak pengecoh adalah hasil antara yang benar, tetapi bukan yang diminta.',
  },
  serial: {
    inti: 'Beberapa gambar berubah mengikuti pola. Tentukan gambar berikutnya.',
    poin: [
      'Pisahkan unsur gambar dan ikuti satu per satu: bentuk, putaran, posisi, jumlah, dan isian.',
      'Putaran biasanya kelipatan 45° atau 90°. Besarnya bisa bertambah setiap langkah.',
      'Pola isian sering berulang dua atau tiga langkah.',
    ],
    kiat: 'Pakai satu unsur yang paling jelas untuk mencoret opsi, lalu lanjutkan ke unsur kedua.',
  },
  analogi: {
    inti: 'Temukan perubahan dari gambar pertama ke gambar kedua, lalu terapkan pada gambar ketiga.',
    poin: [
      'Perubahan yang umum: putaran, pencerminan, tukar tempat dalam dan luar, tukar isian, serta tambah atau kurang jumlah.',
      'Sering ada dua perubahan sekaligus. Opsi pengecoh biasanya hanya memenuhi salah satunya.',
      'Cermin membalik kiri dan kanan. Putaran tidak mengubah arah lekuk bentuk.',
    ],
    kiat: 'Sebutkan perubahannya dalam satu kalimat sebelum melihat opsi.',
  },
  matriks: {
    inti: 'Lengkapi kotak kosong dalam susunan 3 × 3 berdasarkan pola baris dan kolom.',
    poin: [
      'Periksa baris dulu, lalu pastikan dengan kolom.',
      'Pola pembagian: tiap baris memuat tiga unsur yang sama dengan urutan berbeda. Cari unsur yang belum ada.',
      'Pola penjumlahan: gambar ketiga adalah gabungan dua gambar sebelumnya, atau gabungan tanpa bagian yang sama.',
      'Pola gerak: unsur berpindah atau berputar dengan langkah tetap ke kanan dan ke bawah.',
    ],
    kiat: 'Bila dua opsi tersisa, periksa kolom ketiga. Jawaban yang benar memenuhi kedua arah.',
  },
  pelayanan: {
    inti: 'Yang dinilai: ramah, cekatan, tanpa pamrih, dan mau memperbaiki layanan terus-menerus.',
    poin: [
      'Dengarkan kebutuhan warga, beri solusi yang sesuai aturan, lalu pastikan masalahnya selesai.',
      'Dahulukan kelompok rentan dengan cara yang adil dan transparan.',
      'Keluhan berulang ditanggapi dengan perbaikan prosedur, bukan hanya permintaan maaf.',
      'Tolak imbalan dengan sopan.',
    ],
    kiat: 'Opsi terbaik menyelesaikan masalah orang di depan Anda sekaligus mencegahnya terulang.',
  },
  jejaring: {
    inti: 'Yang dinilai: membangun dan memelihara kerja sama di dalam dan di luar unit untuk mencapai tujuan organisasi.',
    poin: [
      'Mulai dari tujuan bersama, lalu bagi peran dan jadwal dengan jelas.',
      'Berbagi informasi yang relevan lebih awal, bukan sesudah masalah muncul.',
      'Konflik antarunit diselesaikan dengan mempertemukan pihak dan mencari kebutuhan masing-masing.',
      'Jaga hubungan setelah proyek selesai, tetap dalam koridor etika.',
    ],
    kiat: 'Opsi yang mengajak pihak lain terlibat aktif biasanya lebih tinggi daripada mengerjakan semuanya sendiri atau langsung menyerahkan ke atasan.',
  },
  sosbud: {
    inti: 'Yang dinilai: hubungan sosial yang positif dengan menghargai keragaman latar belakang.',
    poin: [
      'Pelajari dulu kebiasaan setempat sebelum menilai atau mengubahnya.',
      'Perbedaan bahasa, adat, dan agama diakomodasi tanpa mengorbankan aturan dan mutu kerja.',
      'Candaan atau stereotipe yang merendahkan perlu ditanggapi, dengan cara yang tidak mempermalukan.',
      'Libatkan semua kelompok dalam kegiatan, bukan hanya mayoritas.',
    ],
    kiat: 'Toleransi pasif (membiarkan) nilainya lebih rendah daripada membangun interaksi dan saling memahami.',
  },
  tik: {
    inti: 'Yang dinilai: mau belajar dan memakai teknologi secara bijak, sesuai etika, untuk mempermudah tugas.',
    poin: [
      'Sambut sistem baru dengan belajar, mencoba, lalu membantu rekan yang tertinggal.',
      'Lindungi data pribadi dan kata sandi. Jangan mengirim data dinas lewat akun pribadi.',
      'Periksa kebenaran informasi dan keluaran alat otomatis sebelum dipakai.',
      'Sediakan jalan lain bagi warga yang belum terbiasa dengan layanan digital.',
    ],
    kiat: 'Opsi terbaik menggabungkan pemanfaatan teknologi dan tanggung jawab, bukan salah satunya saja.',
  },
  profesionalisme: {
    inti: 'Yang dinilai: keahlian, akuntabilitas, integritas, dan komitmen terhadap pekerjaan dan organisasi.',
    poin: [
      'Akui kesalahan lebih awal, perbaiki, lalu cegah agar tidak terulang.',
      'Susun prioritas berdasarkan dampak dan tenggat, lalu komunikasikan bila ada yang tidak terkejar.',
      'Tolak instruksi yang melanggar aturan dengan alasan yang jelas dan lewat jalur yang benar.',
      'Terus mengembangkan kemampuan, juga ketika tidak diminta.',
    ],
    kiat: 'Pilih tindakan yang bertanggung jawab atas hasil. Menunggu perintah atau melempar tugas biasanya bernilai rendah.',
  },
  antiradikal: {
    inti: 'Yang dinilai: berpikir dan bertindak bijak, menolak kekerasan dan pemaksaan kehendak, serta menerima perbedaan yang tidak bertentangan dengan ideologi bangsa.',
    poin: [
      'Kenali tandanya: menganggap kelompok lain musuh, membenarkan kekerasan, dan menolak dasar negara.',
      'Periksa fakta sebelum menuduh. Keyakinan atau penampilan yang berbeda bukan tanda radikalisme.',
      'Ajak bicara secara pribadi bila masih berupa pandangan. Laporkan lewat saluran resmi bila ada ajakan kekerasan atau ancaman.',
      'Jangan ikut menyebarkan konten provokatif, juga dengan maksud mengecam.',
    ],
    kiat: 'Hindari dua ujung: membiarkan dan main hakim sendiri. Jawaban terbaik tegas pada kekerasan, tetapi tetap merangkul orangnya.',
  },
};
