import test from 'node:test';
import assert from 'node:assert/strict';
import { MULAI } from './bantu.js';
import { soalPaket } from '../public/js/bank.js';
import { buatSesi, sisaMs, hitungJawaban, sesudahSimpan, sesudahLewat, catatWaktu, tutupSesi, kosongPerSubtes } from '../public/js/ujian.js';
import { rapikanSesi } from '../public/js/simpanan.js';

const MENIT = 60000;
const sesi = (tambahan = {}) => buatSesi({ jenis: 'paket', paket: 1, soal: soalPaket(1), formasi: 'umum', sekarang: MULAI, ...tambahan });

test('lama ujian mengikuti jenis kebutuhan dan skala tes', () => {
  assert.equal(sesi().durasi, 100 * MENIT);
  assert.equal(sesi({ formasi: 'disabilitas', netra: true }).durasi, 130 * MENIT);
  assert.equal(sesi({ skala: 0.2 }).durasi, 20 * MENIT);
  assert.equal(sesi({ formasi: 'disabilitas', netra: true, skala: 0.2 }).durasi, 26 * MENIT);
});

test('sisa waktu mengikuti jam dinding, juga selama halaman tertutup', () => {
  const s = sesi();
  assert.equal(sisaMs(s, MULAI), 100 * MENIT);
  assert.equal(sisaMs(s, MULAI + 30 * MENIT), 70 * MENIT);
  assert.equal(sisaMs(s, MULAI + 500 * MENIT), 0);
  assert.equal(sisaMs(s, MULAI - 60 * MENIT), 100 * MENIT, 'jam perangkat yang dimundurkan tidak menambah waktu');
});

test('sesi pulih utuh sesudah disimpan dan dibaca lagi', () => {
  const s = sesi({ nama: 'Peserta Uji' });
  s.jawaban[0] = 3;
  s.jawaban[109] = 0;
  s.detik[0] = 12.5;
  s.aktif = 7;
  assert.deepEqual(rapikanSesi(JSON.parse(JSON.stringify(s))), s);
});

test('sesi rusak ditolak', () => {
  for (const x of [null, 3, 'x', [], {}, { ...sesi(), v: 2 }, { ...sesi(), soal: ['P1-TWK-99'] }, { ...sesi(), jawaban: [1] }, { ...sesi(), durasi: 0 }, { ...sesi(), mulai: null }]) {
    assert.equal(rapikanSesi(x), null);
  }
  assert.equal(rapikanSesi({ ...sesi(), aktif: 999 }).aktif, 0, 'nomor aktif yang aneh kembali ke awal');
});

test('soal kosong dihitung per subtes', () => {
  const s = sesi();
  assert.deepEqual(kosongPerSubtes(s), { TWK: 30, TIU: 35, TKP: 45 });
  s.jawaban[0] = 0;
  s.jawaban[30] = 4;
  s.jawaban[109] = 2;
  assert.deepEqual(kosongPerSubtes(s), { TWK: 29, TIU: 34, TKP: 44 });
});

test('perpindahan nomor sesudah menyimpan dan melewati', () => {
  const s = sesi();
  assert.equal(sesudahSimpan(s), 1);
  s.aktif = 109;
  assert.equal(sesudahLewat(s), 0);
  s.jawaban.fill(1);
  s.jawaban[40] = null;
  assert.equal(sesudahSimpan(s), 40, 'dari soal terakhir ke soal kosong pertama');
  s.jawaban[40] = 2;
  assert.equal(sesudahSimpan(s), 109, 'semua terjawab: tetap di soal terakhir');
});

test('hitungan jawaban dan pencatatan waktu', () => {
  const s = sesi();
  s.jawaban[0] = 0; // jawaban A bernilai 0 tetap dihitung terjawab
  s.jawaban[1] = 4;
  assert.deepEqual(hitungJawaban(s), { dijawab: 2, belum: 108, ragu: 0 });
  catatWaktu(s, 0, 10.04);
  catatWaktu(s, 0, 5);
  catatWaktu(s, 0, -3);
  catatWaktu(s, 500, 9);
  assert.equal(s.detik[0], 15);
  assert.equal(s.detik.length, 110);
});

test('menutup sesi: waktu selesai tidak melewati batas', () => {
  const s = sesi();
  const cepat = tutupSesi(s, {}, MULAI + 50 * MENIT);
  assert.equal(cepat.habis, false);
  assert.equal(cepat.selesai, MULAI + 50 * MENIT);
  const telat = tutupSesi(s, {}, MULAI + 900 * MENIT);
  assert.equal(telat.habis, true);
  assert.equal(telat.selesai, MULAI + 100 * MENIT);
});
