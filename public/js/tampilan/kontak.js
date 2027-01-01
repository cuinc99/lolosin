import { PEMILIK } from '../pemilik.js';
import { h } from '../util.js';
import { bagian, butir, tautanLuar } from './bagian.js';

export function tampilKontak() {
  const { email, pesan } = PEMILIK;
  return {
    judul: 'Kontak',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Kontak'),
      h('p', { class: 'pengantar' }, 'Ada soal yang keliru, tombol yang macet, atau saran?'),
      bagian('Soal yang keliru',
        'Buka pembahasan soalnya, lalu tekan "Laporkan soal ini" di bawahnya. Cara ini paling cepat karena nomor soalnya ikut tercatat. Nama dan jawaban Anda tidak ikut terkirim.'),
      bagian('Hal lain',
        email || pesan
          ? [h('p', {}, 'Tulis ke alamat ini. Sebutkan HP atau komputer yang Anda pakai bila ada yang tidak berjalan.'),
            h('div', { class: 'tumpuk' },
              pesan && h('p', {}, tautanLuar(pesan, 'Kirim pesan')),
              email && h('p', {}, h('a', { href: `mailto:${email}` }, email)))]
          : h('p', {}, 'Alamat surat untuk Lolosin belum dibuka. Untuk sekarang, laporan soal adalah satu-satunya jalur resmi.')),
      bagian('Hati-hati penipuan',
        butir(
          'Lolosin tidak pernah menghubungi Anda lebih dulu, dan tidak meminta KTP, kata sandi, atau kode OTP.',
          'Lolosin tidak menjual kelulusan, bocoran, atau jalur khusus.',
          'Urusan pendaftaran hanya dilayani panitia resmi instansi dan BKN.'))),
  };
}
