import test from 'node:test';
import assert from 'node:assert/strict';
import { semua, soalPaket, opsiTerbaik, salahSatu } from './bantu.js';
import { nilai, poinSoal, hasilSoal, perluUlang, cekAmbang, selisihTarget } from '../public/js/penilaian.js';
import { FORMASI, menitUjian } from '../public/js/skd.js';

const twk = { subtes: 'TWK', kunci: 2 };
const tkp = { subtes: 'TKP', bobot: [3, 5, 1, 4, 2] };

test('TWK dan TIU: benar 5, salah 0, kosong 0', () => {
  assert.equal(poinSoal(twk, 2), 5);
  assert.equal(poinSoal(twk, 1), 0);
  assert.equal(poinSoal(twk, null), 0);
  assert.equal(poinSoal(twk, 7), 0);
  assert.equal(hasilSoal(twk, 2), 'benar');
  assert.equal(hasilSoal(twk, 0), 'salah');
  assert.equal(hasilSoal(twk, null), 'kosong');
});

test('TKP: poin mengikuti bobot, kosong 0', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => poinSoal(tkp, i)), [3, 5, 1, 4, 2]);
  assert.equal(poinSoal(tkp, null), 0);
  assert.equal(opsiTerbaik(tkp), 1);
  assert.equal(hasilSoal(tkp, 1), 'benar');
  assert.equal(hasilSoal(tkp, 3), 'sebagian');
});

test('yang perlu diulang: salah, kosong, dan TKP bernilai 3 ke bawah', () => {
  assert.equal(perluUlang(twk, 2), false);
  assert.equal(perluUlang(twk, 0), true);
  assert.equal(perluUlang(twk, null), true);
  assert.equal(perluUlang(tkp, 3), false);
  assert.equal(perluUlang(tkp, 0), true);
  assert.equal(perluUlang(tkp, null), true);
});

test('nilai tertinggi 550 dan nilai kosong 0 di semua paket', () => {
  for (const p of [1, 2, 3]) {
    const soal = soalPaket(semua, p);
    const penuh = nilai(soal, soal.map(opsiTerbaik));
    assert.deepEqual([penuh.subtes.TWK.nilai, penuh.subtes.TIU.nilai, penuh.subtes.TKP.nilai, penuh.total, penuh.maks, penuh.jumlah], [150, 175, 225, 550, 550, 110]);
    const kosong = nilai(soal, soal.map(() => null));
    assert.equal(kosong.total, 0);
    assert.equal(kosong.subtes.TKP.kosong, 45);
  }
});

test('jumlah subtopik sama dengan jumlah subtes, termasuk waktu', () => {
  const soal = soalPaket(semua, 2);
  const h = nilai(soal, soal.map((q, i) => (i % 3 ? opsiTerbaik(q) : i % 2 ? salahSatu(q) : null)), soal.map((_, i) => i));
  for (const k of ['jumlah', 'maks', 'nilai', 'benar', 'kosong', 'detik']) {
    const a = Object.values(h.subtes).reduce((x, t) => x + t[k], 0);
    const b = Object.values(h.subtopik).reduce((x, t) => x + t[k], 0);
    assert.equal(a, b, k);
  }
  assert.equal(h.total, Object.values(h.subtes).reduce((x, t) => x + t.nilai, 0));
});

test('jarak ke target pribadi hanya berlaku untuk tes 110 soal', () => {
  assert.equal(selisihTarget({ total: 400, jumlah: 110 }, 420), -20);
  assert.equal(selisihTarget({ total: 420, jumlah: 110 }, 420), 0);
  assert.equal(selisihTarget({ total: 400, jumlah: 110 }, null), null);
  assert.equal(selisihTarget({ total: 90, jumlah: 22 }, 420), null);
});

// ---- ambang batas ----
const hasil = (a, b, c) => ({
  subtes: { TWK: { nilai: a, maks: 150, jumlah: 30 }, TIU: { nilai: b, maks: 175, jumlah: 35 }, TKP: { nilai: c, maks: 225, jumlah: 45 } },
  total: a + b + c, maks: 550, jumlah: 110,
});
const lolos = (formasi, a, b, c) => cekAmbang(hasil(a, b, c), formasi).lolos;

test('umum: TWK 65, TIU 80, TKP 166, semuanya harus terpenuhi', () => {
  assert.equal(lolos('umum', 65, 80, 166), true);
  assert.equal(lolos('umum', 60, 80, 166), false);
  assert.equal(lolos('umum', 65, 75, 166), false);
  assert.equal(lolos('umum', 65, 80, 165), false);
  assert.equal(lolos('umum', 60, 175, 225), false, 'total tinggi tidak menutup TWK yang kurang');
});

for (const f of ['cumlaude', 'diaspora']) {
  test(`${f}: kumulatif 311 dan TIU 85`, () => {
    assert.equal(lolos(f, 60, 85, 166), true, 'TWK di bawah 65 boleh asal kumulatif cukup');
    assert.equal(lolos(f, 60, 85, 165), false);
    assert.equal(lolos(f, 150, 80, 225), false);
  });
}

for (const f of ['disabilitas', 'papua']) {
  test(`${f}: kumulatif 286 dan TIU 60`, () => {
    assert.equal(lolos(f, 60, 60, 166), true);
    assert.equal(lolos(f, 60, 60, 165), false);
    assert.equal(lolos(f, 150, 55, 225), false);
  });
}

test('olahragawan: tidak ada angka tetap', () => {
  const x = cekAmbang(hasil(100, 100, 200), 'olahragawan');
  assert.equal(x.lolos, null);
  assert.deepEqual(x.rincian, []);
});

test('semua jenis kebutuhan diuji, dan yang tidak dikenal memakai aturan umum', () => {
  assert.deepEqual(Object.keys(FORMASI).sort(), ['cumlaude', 'diaspora', 'disabilitas', 'olahragawan', 'papua', 'umum']);
  assert.equal(lolos('entah', 65, 80, 165), false);
  assert.equal(lolos('entah', 65, 80, 166), true);
});

test('tes kilat: ambang proporsional dan ditandai perkiraan', () => {
  const x = cekAmbang({
    subtes: { TWK: { nilai: 15, maks: 30, jumlah: 6 }, TIU: { nilai: 20, maks: 35, jumlah: 7 }, TKP: { nilai: 34, maks: 45, jumlah: 9 } },
    total: 69, maks: 110, jumlah: 22,
  }, 'umum');
  assert.equal(x.perkiraan, true);
  assert.deepEqual(x.rincian.map((r) => r.ambang), [13, 16, 34]);
  assert.equal(x.lolos, true);
  assert.equal(cekAmbang(hasil(65, 80, 166), 'umum').perkiraan, false);
});

test('waktu ujian 100 menit; 130 menit hanya untuk disabilitas sensorik netra', () => {
  assert.equal(menitUjian('umum', false), 100);
  assert.equal(menitUjian('umum', true), 100);
  assert.equal(menitUjian('disabilitas', false), 100);
  assert.equal(menitUjian('disabilitas', true), 130);
});
