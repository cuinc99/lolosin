import { h } from '../util.js';
import { bagian, butir } from './bagian.js';

export function tampilKetentuan() {
  return {
    judul: 'Ketentuan pemakaian',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Ketentuan pemakaian'),
      h('p', { class: 'pengantar' }, 'Dengan memakai Lolosin, Anda setuju dengan hal-hal berikut.'),
      bagian('Ini latihan, bukan tes resmi',
        butir(
          'Lolosin bukan aplikasi resmi BKN atau instansi pemerintah mana pun.',
          'Soalnya bukan bocoran dan bukan salinan soal asli.',
          'Nilai di sini tidak menentukan dan tidak menjamin kelulusan. Jangan percaya siapa pun yang menjanjikan lulus.')),
      bagian('Soal bisa keliru',
        h('p', {}, 'Soal diperiksa sebisanya, tetapi bisa saja masih ada yang salah, dan peraturan bisa berubah. Untuk hal penting, periksa naskah resminya. ', h('a', { href: '#/metodologi' }, 'Baca cara soal diperiksa'), '.')),
      bagian('Yang boleh dan tidak boleh',
        butir(
          'Boleh dipakai gratis untuk belajar sendiri, di kelas, atau bersama kelompok belajar.',
          'Boleh membagikan tautan, kartu nilai, dan satu dua soal untuk didiskusikan.',
          'Jangan menjual atau menerbitkan ulang kumpulan soalnya tanpa izin.',
          'Jangan mengganggu layanan, misalnya dengan mengirim permintaan otomatis.')),
      bagian('Data Anda ada pada Anda',
        'Nilai hanya tersimpan di perangkat Anda. Buat cadangan sendiri, karena kami tidak bisa mengembalikan data yang hilang.'),
      bagian('Dukungan bersifat sukarela',
        'Donasi, bila nanti dibuka, tidak memberi nilai lebih, tidak membuka soal khusus, dan tidak mempengaruhi kelulusan.'),
      h('p', { class: 'kecil redup' }, 'Berlaku sejak 2 Januari 2027.')),
  };
}
