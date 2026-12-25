import test from 'node:test';
import assert from 'node:assert/strict';
import { semua, peta, soalPaket, opsiTerbaik } from './bantu.js';
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK, JUMLAH_SOAL } from '../public/js/skd.js';
import { POLA_ID } from '../public/js/simpanan.js';
import { svgPokok, svgOpsi } from '../public/js/figural.js';
import { MATERI } from '../public/js/materi.js';

const PAKET = [1, 2, 3];

test('bank berisi 330 soal: 30 TWK, 35 TIU, dan 45 TKP di tiap paket', () => {
  assert.equal(semua.length, 330);
  for (const p of PAKET) {
    assert.equal(soalPaket(semua, p).length, JUMLAH_SOAL);
    for (const s of URUTAN_SUBTES) assert.equal(semua.filter((q) => q.paket === p && q.subtes === s).length, SUBTES[s].jumlah, `paket ${p} ${s}`);
  }
});

test('tiap subtopik kisi-kisi terwakili dengan jumlah tetap di semua paket', () => {
  for (const p of PAKET) for (const s of URUTAN_SUBTOPIK) {
    assert.equal(semua.filter((q) => q.paket === p && q.subtopik === s).length, SUBTOPIK[s].jumlah, `paket ${p} ${s}`);
  }
});

test('id unik dan cocok dengan paket, subtes, serta pola penyimpanan', () => {
  assert.equal(peta.size, semua.length);
  for (const q of semua) {
    assert.match(q.id, POLA_ID);
    assert.ok(q.id.startsWith(`P${q.paket}-${q.subtes}-`), q.id);
    assert.equal(SUBTOPIK[q.subtopik].subtes, q.subtes, q.id);
  }
});

test('struktur soal lengkap', () => {
  for (const q of semua) {
    assert.ok(typeof q.teks === 'string' && q.teks.trim().length > 10, `${q.id} teks`);
    assert.ok(['mudah', 'sedang', 'sulit'].includes(q.tingkat), `${q.id} tingkat`);
    assert.equal(q.opsi.length, 5, `${q.id} jumlah opsi`);
    assert.equal(new Set(q.opsi.map((o) => o.trim())).size, 5, `${q.id} opsi kembar`);
    assert.ok(q.pembahasan.trim().length >= 80, `${q.id} pembahasan`);
  }
});

test('TWK dan TIU punya satu kunci; TKP punya bobot 1 sampai 5 yang masing-masing dipakai sekali', () => {
  for (const q of semua) {
    if (q.subtes === 'TKP') {
      assert.deepEqual([...q.bobot].sort(), [1, 2, 3, 4, 5], q.id);
      assert.equal(q.kunci, undefined, q.id);
    } else {
      assert.ok(Number.isInteger(q.kunci) && q.kunci >= 0 && q.kunci <= 4, q.id);
      assert.equal(q.bobot, undefined, q.id);
    }
  }
});

test('letak kunci tersebar rata di A sampai E dan tidak beruntun lebih dari dua kali', () => {
  for (const p of PAKET) for (const s of URUTAN_SUBTES) {
    const kunci = semua.filter((q) => q.paket === p && q.subtes === s).sort((a, b) => a.id.localeCompare(b.id)).map(opsiTerbaik);
    const n = [0, 1, 2, 3, 4].map((i) => kunci.filter((k) => k === i).length);
    assert.deepEqual(n, Array(5).fill(SUBTES[s].jumlah / 5), `paket ${p} ${s}`);
    for (let i = 2; i < kunci.length; i++) assert.ok(!(kunci[i] === kunci[i - 1] && kunci[i] === kunci[i - 2]), `paket ${p} ${s} mulai urutan ke-${i - 1}`);
  }
});

test('tidak ada soal ganda', () => {
  const rapat = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const lihat = new Map();
  for (const q of semua) {
    // Beberapa soal bahasa dan figural memakai kalimat perintah yang sama, jadi opsinya ikut dibandingkan.
    const kunci = `${rapat(q.teks)}|${[...q.opsi].sort().join('|')}|${JSON.stringify(q.figural?.sel ?? '')}`;
    assert.ok(!lihat.has(kunci), `${q.id} sama dengan ${lihat.get(kunci)}`);
    lihat.set(kunci, q.id);
  }
  const panjang = semua.filter((q) => !q.figural && rapat(q.teks).length > 90).map((q) => rapat(q.teks));
  assert.equal(new Set(panjang).size, panjang.length, 'pokok soal panjang tidak boleh berulang');
});

test('pembahasan tidak merujuk huruf opsi, karena letak opsi bisa berubah saat bank disunting', () => {
  for (const q of semua) assert.doesNotMatch(q.pembahasan, /\b([Oo]psi|[Pp]ilihan|[Jj]awaban) [A-E]\b/, q.id);
});

test('soal figural: 6 per paket, gambarnya tergambar, dan kelima opsinya berbeda', () => {
  const figural = semua.filter((q) => q.figural);
  assert.equal(figural.length, 18);
  assert.deepEqual(new Set(figural.map((q) => q.subtopik)), new Set(['serial', 'analogi', 'matriks']));
  for (const q of figural) {
    assert.match(svgPokok(q.figural), /^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, q.id);
    assert.equal(q.figural.opsi.length, 5, q.id);
    const gambar = q.figural.opsi.map(svgOpsi);
    assert.equal(new Set(gambar).size, 5, `${q.id} gambar opsi kembar`);
    for (const g of [svgPokok(q.figural), ...gambar]) assert.doesNotMatch(g, /NaN|undefined|style=/, q.id);
  }
});

test('materi ringkas tersedia untuk semua subtopik', () => {
  assert.deepEqual(Object.keys(MATERI).sort(), [...URUTAN_SUBTOPIK].sort());
  for (const [s, m] of Object.entries(MATERI)) assert.ok(m.inti && m.kiat && m.poin.length >= 3, s);
});
