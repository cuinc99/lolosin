// Kepala, menu, dan kaki halaman. Disembunyikan selama ujian supaya layarnya bersih seperti CAT.
import { h } from '../util.js';
import { ikon } from '../ikon.js';

/** @type {[rute: string, label: string, gambar: 'beranda'|'latihan'|'nilai'|'pengaturan'][]} */
const MENU = [['', 'Beranda', 'beranda'], ['latihan', 'Latihan', 'latihan'], ['riwayat', 'Nilai', 'nilai'], ['pengaturan', 'Pengaturan', 'pengaturan']];
const KAKI = [['tentang', 'Tentang Lolosin'], ['metodologi', 'Cara soal diperiksa'], ['perubahan', 'Koreksi soal'], ['privasi', 'Privasi'], ['ketentuan', 'Ketentuan'], ['kontak', 'Kontak'], ['dukung', 'Dukung']];
const INDUK = { hasil: 'riwayat', pembahasan: 'riwayat', mulai: '', materi: 'latihan' };

/** Benar untuk alamat yang ada di menu. */
export const menuUtama = (bagian) => MENU.some(([rute]) => rute === bagian);

/** Memindahkan tanda menu. Elemennya tidak dibuat ulang supaya pergantian warnanya bisa bergerak. */
export function tandaiMenu(kepala, bagian) {
  const aktif = INDUK[bagian] ?? bagian;
  for (const a of kepala.querySelectorAll('.menu a')) {
    if (a.getAttribute('href') === `#/${aktif}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}

export function gambarKerangka(kepala, kaki, bagian, polos) {
  document.body.classList.toggle('ada-menu', !polos);
  if (polos) {
    kepala.replaceChildren();
    kaki.replaceChildren();
    return;
  }
  if (!kepala.firstElementChild) {
    kepala.replaceChildren(h('header', { class: 'kepala' },
      h('a', { class: 'merek', href: '#/' }, h('img', { src: '/ikon/ikon.svg', alt: '', width: '32', height: '32' }), 'Lolosin'),
      h('nav', { class: 'menu', 'aria-label': 'Menu utama' }, MENU.map(([rute, label, gambar]) =>
        h('a', { href: `#/${rute}` }, ikon(gambar), label)))));
    kaki.replaceChildren(h('footer', { class: 'kaki' },
      h('p', {}, 'Lolosin adalah simulasi latihan, bukan aplikasi resmi BKN. Soal disusun sendiri dari kisi-kisi dan pola tes tahun-tahun sebelumnya, bukan bocoran.'),
      h('p', {}, h('a', { href: '#/info' }, 'Tentang tes SKD: aturan, jadwal, dan sumber')),
      h('nav', { class: 'kaki-tautan', 'aria-label': 'Tentang Lolosin' }, KAKI.map(([rute, label]) => h('a', { href: `#/${rute}` }, label)))));
  }
  tandaiMenu(kepala, bagian);
}
