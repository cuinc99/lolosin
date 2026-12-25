import test from 'node:test';
import assert from 'node:assert/strict';
import { catatJawaban, siapDiulang, JARAK } from '../public/js/ulang.js';
import { tambahHari } from '../public/js/util.js';

const twk = { id: 'P1-TWK-01', subtes: 'TWK', kunci: 0 };
const tkp = { id: 'P1-TKP-01', subtes: 'TKP', bobot: [5, 4, 3, 2, 1] };
const H = '2026-12-24';

test('jawaban benar pada soal yang belum pernah salah tidak dicatat', () => {
  const u = {};
  assert.equal(catatJawaban(u, twk, 0, H), 'benar');
  assert.deepEqual(u, {});
});

test('salah atau kosong masuk daftar dan langsung bisa diulang hari itu juga', () => {
  const u = {};
  assert.equal(catatJawaban(u, twk, 2, H), 'salah');
  assert.deepEqual(u[twk.id], { kotak: 1, jatuh: H, salah: 1 });
  assert.deepEqual(siapDiulang(u, H), [twk.id]);
  assert.equal(catatJawaban(u, twk, null, '2026-12-25'), 'salah');
  assert.equal(u[twk.id].salah, 2);
});

test('tiga kali benar tepat waktu membuat soal keluar dari daftar', () => {
  const u = {};
  catatJawaban(u, twk, 1, H);
  let tanggal = H;
  for (let i = 0; i < JARAK.length; i++) {
    tanggal = tambahHari(tanggal, JARAK[i]);
    assert.equal(u[twk.id].jatuh, tanggal, `kotak ${i + 1}`);
    assert.equal(catatJawaban(u, twk, 0, tanggal), i === JARAK.length - 1 ? 'selesai' : 'naik');
  }
  assert.deepEqual(u, {});
});

test('benar sebelum waktunya tidak menaikkan kotak; salah lagi kembali ke awal', () => {
  const u = { [twk.id]: { kotak: 3, jatuh: '2026-12-30', salah: 1 } };
  assert.equal(catatJawaban(u, twk, 0, H), 'benar');
  assert.equal(u[twk.id].kotak, 3);
  catatJawaban(u, twk, 4, H);
  assert.deepEqual(u[twk.id], { kotak: 1, jatuh: H, salah: 2 });
});

test('kotak 4 dan 5 dari versi lama selesai dengan sekali benar', () => {
  const u = { [twk.id]: { kotak: 5, jatuh: H, salah: 1 } };
  assert.equal(catatJawaban(u, twk, 0, H), 'selesai');
  assert.deepEqual(u, {});
});

test('TKP: poin 3 dianggap perlu diulang, poin 4 dianggap benar', () => {
  const u = {};
  assert.equal(catatJawaban(u, tkp, 1, H), 'benar');
  assert.equal(catatJawaban(u, tkp, 2, H), 'salah');
  assert.equal(catatJawaban(u, tkp, 1, H), 'naik');
  assert.deepEqual(u[tkp.id], { kotak: 2, jatuh: '2026-12-27', salah: 1 });
});

test('daftar ulangan: hanya yang sudah waktunya, yang paling sering salah lebih dulu', () => {
  const u = {
    'P1-TWK-01': { kotak: 1, jatuh: H, salah: 1 },
    'P1-TWK-02': { kotak: 2, jatuh: '2026-12-20', salah: 3 },
    'P1-TWK-03': { kotak: 1, jatuh: '2026-12-25', salah: 9 },
    'P1-TWK-04': { kotak: 1, jatuh: '2026-12-22', salah: 1 },
  };
  assert.deepEqual(siapDiulang(u, H), ['P1-TWK-02', 'P1-TWK-04', 'P1-TWK-01']);
});
