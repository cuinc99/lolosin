import { FORMASI, SUBTES, URUTAN_SUBTES } from '../skd.js';
import { JUMLAH_BANK } from '../bank.js';
import { h } from '../util.js';
import { ringkasMutu } from './metodologi.js';

const luar = (url, teks) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, teks);
export const KEPMEN = 'https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf';
export const JADWAL_SELEKSI = [
  ['Pendaftaran', '27 November – 27 Desember 2026 (diperpanjang dari 21 Desember)'],
  ['Hasil seleksi administrasi', '5–8 Januari 2027'],
  ['Masa sanggah', '9–11 Januari 2027'],
  ['Pelaksanaan SKD', '2–21 Februari 2027'],
  ['Pengumuman hasil SKD', '1–7 Maret 2027'],
  ['SKB dengan CAT', '30 Maret – 6 April 2027'],
];

export const HARI_TES = [
  'Datang paling lambat 60 menit sebelum jadwal. Peserta yang terlambat dinyatakan gugur.',
  'Bawa KTP dan kartu peserta ujian.',
  'Pakai baju rapi dan sepatu. Kaos, celana jin, dan sandal tidak boleh.',
  'HP, jam tangan, kalkulator, dan catatan tidak boleh dibawa masuk. Hanya pensil kayu yang boleh.',
  'Instansi bisa menambah aturan. Baca pengumuman instansi yang Anda lamar.',
];

export function tampilInfo() {
  return {
    judul: 'Tentang tes SKD',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Tentang tes SKD'),
      h('p', { class: 'pengantar' }, 'SKD adalah tes pertama dalam seleksi CPNS. Tesnya dikerjakan di komputer dan nilainya langsung keluar.'),
      h('section', { class: 'bagian' }, h('h2', {}, 'Isi tes'),
        h('ul', {},
          URUTAN_SUBTES.map((s) => h('li', {}, h('b', {}, `${SUBTES[s].awam} (${s}), ${SUBTES[s].jumlah} soal. `), `${SUBTES[s].uraian}.`)),
          h('li', {}, 'Semuanya 110 soal dalam 100 menit. Penyandang disabilitas sensorik netra yang melamar formasi khusus disabilitas mendapat 130 menit.'),
          h('li', {}, 'TWK dan TIU: benar 5 poin, salah atau kosong 0. TKP: 1 sampai 5 poin menurut pilihan, kosong 0. Tidak ada nilai minus.'))),
      h('section', { class: 'bagian' }, h('h2', {}, 'Nilai minimal supaya lolos'),
        h('p', {}, 'Disebut juga nilai ambang batas atau passing grade. Setelah lolos, peserta masih diperingkat: yang lanjut ke tahap berikutnya paling banyak tiga kali jumlah formasi.'),
        h('div', { class: 'gulir' }, h('table', {},
          h('thead', {}, h('tr', {}, h('th', {}, 'Jenis formasi'), URUTAN_SUBTES.map((s) => h('th', { class: 'angka' }, s)), h('th', { class: 'angka' }, 'Jumlah'))),
          h('tbody', {}, Object.values(FORMASI).map((f) => h('tr', {}, h('td', {}, f.nama),
            f.ambang
              ? [...URUTAN_SUBTES, 'total'].map((k) => h('td', { class: 'angka' }, f.ambang[k] ? String(f.ambang[k]) : '–'))
              : h('td', { colspan: '4' }, 'Tidak ada angka tetap')))))),
        h('p', { class: 'kecil redup' }, 'Tanda – berarti tidak diatur tersendiri untuk formasi itu.')),
      h('section', { class: 'bagian' }, h('h2', {}, 'Jadwal'),
        h('ul', {}, JADWAL_SELEKSI.map(([a, b]) => h('li', {}, h('b', {}, `${a}: `), b)))),
      h('section', { class: 'bagian' }, h('h2', {}, 'Pada hari tes'),
        h('ul', {}, HARI_TES.map((x) => h('li', {}, x)))),
      h('section', { class: 'bagian' }, h('h2', {}, 'Data Anda di Lolosin'),
        h('p', {}, 'Tidak ada akun, iklan, atau pelacak. Jawaban, nilai, dan catatan hanya disimpan di perangkat ini. Hanya bila Anda menekan "Minta saran AI", angka hasil tes dikirim ke server Lolosin untuk diproses, tanpa nama dan tanpa jawaban Anda. Isinya tidak dicatat di server. Bila Anda menekan "Laporkan soal ini", yang dikirim hanya nomor soal dan alasannya. ', h('a', { href: '#/privasi' }, 'Baca selengkapnya'))),
      h('section', { class: 'bagian' }, h('h2', {}, 'Dari mana soalnya?'),
        h('p', {}, `Ada ${JUMLAH_BANK.toLocaleString('id-ID')} soal, disusun dengan bantuan AI mengikuti kisi-kisi resmi 2026 serta pola dan topik yang diceritakan peserta tes tahun-tahun sebelumnya. Ini bukan bocoran dan bukan salinan soal asli. Pembagian soal per topik adalah perkiraan sendiri karena keputusan menteri hanya menetapkan jumlah per bagian.`),
        h('p', {}, h('b', {}, ringkasMutu()), ' ', h('a', { href: '#/metodologi' }, 'Baca cara soal dibuat dan diperiksa')),
        h('p', {}, 'Menemukan soal yang keliru? Tekan "Laporkan soal ini" di bawah pembahasannya. Laporannya dipakai untuk memperbaiki soal.')),
      h('section', { class: 'bagian' }, h('h2', {}, 'Sumber'),
        h('p', {}, 'Lolosin adalah simulasi latihan, bukan aplikasi resmi BKN atau pemerintah. Angka di halaman ini diperiksa pada 24 Desember 2026. Pengumuman resmi instansi selalu lebih berwenang.'),
        h('ul', {},
          h('li', {}, luar(KEPMEN, 'KepmenPANRB 674/2026'), ': isi tes, waktu, penilaian, nilai minimal, dan kisi-kisi.'),
          h('li', {}, luar('https://www.bkn.go.id/prof-zudan-bkn-bersama-panselnas-perpanjang-pendaftaran-seleksi-cpns-hingga-27-desember-2026-tampung-animo-pelamar-dan-kebutuhan-instansi/', 'Siaran BKN 21 Desember 2026'), ': perpanjangan pendaftaran.'),
          h('li', {}, luar('https://rekrutmen.mahkamahagung.go.id/cpns2026', 'Rekrutmen CPNS Mahkamah Agung'), ': jadwal seleksi.'),
          h('li', {}, luar('https://www.bkn.go.id/wp-content/uploads/2024/08/Peraturan-BKN-Nomor-5-Tahun-2024-tentang-Pedoman-CAT.pdf', 'Peraturan BKN 5/2024'), ': tata tertib tes.'),
          h('li', {}, luar('https://cat.bkn.go.id/faq', 'Tanya jawab CAT BKN'), '.'))),
      h('p', { class: 'kecil redup' }, 'Huruf Atkinson Hyperlegible Next dari Braille Institute, lisensi ', h('a', { href: '/huruf/LISENSI-OFL.txt' }, 'SIL OFL 1.1'), '.')),
  };
}
