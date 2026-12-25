import test from 'node:test';
import assert from 'node:assert/strict';
import { buatRiwayat, opsiTerbaik, salahSatu } from './bantu.js';
import { penguasaan, golongan, catatLatihan, terbaikPerPaket } from '../public/js/statistik.js';
import { dataBawaan } from '../public/js/simpanan.js';
import { tambahHari, selisihHari, tanggalSah, tulisTanggal, tulisJam, tulisDurasi } from '../public/js/util.js';

test('penguasaan menggabungkan tes dan latihan', () => {
  const d = dataBawaan();
  d.riwayat.push(buatRiwayat({ jawab: (q) => (q.subtopik === 'deret' ? salahSatu(q) : opsiTerbaik(q)) }));
  catatLatihan(d, { subtopik: 'deret', nilai: 5, detik: 20.4, tanggal: '2026-12-24' });
  const p = penguasaan(d);
  assert.deepEqual([p.deret.jumlah, p.deret.nilai, p.deret.maks, p.deret.persen], [5, 5, 25, 20]);
  assert.equal(p.bahasa.persen, 100);
  assert.deepEqual([golongan('deret', p.deret.persen), golongan('bahasa', p.bahasa.persen)], ['lemah', 'kuat']);
});

test('latihan pada hari yang sama masuk ke satu catatan harian', () => {
  const d = dataBawaan();
  catatLatihan(d, { subtopik: 'tik', nilai: 4, detik: 10, tanggal: '2026-12-24' });
  catatLatihan(d, { subtopik: 'tik', nilai: 5, detik: 12, tanggal: '2026-12-24' });
  catatLatihan(d, { subtopik: 'tik', nilai: 1, detik: 9, tanggal: '2026-12-25' });
  assert.deepEqual(d.latihan, [{ t: '2026-12-24', s: { tik: [2, 9, 10, 22] } }, { t: '2026-12-25', s: { tik: [1, 1, 5, 9] } }]);
});

test('golongan memakai batas yang lebih tinggi untuk TKP', () => {
  assert.deepEqual([49, 50, 69, 70].map((x) => golongan('deret', x)), ['lemah', 'cukup', 'cukup', 'kuat']);
  assert.deepEqual([75, 76, 85, 86].map((x) => golongan('tik', x)), ['lemah', 'cukup', 'cukup', 'kuat']);
});

test('nilai terbaik per paket: hanya paket penuh, yang tertinggi', () => {
  const d = dataBawaan();
  const nol = buatRiwayat({ jawab: () => null });
  const penuh = buatRiwayat();
  d.riwayat.push(nol, penuh, buatRiwayat({ jawab: salahSatu }), { ...buatRiwayat(), jenis: 'acak', paket: null }, { ...nol, paket: 7 });
  const t = terbaikPerPaket(d);
  assert.deepEqual([...t.keys()], [1, 7]);
  assert.equal(t.get(1), penuh);
});

test('hitungan tanggal', () => {
  assert.equal(tambahHari('2026-12-31', 1), '2027-01-01');
  assert.equal(tambahHari('2028-02-28', 1), '2028-02-29');
  assert.equal(selisihHari('2026-12-24', '2027-02-02'), 40);
  assert.equal(tanggalSah('2027-02-30'), false);
  assert.equal(tanggalSah('2027-02-02'), true);
  assert.equal(tanggalSah(20270202), false);
  assert.equal(tulisTanggal('2027-02-02'), '2 Februari 2027');
});

test('tulisan jam dan lama waktu', () => {
  assert.equal(tulisJam(100 * 60000), '01:40:00');
  assert.equal(tulisJam(999), '00:00:01');
  assert.equal(tulisJam(-5), '00:00:00');
  assert.equal(tulisDurasi(45), '45 detik');
  assert.equal(tulisDurasi(150), '2 menit 30 detik');
  assert.equal(tulisDurasi(5400), '1 jam 30 menit');
});
