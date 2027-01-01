// Cara soal dibuat dan diperiksa, dengan angka dari mutu.js. Yang belum diperiksa disebut juga.
import { MUTU } from '../mutu.js';
import { SUBTES, URUTAN_SUBTES } from '../skd.js';
import { h } from '../util.js';
import { bagian, butir, tautanLuar } from './bagian.js';

const ribu = (n) => n.toLocaleString('id-ID');
/** Dibulatkan ke bawah supaya 100% hanya muncul bila memang semuanya. */
export const persen = (n, dari) => `${(Math.floor((n / dari) * 1000) / 10).toLocaleString('id-ID')}%`;

/** Kalimat ringkas yang juga dipakai di halaman info. */
export function ringkasMutu() {
  const { jumlah, dicekMesin, ditinjauManusia } = MUTU.semua;
  return `${persen(dicekMesin + ditinjauManusia, jumlah)} soal sudah diperiksa silang oleh dua model AI. ${ditinjauManusia ? `${persen(ditinjauManusia, jumlah)} soal` : 'Belum ada soal yang'} sudah ditinjau manusia.`;
}

export function tampilMetodologi() {
  const { semua, subtes, sampel } = MUTU;
  const baris = (nama, x) => h('tr', {}, h('th', { scope: 'row' }, nama), [x.jumlah, x.dicekMesin + x.ditinjauManusia, x.ditinjauManusia, x.draf].map((n) => h('td', { class: 'angka' }, ribu(n))));
  return {
    judul: 'Cara soal dibuat dan diperiksa',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Cara soal dibuat dan diperiksa'),
      h('p', { class: 'pengantar' }, ringkasMutu()),
      bagian('Status soal sekarang',
        h('div', { class: 'gulir' }, h('table', {},
          h('thead', {}, h('tr', {}, h('th', {}, 'Bagian'), ['Soal', 'AI', 'Manusia', 'Sisa'].map((x) => h('th', { class: 'angka' }, x)))),
          h('tbody', {}, URUTAN_SUBTES.map((s) => baris(s, subtes[s])), baris('Jumlah', semua)))),
        h('p', { class: 'kecil redup' }, '"AI" dan "Manusia" adalah jumlah soal yang sudah mereka periksa. Begitu teks, pilihan, atau kunci sebuah soal diubah, soal itu kembali masuk "Sisa" sampai diperiksa lagi.')),
      bagian('Cara soal dibuat',
        butir(
          'Jumlah soal, waktu, cara menilai, dan materinya mengikuti KepmenPANRB 674/2026.',
          'Bentuk dan panjang soalnya meniru cerita peserta tes tahun-tahun sebelumnya. Bukan salinan dan bukan bocoran.',
          'Soal ditulis dengan bantuan AI, lalu diperiksa seperti di bawah ini.')),
      bagian('Cara soal diperiksa',
        h('ol', {},
          h('li', {}, 'Komputer memeriksa bentuknya: lima pilihan yang berbeda, letak kunci yang merata, hitungan di pembahasan, rujukan, dan soal kembar.'),
          h('li', {}, 'Dua model AI dari perusahaan berbeda menjawab soal tanpa melihat kuncinya.'),
          h('li', {}, `Bila jawabannya berbeda dari kunci, soalnya ditinjau satu per satu dengan rujukan, lalu dibetulkan atau dijelaskan. ${ribu(semua.sepakat)} soal langsung dijawab sama oleh keduanya.`),
          h('li', {}, 'Soal yang dibetulkan diuji lagi dari awal.'))),
      bagian('Seberapa benar kuncinya?',
        sampel.jumlah
          ? `Dari ${ribu(sampel.jumlah)} soal TWK dan TIU yang diambil acak lalu dicocokkan dengan naskah resmi atau dihitung ulang, ${ribu(sampel.benar)} kuncinya benar. Artinya, dengan keyakinan 95%, paling sedikit ${sampel.bawah.toLocaleString('id-ID')}% kunci TWK dan TIU diperkirakan benar.`
          : 'Sampel acak soal TWK dan TIU sedang dicocokkan dengan naskah resmi. Hasilnya akan ditulis di sini.',
        'Pemeriksaan itu juga dilakukan dengan AI, jadi bukan pengganti guru atau ahli. Karena itu laporan dari Anda tetap penting.'),
      bagian('Khusus TKP',
        'BKN tidak pernah menerbitkan kunci TKP. Urutan poin 1 sampai 5 di Lolosin adalah pertimbangan penyusun dari kisi-kisi dan aturan ASN. Dua pilihan terbaik kadang memang berdekatan, jadi bacalah alasannya, bukan hanya angkanya.'),
      bagian('Sumber acuan',
        h('ul', {},
          h('li', {}, tautanLuar('https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf', 'KepmenPANRB 674/2026'), ' untuk kisi-kisi dan penilaian.'),
          h('li', {}, 'UUD 1945, undang-undang, dan peraturan pemerintah dari ', tautanLuar('https://peraturan.go.id', 'peraturan.go.id'), ' dan ', tautanLuar('https://peraturan.bpk.go.id', 'peraturan.bpk.go.id'), '.'),
          h('li', {}, tautanLuar('https://kbbi.kemendikdasmen.go.id', 'KBBI'), ' dan Ejaan yang Disempurnakan (EYD) edisi V untuk Bahasa Indonesia.')),
        `Soal ${SUBTES.TWK.awam} yang menyebut pasal, peristiwa, atau tokoh mencantumkan rujukannya di bawah pembahasan.`),
      bagian('Koreksi',
        h('p', {}, 'Setiap soal yang dibetulkan dicatat di ', h('a', { href: '#/perubahan' }, 'Perubahan dan koreksi soal'), '. Menemukan yang keliru? Tekan "Laporkan soal ini" di bawah pembahasannya.'))),
  };
}
