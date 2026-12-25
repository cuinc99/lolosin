import test from 'node:test';
import assert from 'node:assert/strict';
import { semua, soalPaket, soalAcak, benih, MULAI } from './bantu.js';
import {
  buatSesi, sisaMs, hitungJawaban, sesudahSimpan, sesudahLewat, catatWaktu, tutupSesi,
  kosongPerSubtes, rentangSubtes, catatPindah, SARING_NOMOR, MAKS_BURAM,
} from '../public/js/ujian.js';
import { detikPerSoal } from '../public/js/skd.js';
import { rapikanSesi } from '../public/js/simpanan.js';

const MENIT = 60000;
const sesi = (tambahan = {}) => buatSesi({ jenis: 'paket', paket: 1, soal: soalPaket(semua, 1), formasi: 'umum', sekarang: MULAI, ...tambahan });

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
  const s = sesi({ nama: 'Peserta Uji', fokus: true });
  s.buram[0] = '12 × 4 = 48\n+ 6';
  s.pindah = 2;
  s.jawaban[0] = 3;
  s.jawaban[109] = 0;
  s.ragu[5] = true;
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

test('sesi dari versi lama tetap terbaca tanpa kertas buram dan catatan pindah layar', () => {
  const { buram, pindah, ...lama } = sesi();
  const s = rapikanSesi(lama);
  assert.equal(s.pindah, null);
  assert.deepEqual(s.buram, Array(110).fill(''));
  const aneh = rapikanSesi({ ...sesi(), buram: ['x'.repeat(MAKS_BURAM + 50), 7], pindah: -3 });
  assert.equal(aneh.buram[0].length, MAKS_BURAM);
  assert.equal(aneh.buram[1], '');
  assert.equal(aneh.pindah, null);
});

test('soal kosong dihitung per subtes', () => {
  const s = sesi();
  assert.deepEqual(kosongPerSubtes(s), { TWK: 30, TIU: 35, TKP: 45 });
  s.jawaban[0] = 0;
  s.jawaban[30] = 4;
  s.jawaban[109] = 2;
  assert.deepEqual(kosongPerSubtes(s), { TWK: 29, TIU: 34, TKP: 44 });
});

test('rentang nomor tiap subtes, juga pada tes kilat', () => {
  assert.deepEqual(rentangSubtes(sesi()), [{ s: 'TWK', awal: 0, akhir: 29 }, { s: 'TIU', awal: 30, akhir: 64 }, { s: 'TKP', awal: 65, akhir: 109 }]);
  const kilat = sesi({ jenis: 'kilat', paket: null, skala: 0.2, soal: soalAcak(semua, { skala: 0.2, tampil: {}, rng: benih(3) }) });
  assert.deepEqual(rentangSubtes(kilat).map((r) => [r.s, r.awal, r.akhir]), [['TWK', 0, 5], ['TIU', 6, 12], ['TKP', 13, 21]]);
  assert.deepEqual(rentangSubtes({ soal: ['P1-TIU-01', 'P1-TIU-02'] }), [{ s: 'TIU', awal: 0, akhir: 1 }]);
});

test('saringan nomor soal', () => {
  const s = sesi();
  s.jawaban[4] = 0;
  s.ragu[4] = true;
  s.ragu[9] = true;
  const hitung = (k) => s.soal.filter((_, i) => SARING_NOMOR[k][1](s, i)).length;
  assert.deepEqual(['semua', 'kosong', 'ragu', 'terjawab'].map(hitung), [110, 109, 2, 1]);
});

test('meninggalkan layar hanya dihitung bila pencatatan aktif', () => {
  const mati = sesi();
  catatPindah(mati);
  assert.equal(mati.pindah, null);
  const aktif = sesi({ fokus: true });
  assert.equal(aktif.pindah, 0);
  catatPindah(aktif);
  catatPindah(aktif);
  aktif.buram[0] = 'coretan';
  const r = tutupSesi(aktif, {}, MULAI + MENIT);
  assert.equal(r.pindah, 2);
  assert.equal('buram' in r, false, 'kertas buram tidak masuk riwayat');
});

test('jatah waktu rata-rata per soal', () => {
  assert.equal(detikPerSoal('umum', false), 54);
  assert.equal(detikPerSoal('disabilitas', true), 70);
  assert.equal(detikPerSoal('umum', true), 54, 'tambahan waktu hanya untuk formasi disabilitas');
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
  s.ragu[1] = true;
  assert.deepEqual(hitungJawaban(s), { dijawab: 2, belum: 108, ragu: 1 });
  catatWaktu(s, 0, 10.04);
  catatWaktu(s, 0, 5);
  catatWaktu(s, 0, -3);
  catatWaktu(s, 500, 9);
  assert.equal(s.detik[0], 15);
  assert.equal(s.detik.length, 110);
});

test('menutup sesi: waktu selesai tidak melewati batas', () => {
  const s = sesi();
  s.ragu[3] = true;
  const cepat = tutupSesi(s, {}, MULAI + 50 * MENIT);
  assert.equal(cepat.habis, false);
  assert.equal(cepat.selesai, MULAI + 50 * MENIT);
  assert.deepEqual(cepat.ragu, [3]);
  const telat = tutupSesi(s, {}, MULAI + 900 * MENIT);
  assert.equal(telat.habis, true);
  assert.equal(telat.selesai, MULAI + 100 * MENIT);
});
