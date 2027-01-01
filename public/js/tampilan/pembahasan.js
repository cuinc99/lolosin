import { simpanan } from '../konteks.js';
import { muatSoal } from '../bank.js';
import { judulTes } from '../alur.js';
import { hasilSoal, perluUlang, poinSoal } from '../penilaian.js';
import { SUBTOPIK, URUTAN_SUBTES } from '../skd.js';
import { h } from '../util.js';
import { pokokSoal, opsiSoal, laporSoal, teksSalinan } from './soal.js';
import { uraianSoal } from './uraian.js';
import { kembaliKe, salin, tidakDitemukan } from './bagian.js';
import { munculkan } from '../gerak.js';

const LANGKAH = 10;

export async function tampilPembahasan(id, saring = 'salah') {
  const r = simpanan.data.riwayat.find((x) => x.id === id);
  if (!r) return tidakDitemukan('Pembahasan');
  const peta = await muatSoal(r.soal);
  const semua = r.soal.map((sid, i) => ({ q: peta.get(sid), i, j: r.jawaban[i] }));
  let hanyaSalah = saring !== 'semua';
  let subtes = 'semua';

  const cocok = (salah, s) => semua.filter((x) => (!salah || perluUlang(x.q, x.j)) && (s === 'semua' || x.q.subtes === s));
  const kartu = ({ q, i, j }) => {
    const status = hasilSoal(q, j);
    const label = { benar: q.subtes === 'TKP' ? 'Paling tepat, 5 poin' : 'Benar', salah: 'Salah', kosong: 'Tidak dijawab', sebagian: `${poinSoal(q, j)} dari 5 poin` }[status];
    return h('article', { class: 'kertas soal-kartu' },
      h('div', { class: 'soal-kepala' },
        h('h2', { tabindex: '-1' }, `Soal ${i + 1}`),
        h('span', { class: `tanda ${status === 'benar' ? 'tanda-ya' : perluUlang(q, j) ? 'tanda-tidak' : ''}` }, label),
        h('span', { class: 'redup kecil' }, `${q.subtes}, ${SUBTOPIK[q.subtopik].nama}`)),
      pokokSoal(q),
      opsiSoal(q, { terpilih: j, buka: true, nama: `bahas-${i}` }),
      uraianSoal(q, j),
      h('p', { class: 'soal-kaki' },
        h('a', { href: `#/materi/${q.subtopik}` }, 'Pelajari topik ini'),
        h('button', { type: 'button', class: 'tombol-teks', onclick: () => salin(teksSalinan(q), 'Soal dan kuncinya tersalin.') }, 'Salin soal'),
        laporSoal(q)));
  };

  const wadah = h('div', { class: 'soal-daftar' });
  /** Tombol saringan dibuat sekali lalu diperbarui, supaya fokus papan ketik dan pergantian warnanya tidak terputus. */
  const segarkan = [];
  const kelompok = (label, isi) => h('div', { class: 'ruas', role: 'group', 'aria-label': label }, isi.map(([teks, aktif, ubah]) => {
    const t = h('button', { type: 'button', onclick: () => { ubah(); gambar(); munculkan([...wadah.children]); } });
    segarkan.push(() => {
      t.textContent = teks();
      t.setAttribute('aria-pressed', String(aktif()));
    });
    return t;
  }));
  const saringan = h('div', { class: 'saringan' },
    kelompok('Soal yang ditampilkan', [
      [() => `Kurang tepat (${cocok(true, subtes).length})`, () => hanyaSalah, () => { hanyaSalah = true; }],
      [() => `Semua (${cocok(false, subtes).length})`, () => !hanyaSalah, () => { hanyaSalah = false; }]]),
    kelompok('Bagian tes', [['Semua bagian', 'semua'], ...URUTAN_SUBTES.map((s) => [s, s])].map(([teks, s]) =>
      [() => teks, () => s === subtes, () => { subtes = s; }])));

  /** Sepuluh soal berikutnya disambung di bawah; uraian yang sudah dibuka di atasnya tidak tertutup lagi. */
  const sambung = (daftar, mulai) => {
    const baru = daftar.slice(mulai, mulai + LANGKAH).map(kartu);
    const sisa = daftar.length - mulai - baru.length;
    wadah.append(...baru);
    if (sisa > 0) {
      const lagi = h('button', { type: 'button', class: 'tombol tombol-besar', onclick: () => {
        lagi.remove();
        const tambahan = sambung(daftar, mulai + LANGKAH);
        munculkan(tambahan);
        tambahan[0].querySelector('h2').focus({ preventScroll: true });
      } }, `Tampilkan ${Math.min(LANGKAH, sisa)} soal berikutnya`);
      wadah.append(lagi);
    }
    return baru;
  };
  const gambar = () => {
    segarkan.forEach((f) => f());
    wadah.replaceChildren();
    const daftar = cocok(hanyaSalah, subtes);
    if (daftar.length) sambung(daftar, 0);
    else wadah.append(h('p', { class: 'kosong' }, hanyaSalah ? 'Tidak ada soal yang kurang tepat di bagian ini.' : 'Tidak ada soal.'));
  };
  gambar();
  return {
    el: h('div', { class: 'halaman' }, kembaliKe(`hasil/${r.id}`, 'Kembali ke nilai'), h('h1', {}, `Pembahasan ${judulTes(r)}`), saringan, wadah),
    judul: 'Pembahasan',
    tahan: () => true,
  };
}
