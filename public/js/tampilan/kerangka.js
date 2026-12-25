// Kepala, menu, dan kaki halaman. Disembunyikan selama ujian supaya layarnya bersih seperti CAT.
import { h } from '../util.js';
import { ikon } from '../ikon.js';

/** @type {[rute: string, label: string, gambar: 'beranda'|'latihan'|'nilai'|'pengaturan'][]} */
const MENU = [['', 'Beranda', 'beranda'], ['latihan', 'Latihan', 'latihan'], ['riwayat', 'Nilai', 'nilai'], ['pengaturan', 'Pengaturan', 'pengaturan']];
const INDUK = { hasil: 'riwayat', pembahasan: 'riwayat', mulai: '', materi: 'latihan' };

export function gambarKerangka(kepala, kaki, bagian, polos) {
  document.body.classList.toggle('ada-menu', !polos);
  if (polos) {
    kepala.replaceChildren();
    kaki.replaceChildren();
    return;
  }
  const aktif = INDUK[bagian] ?? bagian;
  kepala.replaceChildren(h('header', { class: 'kepala' },
    h('a', { class: 'merek', href: '#/' }, h('img', { src: '/ikon/ikon.svg', alt: '', width: '32', height: '32' }), 'Lolosin'),
    h('nav', { class: 'menu', 'aria-label': 'Menu utama' }, MENU.map(([rute, label, gambar]) =>
      h('a', { href: `#/${rute}`, 'aria-current': rute === aktif ? 'page' : null }, ikon(gambar), label)))));
  kaki.replaceChildren(h('footer', { class: 'kaki' },
    h('p', {}, 'Lolosin adalah simulasi latihan, bukan aplikasi resmi BKN. Soal disusun sendiri dari kisi-kisi dan pola tes tahun-tahun sebelumnya, bukan bocoran.'),
    h('p', {}, h('a', { href: '#/info' }, 'Tentang tes SKD: aturan, jadwal, dan sumber'))));
}
