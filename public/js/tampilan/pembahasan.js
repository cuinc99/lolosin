import { simpanan } from '../konteks.js';
import { muatSoal } from '../bank.js';
import { judulTes } from '../alur.js';
import { hasilSoal, perluUlang, poinSoal } from '../penilaian.js';
import { SUBTOPIK, URUTAN_SUBTES } from '../skd.js';
import { h } from '../util.js';
import { pokokSoal, opsiSoal, pembahasanSoal, teksSalinan } from './soal.js';
import { kembaliKe, salin, tidakDitemukan } from './bagian.js';

const LANGKAH = 10;

export async function tampilPembahasan(id, saring = 'salah') {
  const r = simpanan.data.riwayat.find((x) => x.id === id);
  if (!r) return tidakDitemukan('Pembahasan');
  const peta = await muatSoal(r.soal);
  const semua = r.soal.map((sid, i) => ({ q: peta.get(sid), i, j: r.jawaban[i] }));
  let hanyaSalah = saring !== 'semua';
  let subtes = 'semua';
  let tampak = LANGKAH;

  const cocok = (salah, s) => semua.filter((x) => (!salah || perluUlang(x.q, x.j)) && (s === 'semua' || x.q.subtes === s));
  const kartu = ({ q, i, j }) => {
    const status = hasilSoal(q, j);
    const label = { benar: q.subtes === 'TKP' ? 'Paling tepat, 5 poin' : 'Benar', salah: 'Salah', kosong: 'Tidak dijawab', sebagian: `${poinSoal(q, j)} dari 5 poin` }[status];
    return h('article', { class: 'kertas soal-kartu' },
      h('div', { class: 'soal-kepala' },
        h('h2', {}, `Soal ${i + 1}`),
        h('span', { class: `tanda ${status === 'benar' ? 'tanda-ya' : perluUlang(q, j) ? 'tanda-tidak' : ''}` }, label),
        h('span', { class: 'redup kecil' }, `${q.subtes}, ${SUBTOPIK[q.subtopik].nama}`)),
      pokokSoal(q),
      opsiSoal(q, { terpilih: j, buka: true, nama: `bahas-${i}` }),
      pembahasanSoal(q),
      h('p', { class: 'soal-kaki' },
        h('a', { href: `#/materi/${q.subtopik}` }, 'Pelajari topik ini'),
        h('button', { type: 'button', class: 'tombol-teks', onclick: () => salin(teksSalinan(q), 'Soal dan kuncinya tersalin.') }, 'Salin soal')));
  };

  const wadah = h('div', { class: 'soal-daftar' });
  const saringan = h('div', { class: 'saringan' });
  const kelompok = (label, isi) => h('div', { class: 'ruas', role: 'group', 'aria-label': label }, isi.map(([teks, aktif, ubah]) =>
    h('button', { type: 'button', 'aria-pressed': String(aktif), onclick: () => { ubah(); tampak = LANGKAH; gambar(); } }, teks)));
  const gambar = () => {
    saringan.replaceChildren(
      kelompok('Soal yang ditampilkan', [
        [`Kurang tepat (${cocok(true, subtes).length})`, hanyaSalah, () => { hanyaSalah = true; }],
        [`Semua (${cocok(false, subtes).length})`, !hanyaSalah, () => { hanyaSalah = false; }]]),
      kelompok('Bagian tes', [['Semua bagian', 'semua'], ...URUTAN_SUBTES.map((s) => [s, s])].map(([teks, s]) => [teks, s === subtes, () => { subtes = s; }])));
    const d = cocok(hanyaSalah, subtes);
    wadah.replaceChildren(
      ...(d.length ? d.slice(0, tampak).map(kartu) : [h('p', { class: 'kosong' }, hanyaSalah ? 'Tidak ada soal yang kurang tepat di bagian ini.' : 'Tidak ada soal.')]),
      ...(d.length > tampak ? [h('button', { type: 'button', class: 'tombol tombol-besar', onclick: () => { tampak += LANGKAH; gambar(); } }, `Tampilkan ${Math.min(LANGKAH, d.length - tampak)} soal berikutnya`)] : []));
  };
  gambar();
  return {
    el: h('div', { class: 'halaman' }, kembaliKe(`hasil/${r.id}`, 'Kembali ke nilai'), h('h1', {}, `Pembahasan ${judulTes(r)}`), saringan, wadah),
    judul: 'Pembahasan',
    tahan: () => true,
  };
}
