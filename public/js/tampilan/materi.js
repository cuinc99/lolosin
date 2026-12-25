import { simpanan } from '../konteks.js';
import { MATERI } from '../materi.js';
import { penguasaan } from '../statistik.js';
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK, subtopikDari } from '../skd.js';
import { h } from '../util.js';

export function tampilMateri(s) {
  const p = penguasaan(simpanan.data);
  if (!Object.hasOwn(MATERI, s || '')) {
    return {
      judul: 'Materi',
      el: h('div', { class: 'halaman sempit' }, h('h1', {}, 'Materi ringkas'),
        h('p', {}, 'Inti tiap subtopik menurut kisi-kisi KepmenPANRB 674/2026. Baca sebelum latihan, lalu uji dengan soal.'),
        URUTAN_SUBTES.map((t) => h('section', { class: 'bagian' }, h('h2', {}, `${t} · ${SUBTES[t].nama}`),
          h('ul', { class: 'daftar-materi' }, subtopikDari(t).map((x) => h('li', {}, h('a', { href: `#/materi/${x}` },
            h('b', {}, SUBTOPIK[x].nama), h('span', { class: 'redup' }, p[x] ? `${p[x].persen}%` : 'belum dilatih')))))))),
    };
  }
  const m = MATERI[s];
  const i = URUTAN_SUBTOPIK.indexOf(s);
  const tetangga = (k, awalan) => URUTAN_SUBTOPIK[k] && h('a', { class: 'tombol', href: `#/materi/${URUTAN_SUBTOPIK[k]}` }, `${awalan}: ${SUBTOPIK[URUTAN_SUBTOPIK[k]].nama}`);
  return {
    judul: SUBTOPIK[s].nama,
    el: h('div', { class: 'halaman sempit' },
      h('p', {}, h('a', { href: '#/materi' }, 'Semua materi')),
      h('h1', {}, SUBTOPIK[s].nama),
      h('p', { class: 'redup' }, `${SUBTOPIK[s].subtes}${SUBTOPIK[s].kelompok ? `, ${SUBTOPIK[s].kelompok}` : ''}. ${SUBTOPIK[s].jumlah} soal per paket di Lolosin.${p[s] ? ` Penguasaan Anda ${p[s].persen}%.` : ''}`),
      h('p', {}, m.inti),
      h('ul', {}, m.poin.map((x) => h('li', {}, x))),
      h('div', { class: 'berita' }, h('p', {}, h('b', {}, 'Kiat. '), m.kiat)),
      h('div', { class: 'baris-tombol' }, h('a', { class: 'tombol tombol-utama', href: `#/latihan/fokus/${s}` }, 'Latihan 10 soal')),
      h('div', { class: 'baris-tombol' }, tetangga(i - 1, 'Sebelumnya'), tetangga(i + 1, 'Berikutnya'))),
  };
}
