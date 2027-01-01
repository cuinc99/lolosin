import test from 'node:test';
import assert from 'node:assert/strict';
import { buatJejak } from '../public/js/gerak.js';

test('arah gerak mengikuti perjalanan: masuk lebih dalam maju, kembali mundur, antarmenu setara', () => {
  const arah = buatJejak();
  assert.equal(arah('#/', true), 'setara'); // pembukaan pertama
  assert.equal(arah('#/latihan', true), 'setara');
  assert.equal(arah('#/latihan/TIU', false), 'maju');
  assert.equal(arah('#/materi/deret', false), 'maju');
  assert.equal(arah('#/latihan/fokus/deret', false), 'maju');
  assert.equal(arah('#/latihan/fokus/deret', false), 'setara'); // sepuluh soal lagi di layar yang sama
  assert.equal(arah('#/materi/deret', false), 'mundur');
  assert.equal(arah('#/latihan', true), 'mundur');
  assert.equal(arah('#/riwayat', true), 'setara');
  assert.equal(arah('#/latihan/TIU', false), 'maju'); // jejak lama sudah dihapus oleh menu
});

test('dibuka langsung di layar dalam, lalu naik ke menu', () => {
  const arah = buatJejak();
  assert.equal(arah('#/hasil/x', false), 'setara');
  assert.equal(arah('#/pembahasan/x/salah', false), 'maju');
  assert.equal(arah('#/riwayat', true), 'setara');
});
