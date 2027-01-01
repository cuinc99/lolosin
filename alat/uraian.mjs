// Jalankan dari akar proyek. Tiap baris bahan mengikuti urutan paket dan nomor subtopik.
// Format: [pola atau nilai|]inti|judul:jelas;hitung;hitung|...|!jebakan|@opsi:alasan
// Keempat pilihan yang salah wajib punya alasan. Alasan jawaban benar disusun dari hitungannya.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { JUMLAH_PAKET, nomorSubtopik, subtopikId, susunId } from '../public/js/skd.js';
import { namaBerkas } from '../public/js/bank.js';

const bahan = new Map();
for (const topik of ['berhitung', 'deret', 'perbandingan', 'cerita']) {
  const baris = readFileSync(`alat/uraian/${topik}.txt`, 'utf8').trim().split('\n');
  const nomor = nomorSubtopik(topik);
  assert.equal(baris.length, nomor.length * JUMLAH_PAKET);
  baris.forEach((isi, i) => {
    const id = susunId(1 + Math.floor(i / nomor.length), 'TIU', nomor[i % nomor.length]);
    bahan.set(id, isi.split('|'));
  });
}

function pola(soal, aturan, akhir) {
  const angka = soal.teks.split('\n')[0].split(', ');
  const hasil = akhir.hitung.map((baris) => baris.split(' = ').at(-1));
  const kosong = (v) => v === '?' || v === '…';
  const jawaban = hasil.slice(-angka.filter(kosong).length);
  const baris = aturan.split(' / ');
  const semua = angka.map((nilai, j) => ({
    posisi: j + 1,
    nilai: kosong(nilai) ? jawaban.shift() : nilai,
    kosong: kosong(nilai),
  }));
  assert.ok(semua.every((k) => k.nilai), soal.id);
  return baris.map((jalur, i) => {
    const lompatan = jalur.split(' ');
    const kotak = semua.filter((k, j) => j % baris.length === i);
    assert.equal(kotak.length, lompatan.length + 1, soal.id);
    return { kotak, lompatan };
  });
}

/** @param {Soal} soal @param {any} uraian */
function alasanBenar(soal, { langkah, banding }) {
  if (banding?.p === '?') return 'Dua contoh di langkahnya sama-sama memenuhi soal, tetapi hubungannya berbeda.';
  if (banding) return `${banding.nama[0]} bernilai ${banding.p} dan ${banding.nama[1]} bernilai ${banding.q}, jadi hubungan ini cocok.`;
  return `Cocok dengan hitungan: ${langkah.at(-1).hitung.at(-1)}.`;
}

function susun(soal, bagian) {
  const topik = subtopikId(soal.id);
  const aturan = ['deret', 'perbandingan'].includes(topik) ? bagian.shift() : null;
  const inti = bagian.shift();
  const langkah = [];
  const uraian = { inti, langkah };
  const alasan = {};
  for (const isi of bagian) {
    if (isi.startsWith('!')) {
      uraian.jebakan = isi.slice(1);
      continue;
    }
    if (isi.startsWith('@')) {
      const indeks = soal.opsi.findIndex((o) => isi.startsWith(`@${o}:`));
      assert.ok(indeks >= 0 && indeks !== soal.kunci && !alasan[indeks], soal.id);
      alasan[indeks] = isi.slice(soal.opsi[indeks].length + 2);
      continue;
    }
    const batas = isi.indexOf(':');
    assert.ok(batas > 0, soal.id);
    const [jelas, ...hitung] = isi.slice(batas + 1).split(';');
    langkah.push({ judul: isi.slice(0, batas), jelas, hitung });
  }
  assert.equal(Object.keys(alasan).length, 4, `${soal.id}: alasan keempat pilihan salah`);
  if (topik === 'deret') uraian.pola = pola(soal, aturan, langkah.at(-1));
  if (topik === 'perbandingan') {
    const [p, q] = aturan.split(';');
    const nama = /\bx\b/.test(soal.teks) && !/\bP\b/.test(soal.teks) ? ['x', 'y'] : ['P', 'Q'];
    uraian.banding = { nama, p, q };
  }
  alasan[soal.kunci] = alasanBenar(soal, uraian);
  uraian.alasan = Object.fromEntries(soal.opsi.map((_, i) => [i, alasan[i]]));
  return uraian;
}

const keluaran = new Map();
for (let paket = 1; paket <= JUMLAH_PAKET; paket++) {
  const berkas = `public/soal/${namaBerkas(paket, 'TIU')}`;
  const soal = JSON.parse(readFileSync(berkas, 'utf8'));
  for (const q of soal) {
    if (bahan.has(q.id)) {
      q.uraian = susun(q, bahan.get(q.id));
      bahan.delete(q.id);
    }
  }
  keluaran.set(berkas, `[\n${soal.map((q) => JSON.stringify(q)).join(',\n')}\n]\n`);
}
assert.equal(bahan.size, 0);
for (const [berkas, isi] of keluaran) writeFileSync(berkas, isi);
