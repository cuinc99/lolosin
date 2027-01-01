// Jalankan dari akar proyek. Tiap baris bahan mengikuti urutan paket dan nomor subtopik.
// Format: [pola atau nilai|]inti|judul:jelas;hitung;hitung|...|!jebakan|@opsi:penjelasan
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

function susun(soal, bagian) {
  const topik = subtopikId(soal.id);
  const aturan = ['deret', 'perbandingan'].includes(topik) ? bagian.shift() : null;
  const inti = bagian.shift();
  const langkah = [];
  const uraian = { inti, langkah };
  for (const isi of bagian) {
    if (isi.startsWith('!')) {
      uraian.jebakan = isi.slice(1);
      continue;
    }
    const batas = isi.indexOf(':');
    assert.ok(batas > 0, soal.id);
    const judul = isi.slice(0, batas);
    const [jelas, ...hitung] = isi.slice(batas + 1).split(';');
    if (judul.startsWith('@')) {
      const indeks = soal.opsi.indexOf(judul.slice(1));
      assert.ok(indeks >= 0 && indeks !== soal.kunci, soal.id);
      uraian.keliru ??= {};
      uraian.keliru[indeks] = jelas;
    } else {
      langkah.push({ judul, jelas, hitung });
    }
  }
  if (topik === 'deret') uraian.pola = pola(soal, aturan, langkah.at(-1));
  if (topik === 'perbandingan') {
    const [p, q] = aturan.split(';');
    const nama = /\bx\b/.test(soal.teks) && !/\bP\b/.test(soal.teks) ? ['x', 'y'] : ['P', 'Q'];
    uraian.banding = { nama, p, q };
  }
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
