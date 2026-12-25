import { simpanan } from '../konteks.js';
import { muatBank } from '../bank.js';
import { judulTes } from '../alur.js';
import { hasilSoal, perluUlang, poinSoal } from '../penilaian.js';
import { SUBTOPIK, URUTAN_SUBTES } from '../skd.js';
import { h, tulisDurasi } from '../util.js';
import { pokokSoal, opsiSoal, pembahasanSoal, teksSalinan } from './soal.js';
import { salin } from './bagian.js';
import { tidakDitemukan } from './hasil.js';

/** @type {Record<string, [label: string, cocok: (q: Soal, j: Jawaban, ragu: boolean) => boolean]>} */
const SARING = {
  semua: ['Semua', () => true],
  salah: ['Perlu diulang', (q, j) => perluUlang(q, j)],
  benar: ['Benar', (q, j) => hasilSoal(q, j) === 'benar'],
  ragu: ['Ragu-ragu', (q, j, r) => r],
  kosong: ['Kosong', (q, j) => j === null],
};
const LANGKAH = 15;

export async function tampilPembahasan(id, saring = 'semua', nomor) {
  const r = simpanan.data.riwayat.find((x) => x.id === id);
  if (!r) return tidakDitemukan('Pembahasan');
  const { peta } = await muatBank();
  const semua = r.soal.map((sid, i) => ({ q: peta.get(sid), i, j: r.jawaban[i], ragu: r.ragu.includes(i), detik: r.detik[i] })).filter((x) => x.q);
  let pilih = Object.hasOwn(SARING, saring) ? saring : 'semua';
  let subtes = 'semua';
  const tujuan = Number(nomor) - 1;
  let tampak = LANGKAH;

  const wadah = h('div');
  const barSaring = h('div', { class: 'saring', role: 'group', 'aria-label': 'Saring hasil' });
  const barSubtes = h('div', { class: 'saring', role: 'group', 'aria-label': 'Saring subtes' });
  const cocok = () => semua.filter((x) => SARING[pilih][1](x.q, x.j, x.ragu) && (subtes === 'semua' || x.q.subtes === subtes));

  const kartu = ({ q, i, j, ragu, detik }) => {
    const status = hasilSoal(q, j);
    const label = { benar: q.subtes === 'TKP' ? '5 poin' : 'Benar', salah: 'Salah', kosong: 'Kosong', sebagian: `${poinSoal(q, j)} poin` }[status];
    return h('article', { class: 'panel', id: `soal-${i + 1}` },
      h('div', { class: 'kepala-soal' },
        h('h2', { tabindex: '-1' }, `Soal ${i + 1}`),
        h('span', { class: `status ${status === 'benar' ? 'status-ya' : status === 'sebagian' && !perluUlang(q, j) ? 'status-netral' : 'status-tidak'}` }, label),
        ragu && h('span', { class: 'lencana' }, 'Ragu-ragu'),
        h('span', { class: 'redup kecil' }, `${q.subtes}, ${SUBTOPIK[q.subtopik].nama}. Tingkat ${q.tingkat}. ${tulisDurasi(detik)}.`)),
      pokokSoal(q),
      opsiSoal(q, { terpilih: j, buka: true, nama: `bahas-${i}` }),
      pembahasanSoal(q),
      h('div', { class: 'baris-tombol' },
        h('a', { class: 'tombol tombol-kecil', href: `#/latihan/fokus/${q.subtopik}` }, `Latih ${SUBTOPIK[q.subtopik].nama}`),
        h('button', { type: 'button', class: 'tombol tombol-kecil', onclick: () => salin(teksSalinan(q), `Soal ${q.id} tersalin.`) }, 'Salin soal dan kunci')));
  };

  const gambar = () => {
    barSaring.replaceChildren(...Object.entries(SARING).map(([k, [label, f]]) =>
      h('button', { type: 'button', 'aria-pressed': String(k === pilih), onclick: () => { pilih = k; tampak = LANGKAH; gambar(); } },
        `${label} (${semua.filter((x) => f(x.q, x.j, x.ragu) && (subtes === 'semua' || x.q.subtes === subtes)).length})`)));
    barSubtes.replaceChildren(...['semua', ...URUTAN_SUBTES].map((s) =>
      h('button', { type: 'button', 'aria-pressed': String(s === subtes), onclick: () => { subtes = s; tampak = LANGKAH; gambar(); } }, s === 'semua' ? 'Semua subtes' : s)));
    const d = cocok();
    wadah.replaceChildren(
      ...(d.length ? d.slice(0, tampak).map(kartu) : [h('p', {}, 'Tidak ada soal pada saringan ini.')]),
      ...(d.length > tampak ? [h('div', { class: 'baris-tombol' }, h('button', { type: 'button', class: 'tombol', onclick: () => { tampak += LANGKAH; gambar(); } }, `Tampilkan ${Math.min(LANGKAH, d.length - tampak)} soal berikutnya`))] : []));
  };
  if (Number.isInteger(tujuan) && tujuan >= 0 && tujuan < r.soal.length) tampak = Math.max(LANGKAH, tujuan + 5);
  gambar();

  const el = h('div', { class: 'halaman sempit' },
    h('p', {}, h('a', { href: `#/hasil/${r.id}` }, 'Kembali ke nilai')),
    h('h1', {}, `Pembahasan ${judulTes(r)}`), barSaring, barSubtes, wadah);
  return {
    el,
    judul: 'Pembahasan',
    sesudah: () => {
      const sasaran = Number.isInteger(tujuan) && el.querySelector(`#soal-${tujuan + 1}`);
      if (!sasaran) return false;
      sasaran.scrollIntoView();
      sasaran.querySelector('h2').focus({ preventScroll: true });
      return true;
    },
  };
}
