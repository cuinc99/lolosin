import { FORMASI, URUTAN_SUBTES } from '../skd.js';
import { h } from '../util.js';

const luar = (url, teks) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, teks);
const KEPMEN = 'https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf';
const JADWAL = [
  ['Pendaftaran', '27 November – 27 Desember 2026 (diperpanjang dari 21 Desember)'],
  ['Hasil seleksi administrasi', '5–8 Januari 2027'],
  ['Masa sanggah', '9–11 Januari 2027'],
  ['Pelaksanaan SKD', '2–21 Februari 2027'],
  ['Pengumuman hasil SKD', '1–7 Maret 2027'],
  ['SKB dengan CAT', '30 Maret – 6 April 2027'],
];
/** @type {[tombol: string[], arti: string, pisah?: string][]} */
const PINTASAN = [
  [['A', 'E'], 'memilih jawaban A sampai E (atau 1 sampai 5)', '–'],
  [['Enter'], 'simpan dan lanjutkan; pada latihan: periksa, lalu lanjut'],
  [['L'], 'lewatkan soal ini (ujian)'],
  [['R'], 'tandai ragu-ragu (ujian)'],
  [['←', '→'], 'soal sebelumnya atau berikutnya (ujian)', ' '],
];

export function tampilInfo() {
  return {
    judul: 'Aturan dan sumber',
    el: h('div', { class: 'halaman sempit' },
      h('h1', {}, 'Aturan SKD CPNS 2026'),
      h('p', {}, 'Lolosin adalah simulasi latihan, bukan aplikasi resmi BKN atau pemerintah. Angka di halaman ini diperiksa pada 24 Desember 2026. Pengumuman resmi instansi yang Anda lamar selalu lebih berwenang.'),
      h('section', { class: 'bagian' }, h('h2', {}, 'Soal, waktu, dan nilai'),
        h('ul', {},
          h('li', {}, '110 soal: TWK 30, TIU 35, dan TKP 45.'),
          h('li', {}, 'Waktu 100 menit. Penyandang disabilitas sensorik netra yang melamar kebutuhan khusus disabilitas mendapat 130 menit.'),
          h('li', {}, 'TWK dan TIU: benar 5, salah atau kosong 0. TKP: 1 sampai 5 menurut pilihan, kosong 0.'),
          h('li', {}, 'Nilai tertinggi 550: TWK 150, TIU 175, TKP 225.'),
          h('li', {}, 'Yang lanjut ke SKB paling banyak tiga kali jumlah kebutuhan jabatan, diambil dari peringkat peserta yang memenuhi ambang batas.')),
        h('p', { class: 'redup' }, 'Pembagian soal per subtopik di Lolosin adalah perkiraan sendiri karena keputusan menteri hanya menetapkan jumlah per subtes.')),
      h('section', { class: 'bagian' }, h('h2', {}, 'Nilai ambang batas'),
        h('div', { class: 'gulir' }, h('table', {},
          h('thead', {}, h('tr', {}, h('th', {}, 'Jenis kebutuhan'), URUTAN_SUBTES.map((s) => h('th', { class: 'angka' }, s)), h('th', { class: 'angka' }, 'Kumulatif'))),
          h('tbody', {}, Object.values(FORMASI).map((f) => h('tr', {}, h('td', {}, f.nama),
            f.ambang
              ? [...URUTAN_SUBTES, 'total'].map((k) => h('td', { class: 'angka' }, f.ambang[k] ? String(f.ambang[k]) : '–'))
              : h('td', { colspan: '4' }, 'Tidak ada angka tetap')))))),
        h('p', { class: 'redup' }, 'Tanda – berarti tidak diatur tersendiri untuk jenis kebutuhan itu.')),
      h('section', { class: 'bagian' }, h('h2', {}, 'Jadwal'),
        h('table', {}, h('tbody', {}, JADWAL.map(([a, b]) => h('tr', {}, h('th', { scope: 'row' }, a), h('td', {}, b)))))),
      h('section', { class: 'bagian' }, h('h2', {}, 'Pintasan papan ketik'),
        h('ul', {}, PINTASAN.map(([k, arti, pisah]) => h('li', {}, k.flatMap((x, i) => [i ? pisah : '', h('kbd', {}, x)]), ` ${arti}`)))),
      h('section', { class: 'bagian' }, h('h2', {}, 'Data Anda'),
        h('p', {}, 'Tidak ada akun, iklan, atau pelacak. Jawaban, nilai, dan catatan disimpan di peramban ini. Hanya bila Anda meminta analisis AI, ringkasan angka hasil tes beserta jenis kebutuhan dan jumlah hari menuju SKD dikirim ke server Lolosin dan diproses Cloudflare Workers AI, tanpa nama dan tanpa jawaban Anda.'),
        h('p', {}, 'Isi permintaan analisis tidak dicatat di server. ', h('a', { href: '#/pengaturan' }, 'Matikan analisis AI atau hapus data'))),
      h('section', { class: 'bagian' }, h('h2', {}, 'Sumber'),
        h('ul', {},
          h('li', {}, luar(KEPMEN, 'KepmenPANRB 674/2026'), ': komposisi, waktu, penilaian, ambang batas, dan kisi-kisi.'),
          h('li', {}, luar('https://www.bkn.go.id/prof-zudan-bkn-bersama-panselnas-perpanjang-pendaftaran-seleksi-cpns-hingga-27-desember-2026-tampung-animo-pelamar-dan-kebutuhan-instansi/', 'Siaran BKN 21 Desember 2026'), ': perpanjangan pendaftaran.'),
          h('li', {}, luar('https://rekrutmen.mahkamahagung.go.id/cpns2026', 'Rekrutmen CPNS Mahkamah Agung'), ': jadwal seleksi.'),
          h('li', {}, luar('https://www.bkn.go.id/wp-content/uploads/2024/08/Peraturan-BKN-Nomor-5-Tahun-2024-tentang-Pedoman-CAT.pdf', 'Peraturan BKN 5/2024'), ': tata tertib tes.'),
          h('li', {}, luar('https://cat.bkn.go.id/faq', 'Tanya jawab CAT BKN'), '.')),
        h('p', {}, 'Soal keliru atau pembahasan yang kurang tepat? Pakai tombol "Salin soal dan kunci" di pembahasan untuk mendiskusikannya; nomor soalnya ikut tersalin.')),
      h('p', { class: 'kecil redup' }, 'Huruf Atkinson Hyperlegible Next dari Braille Institute, lisensi ', h('a', { href: '/huruf/LISENSI-OFL.txt' }, 'SIL OFL 1.1'), '.')),
  };
}
