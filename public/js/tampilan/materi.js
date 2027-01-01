// Satu topik: ringkasan materi, satu contoh soal, lalu latihannya.
import { simpanan, gantiRute } from '../konteks.js';
import { muatSoal } from '../bank.js';
import { MATERI, idContoh } from '../materi.js';
import { penguasaan } from '../statistik.js';
import { SUBTES, SUBTOPIK } from '../skd.js';
import { h } from '../util.js';
import { munculkan } from '../gerak.js';
import { kembaliKe } from './bagian.js';
import { tandaTunggu } from './memuat.js';
import { laporSoal, opsiSoal, pokokSoal } from './soal.js';
import { uraianSoal } from './uraian.js';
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
      contohSoal(s),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: `#/latihan/fokus/${s}` }, 'Latihan 10 soal topik ini')),
  };
}

/** Satu soal beserta cara menjawabnya. Isinya baru diambil saat dibuka. @param {string} s subtopik */
function contohSoal(s) {
  const isi = h('div', { class: 'contoh' });
  let sudah = false;
  const buka = async () => {
    if (sudah) return;
    sudah = true;
    isi.replaceChildren(h('p', { class: 'memuat-status', role: 'status' }, tandaTunggu(), 'Menyiapkan contoh soal…'));
    const id = idContoh(s);
    let baru;
    try {
      const q = (await muatSoal([id])).get(id);
      baru = [pokokSoal(q), opsiSoal(q, { terpilih: null, buka: true, nama: 'contoh' }), uraianSoal(q, null), h('p', { class: 'soal-kaki' }, laporSoal(q))];
      const { tampil } = simpanan.data;
      if (!tampil[id]) { // latihan mendahulukan soal yang belum pernah dilihat
        tampil[id] = 1;
        simpanan.simpan();
      }
    } catch {
      sudah = false;
      baru = [h('p', { class: 'galat', role: 'alert' }, 'Contoh soal belum bisa dimuat. Periksa sambungan internet.'),
        h('button', { type: 'button', class: 'tombol', onclick: buka }, 'Coba lagi')];
    }
    isi.replaceChildren(...baru);
    munculkan(baru);
  };
  return h('details', { class: 'lipat', ontoggle: (e) => { if (e.currentTarget.open) buka(); } },
    h('summary', {}, 'Lihat contoh soal dan cara menjawabnya'), isi);
}
