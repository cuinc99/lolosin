import test from 'node:test';
import assert from 'node:assert/strict';
import { semua, soalPaket, soalAcak, benih } from './bantu.js';
import { kuota, soalLatihan } from '../public/js/bank.js';
import { SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK } from '../public/js/skd.js';

const perSubtes = (soal) => URUTAN_SUBTES.map((s) => soal.filter((q) => q.subtes === s).length);
const urutBenar = (soal) => soal.every((q, i) => i === 0 || URUTAN_SUBTOPIK.indexOf(q.subtopik) >= URUTAN_SUBTOPIK.indexOf(soal[i - 1].subtopik));

test('paket tetap: 110 soal, urut TWK, TIU, TKP, dan tidak beririsan', () => {
  const paket = [1, 2, 3].map((p) => soalPaket(semua, p));
  for (const [i, soal] of paket.entries()) {
    assert.deepEqual(perSubtes(soal), [30, 35, 45]);
    assert.ok(urutBenar(soal));
    assert.ok(soal.every((q) => q.paket === i + 1));
  }
  assert.equal(new Set(paket.flat().map((q) => q.id)).size, 330);
});

test('paket acak: komposisi sama dengan kisi-kisi dan tanpa soal ganda', () => {
  for (let n = 1; n <= 20; n++) {
    const soal = soalAcak(semua, { rng: benih(n) });
    assert.deepEqual(perSubtes(soal), [30, 35, 45]);
    assert.equal(new Set(soal.map((q) => q.id)).size, 110);
    assert.ok(urutBenar(soal));
    for (const s of URUTAN_SUBTOPIK) assert.equal(soal.filter((q) => q.subtopik === s).length, SUBTOPIK[s].jumlah, s);
  }
});

test('tes kilat: 22 soal dengan pembagian 6, 7, 9', () => {
  const muncul = new Set();
  for (let n = 1; n <= 60; n++) {
    const soal = soalAcak(semua, { skala: 0.2, rng: benih(n) });
    assert.deepEqual(perSubtes(soal), [6, 7, 9]);
    assert.equal(new Set(soal.map((q) => q.id)).size, 22);
    for (const q of soal) muncul.add(q.subtopik);
  }
  assert.equal(muncul.size, URUTAN_SUBTOPIK.length, 'dalam banyak tes kilat semua subtopik mendapat giliran');
});

test('kuota skala penuh sama persis dengan jumlah per subtopik', () => {
  const k = kuota(1, benih(3));
  for (const s of URUTAN_SUBTOPIK) assert.equal(k[s], SUBTOPIK[s].jumlah, s);
});

test('paket acak mendahulukan soal yang paling jarang muncul', () => {
  const tampil = Object.fromEntries(semua.filter((q) => q.paket !== 3).map((q) => [q.id, 1]));
  assert.ok(soalAcak(semua, { tampil, rng: benih(9) }).every((q) => q.paket === 3));
});

test('latihan: hanya subtopik terpilih, dan paket yang belum dikerjakan disimpan untuk simulasi', () => {
  const soal = soalLatihan(semua, { subtopik: ['deret'], jumlah: 4, paketSelesai: [2], rng: benih(5) });
  assert.equal(soal.length, 4);
  assert.ok(soal.every((q) => q.subtopik === 'deret' && q.paket === 2));
  assert.equal(soalLatihan(semua, { subtopik: ['matriks'], jumlah: 10, rng: benih(5) }).length, 6, 'jumlah dibatasi isi bank');
  const campur = soalLatihan(semua, { subtopik: ['bahasa', 'tik'], jumlah: 20, rng: benih(6) });
  assert.equal(campur.length, 20);
  assert.deepEqual([...new Set(campur.map((q) => q.subtopik))].sort(), ['bahasa', 'tik']);
});
