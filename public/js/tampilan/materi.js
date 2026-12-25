// Satu topik: ringkasan materi, lalu latihannya.
import { simpanan, gantiRute } from '../konteks.js';
import { MATERI } from '../materi.js';
import { penguasaan } from '../statistik.js';
import { SUBTES, SUBTOPIK } from '../skd.js';
import { h } from '../util.js';
import { kembaliKe } from './bagian.js';
import { CUKUP_DATA, tandaTopik } from './latihan.js';

export function tampilMateri(s) {
  if (!Object.hasOwn(MATERI, s || '')) {
    gantiRute('latihan');
    return { el: h('p', { class: 'memuat' }, 'Membuka daftar materi…') };
  }
  const m = MATERI[s];
  const { subtes, nama } = SUBTOPIK[s];
  const p = penguasaan(simpanan.data)[s];
  return {
    judul: nama,
    el: h('div', { class: 'halaman' },
      kembaliKe(`latihan/${subtes}`, `${SUBTES[subtes].awam} (${subtes})`),
      h('h1', {}, nama),
      h('p', {}, tandaTopik(s, p), p && p.jumlah >= CUKUP_DATA && h('span', { class: 'redup' }, ` Rata-rata Anda ${p.persen}% dari ${p.jumlah} soal terakhir.`)),
      h('p', { class: 'pengantar' }, m.inti),
      h('section', { class: 'kertas' }, h('h2', {}, 'Yang perlu diingat'),
        h('ul', {}, m.poin.map((x) => h('li', {}, x))),
        h('p', { class: 'kiat' }, h('b', {}, 'Kiat: '), m.kiat)),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: `#/latihan/fokus/${s}` }, 'Latihan 10 soal topik ini')),
  };
}
