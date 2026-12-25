import test from 'node:test';
import assert from 'node:assert/strict';
import { buatRiwayat, isi, salahSatu, opsiTerbaik, benih, DETIK_WAJAR } from './bantu.js';
import { soalSingkat } from '../public/js/bank.js';
import { analisaAturan, ringkasanUntukAi, sambung } from '../public/js/analisa.js';
import { FORMASI, SUBTOPIK } from '../public/js/skd.js';
import { sah } from '../worker/index.js';

const HARI = '2026-12-24';
const SKD = '2027-02-02';
const singkat = (tambahan = {}) => buatRiwayat({ soal: isi(soalSingkat({ rng: benih(4) })), jenis: 'kilat', paket: null, skala: 0.2, lama: 12, ...tambahan });

test('nilai sempurna: ambang tercapai, tidak ada yang perlu dipelajari, waktu baik', () => {
  const a = analisaAturan(buatRiwayat());
  assert.equal(a.ambang.lolos, true);
  assert.deepEqual(a.pelajari, []);
  assert.deepEqual([a.kosong, a.tergesa, a.lambat], [0, 0, []]);
  assert.equal(a.tips.length, 1);
  assert.match(a.tips[0], /sudah baik/);
});

test('semua kosong: disarankan mengisi semua soal', () => {
  const a = analisaAturan(buatRiwayat({ jawab: () => null }));
  assert.equal(a.ambang.lolos, false);
  assert.equal(a.kosong, 110);
  assert.match(a.tips[0], /^110 soal tidak dijawab/);
  assert.equal(a.pelajari.length, 3, 'paling banyak tiga topik supaya tidak membingungkan');
});

test('topik yang salah semua menjadi yang pertama dipelajari', () => {
  const lemah = new Set(['deret', 'silogisme']);
  const a = analisaAturan(buatRiwayat({ jawab: (q) => (lemah.has(q.subtopik) ? salahSatu(q) : opsiTerbaik(q)) }));
  assert.deepEqual(a.pelajari.map((x) => x.s).sort(), ['deret', 'silogisme']);
  assert.ok(a.pelajari.every((x) => x.golongan === 'lemah'));
  assert.equal(a.ambang.lolos, true);
});

test('subtes yang belum mencapai ambang didahulukan', () => {
  let benar = 0;
  const a = analisaAturan(buatRiwayat({
    jawab: (q) => (q.subtes === 'TWK' ? (++benar > 11 ? salahSatu(q) : opsiTerbaik(q)) : q.subtopik === 'cerita' ? salahSatu(q) : opsiTerbaik(q)),
  }));
  assert.equal(a.ambang.rincian.find((r) => r.kunci === 'TWK').nilai, 55);
  assert.equal(SUBTOPIK[a.pelajari[0].s].subtes, 'TWK');
});

test('waktu: jawaban tergesa dan subtes yang terlalu lama', () => {
  const buru = analisaAturan(buatRiwayat({ detik: (q, i) => (i < 20 ? 3 : DETIK_WAJAR[q.subtes]) }));
  assert.equal(buru.tergesa, 20);
  assert.ok(buru.tips.some((x) => x.includes('kurang dari 8 detik')));
  assert.ok(analisaAturan(buatRiwayat({ detik: (q, i) => (i < 5 ? 3 : 40) })).tips.every((x) => !x.includes('8 detik')), 'beberapa soal cepat itu wajar');
  const lama = analisaAturan(buatRiwayat({ detik: (q) => (q.subtes === 'TIU' ? 120 : 30) }));
  assert.deepEqual(lama.lambat, ['TIU']);
  assert.ok(lama.tips.some((x) => x.includes('agak lama di TIU')));
});

test('daftar kata disambung wajar', () => {
  assert.deepEqual([[], ['a'], ['a', 'b'], ['a', 'b', 'c']].map(sambung), ['', 'a', 'a dan b', 'a, b, dan c']);
});

test('ringkasan untuk AI lolos validasi Worker di semua jenis kebutuhan dan jenis tes', () => {
  for (const formasi of Object.keys(FORMASI)) {
    for (const jawab of [opsiTerbaik, salahSatu, () => null]) {
      const penuh = buatRiwayat({ formasi, jawab });
      const pendek = singkat({ formasi, jawab });
      for (const r of [penuh, pendek]) {
        const kiriman = JSON.parse(JSON.stringify(ringkasanUntukAi(r, { hariIni: HARI, tanggalSkd: SKD, lalu: [penuh, penuh, penuh, penuh, penuh, pendek] })));
        assert.equal(sah(kiriman), true, `${formasi} ${r.jenis}`);
        assert.ok(JSON.stringify(kiriman).length < 4096);
      }
    }
  }
});

test('nilai sebelumnya hanya dibandingkan dengan tes yang jumlah soalnya sama', () => {
  const lalu = [buatRiwayat({ jawab: () => null }), singkat()];
  assert.deepEqual(ringkasanUntukAi(buatRiwayat(), { hariIni: HARI, tanggalSkd: SKD, lalu }).lalu, [0]);
  assert.deepEqual(ringkasanUntukAi(singkat(), { hariIni: HARI, tanggalSkd: SKD, lalu }).lalu, [110]);
});

test('ringkasan untuk AI tidak memuat nama, id soal, atau jawaban', () => {
  const kiriman = ringkasanUntukAi(buatRiwayat(), { hariIni: HARI, tanggalSkd: '2030-01-01' });
  assert.deepEqual(Object.keys(kiriman).sort(), ['ambang', 'formasi', 'habis', 'hari', 'jumlah', 'kosong', 'lalu', 'menit', 'subtopik', 'tergesa', 'total', 'v']);
  assert.equal(kiriman.hari, 400, 'hari dibatasi');
  assert.doesNotMatch(JSON.stringify(kiriman), /P\d+-T/);
});
