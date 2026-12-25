import test from 'node:test';
import assert from 'node:assert/strict';
import { benih, bacaBerkas } from './bantu.js';
import { SEMUA_PAKET, kuota, muatSoal, soalLatihan, soalPaket, soalSingkat } from '../public/js/bank.js';
import { SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK, subtopikId, uraiId } from '../public/js/skd.js';

const perSubtes = (id) => URUTAN_SUBTES.map((s) => id.filter((x) => uraiId(x).subtes === s).length);
const urutan = (id) => URUTAN_SUBTOPIK.indexOf(subtopikId(id));
const urutBenar = (id) => id.every((x, i) => i === 0 || urutan(x) >= urutan(id[i - 1]));

test('paket tetap: 110 soal, urut TWK, TIU, TKP, dan tidak beririsan', () => {
  const paket = SEMUA_PAKET.map(soalPaket);
  for (const [i, id] of paket.entries()) {
    assert.deepEqual(perSubtes(id), [30, 35, 45]);
    assert.ok(urutBenar(id));
    assert.ok(id.every((x) => uraiId(x).paket === i + 1));
  }
  assert.equal(new Set(paket.flat()).size, 2200);
});

test('tes singkat: 22 soal dengan pembagian 6, 7, 9', () => {
  const muncul = new Set();
  for (let n = 1; n <= 60; n++) {
    const id = soalSingkat({ rng: benih(n) });
    assert.deepEqual(perSubtes(id), [6, 7, 9]);
    assert.equal(new Set(id).size, 22);
    assert.ok(urutBenar(id));
    for (const x of id) muncul.add(subtopikId(x));
  }
  assert.equal(muncul.size, URUTAN_SUBTOPIK.length, 'dalam banyak tes singkat semua subtopik mendapat giliran');
});

test('kuota skala penuh sama persis dengan jumlah per subtopik', () => {
  const k = kuota(1, benih(3));
  for (const s of URUTAN_SUBTOPIK) assert.equal(k[s], SUBTOPIK[s].jumlah, s);
});

test('yang dipilih: soal yang paling jarang muncul, dari paket bernomor besar', () => {
  assert.ok(soalSingkat({ rng: benih(9) }).every((x) => uraiId(x).paket === 20), 'paket awal disimpan untuk ujian simulasi');
  const tampil = Object.fromEntries(SEMUA_PAKET.filter((p) => p !== 3).flatMap(soalPaket).map((x) => [x, 1]));
  assert.ok(soalSingkat({ tampil, rng: benih(9) }).every((x) => uraiId(x).paket === 3));
});

test('latihan: hanya subtopik terpilih, dibagi rata', () => {
  const id = soalLatihan({ subtopik: ['deret'], jumlah: 4, rng: benih(5) });
  assert.equal(id.length, 4);
  assert.ok(id.every((x) => subtopikId(x) === 'deret'));
  assert.equal(soalLatihan({ subtopik: ['matriks'], jumlah: 99, rng: benih(5) }).length, 40, 'jumlah dibatasi isi bank');
  const campur = soalLatihan({ subtopik: ['bahasa', 'tik'], jumlah: 20, rng: benih(6) }).map(subtopikId);
  assert.deepEqual(['bahasa', 'tik'].map((s) => campur.filter((x) => x === s).length), [10, 10]);
});

test('berkas soal hanya diambil sekali, dan boleh dicoba lagi sesudah gagal', async () => {
  const diminta = [];
  let putus = true;
  // Modul bantu sudah memuat semua berkas, jadi salinan modul yang baru dipakai di sini.
  const baru = await import(`../public/js/bank.js?salinan=${Date.now()}`);
  baru.aturPengambil(async (nama) => {
    diminta.push(nama);
    if (putus) throw new TypeError('putus');
    return bacaBerkas(nama);
  });
  await assert.rejects(baru.muatSoal(['P1-TWK-01']), /putus/);
  putus = false;
  const [a, b] = await Promise.all([baru.muatSoal(['P1-TWK-01', 'P1-TWK-30']), baru.muatSoal(['P1-TWK-02'])]);
  assert.deepEqual([...a.keys(), ...b.keys()], ['P1-TWK-01', 'P1-TWK-30', 'P1-TWK-02']);
  assert.deepEqual(diminta, ['p01-twk.json', 'p01-twk.json']);
  assert.equal(a.get('P1-TWK-30').subtopik, 'bahasa');
  assert.equal((await muatSoal(['P20-TKP-45'])).get('P20-TKP-45').paket, 20);
});
