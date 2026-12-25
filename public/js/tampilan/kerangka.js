// Kepala dan kaki halaman. Disembunyikan selama ujian supaya layarnya bersih seperti CAT.
import { h } from '../util.js';

const MENU = [['', 'Beranda'], ['latihan', 'Latihan'], ['catatan', 'Catatan'], ['riwayat', 'Riwayat'], ['materi', 'Materi']];
const INDUK = { hasil: 'riwayat', pembahasan: 'riwayat', mulai: '' };

export function gambarKerangka(kepala, kaki, bagian, polos) {
  document.body.classList.toggle('ada-navigasi', !polos);
  if (polos) {
    kepala.replaceChildren();
    kaki.replaceChildren();
    return;
  }
  const aktif = INDUK[bagian] ?? bagian;
  const tautan = (rute, label, kelas) => h('a', { href: `#/${rute}`, class: kelas, 'aria-current': rute === aktif ? 'page' : null }, label);
  kepala.replaceChildren(h('header', { class: 'kepala' },
    h('div', { class: 'kepala-isi' },
      h('a', { class: 'merek', href: '#/' }, h('img', { src: '/ikon/ikon.svg', alt: '', width: '30', height: '30' }), 'Lolosin'),
      h('nav', { class: 'navigasi', 'aria-label': 'Menu utama' }, MENU.map(([r, l]) => tautan(r, l))),
      tautan('pengaturan', 'Pengaturan', 'kepala-atur'))));
  kaki.replaceChildren(h('footer', { class: 'kaki' },
    h('div', {},
      h('p', {}, 'Lolosin adalah simulasi latihan, bukan aplikasi resmi BKN. Semua soal dibuat sendiri dan bukan bocoran soal ujian.'),
      h('p', {}, h('a', { href: '#/info' }, 'Aturan, jadwal, dan sumber'), ' · ', h('a', { href: '#/pengaturan' }, 'Cadangkan data Anda')))));
}
