import test from 'node:test';
import assert from 'node:assert/strict';
import { benih, buatRiwayat, isiPaket, opsiTerbaik, peta, salahSatu } from './bantu.js';
import { JUMLAH_HARIAN, dijawabPada, rencanaHarian, soalHarian, topikBelumKuat } from '../public/js/harian.js';
import { dataBawaan } from '../public/js/simpanan.js';
import { SUBTOPIK, subtopikId } from '../public/js/skd.js';

const HARI = '2026-12-28';
const data = (x = {}) => ({ ...dataBawaan(), ...x });
const ulang = (id, jatuh = HARI) => Object.fromEntries(id.map((q) => [q, { kotak: 1, jatuh, salah: 1 }]));
/** Paket 1 yang hanya salah di topik tertentu. */
const salahDi = (...topik) => buatRiwayat({ jawab: (q) => (topik.includes(q.subtopik) ? salahSatu(q) : opsiTerbaik(q)) });

test('selalu sepuluh soal berbeda, dengan atau tanpa riwayat', () => {
  const salah = isiPaket(1).slice(0, 30).map((q) => q.id);
  for (const d of [data(), data({ riwayat: [salahDi('deret')] }), data({ riwayat: [buatRiwayat()] }), data({ ulang: ulang(salah.slice(0, 2)) }), data({ ulang: ulang(salah), riwayat: [buatRiwayat({ jawab: salahSatu })] })]) {
    for (let n = 0; n < 5; n++) {
      const id = soalHarian(d, HARI, benih(n));
      assert.equal(id.length, JUMLAH_HARIAN);
      assert.equal(new Set(id).size, JUMLAH_HARIAN);
      assert.ok(id.every((x) => peta.has(x)));
    }
  }
});

test('soal yang pernah salah paling banyak lima, dan yang belum waktunya tidak ikut', () => {
  const id = isiPaket(1).slice(0, 8).map((q) => q.id);
  assert.equal(rencanaHarian(data({ ulang: ulang(id) }), HARI).ulang.length, 5);
  assert.equal(rencanaHarian(data({ ulang: ulang(id, '2026-12-29') }), HARI).ulang.length, 0);
});

test('topik yang salah semua didahulukan, topik yang sudah kuat tidak ikut', () => {
  const d = data({ riwayat: [salahDi('deret', 'silogisme')] });
  assert.deepEqual(topikBelumKuat(d).slice(0, 2).sort(), ['deret', 'silogisme']);
  assert.ok(!topikBelumKuat(d).includes('konsensus'));
  const rencana = rencanaHarian(d, HARI);
  const id = soalHarian(d, HARI, benih(1));
  for (const { s, jumlah } of rencana.topik) assert.equal(id.filter((x) => subtopikId(x) === s).length, jumlah, s);
  assert.equal(rencana.topik.reduce((n, t) => n + t.jumlah, 0), rencana.baru);
});

test('bagian yang belum mencapai nilai minimal didahulukan', () => {
  // Persentasenya sama-sama rendah, tetapi hanya TIU yang belum mencapai nilai minimal.
  const tiu = Object.keys(SUBTOPIK).filter((s) => SUBTOPIK[s].subtes === 'TIU');
  const d = data({ riwayat: [salahDi('nasionalisme', ...tiu)] });
  assert.equal(SUBTOPIK[topikBelumKuat(d)[0]].subtes, 'TIU');
});

test('semua topik kuat: soalnya campuran', () => {
  const rencana = rencanaHarian(data({ riwayat: [buatRiwayat()] }), HARI);
  assert.deepEqual(rencana, { ulang: [], baru: 10, topik: [] });
});

test('soal yang belum pernah dilihat didahulukan', () => {
  const d = data({ riwayat: [salahDi('deret')] });
  const dilihat = [...peta.keys()].filter((id) => subtopikId(id) === 'deret' && !/^P[789]-/.test(id));
  d.tampil = Object.fromEntries(dilihat.map((id) => [id, 1]));
  assert.ok(soalHarian(d, HARI, benih(3)).every((id) => /^P[789]-TIU/.test(id)));
});

test('menghitung soal yang dijawab hari ini saja', () => {
  const d = data({ latihan: [{ t: '2026-12-27', s: { deret: [9, 0, 45, 1] } }, { t: HARI, s: { deret: [3, 5, 15, 1], bahasa: [2, 5, 10, 1] } }] });
  assert.equal(dijawabPada(d, HARI), 5);
  assert.equal(dijawabPada(data(), HARI), 0);
});
