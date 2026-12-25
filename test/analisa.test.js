import test from 'node:test';
import assert from 'node:assert/strict';
import { semua, peta, buatRiwayat, salahSatu, opsiTerbaik, soalAcak, benih, DETIK_WAJAR } from './bantu.js';
import { analisaAturan, buatRencana, gabungAi, ringkasanUntukAi, peluangAmbang, normal, MAKS_HARI_RENCANA } from '../public/js/analisa.js';
import { FORMASI } from '../public/js/skd.js';
import { sah } from '../worker/index.js';

const HARI = '2026-12-24';
const SKD = '2027-02-02';
const analisa = (riwayat, tambahan = {}) => analisaAturan({ riwayat, peta, lalu: [], hariIni: HARI, tanggalSkd: SKD, ...tambahan });

test('nilai sempurna: ambang tercapai, tanpa kelemahan, waktu sesuai patokan', () => {
  const a = analisa(buatRiwayat());
  assert.equal(a.sumber, 'aturan');
  assert.equal(a.lolos, true);
  assert.equal(a.hasil.total, 550);
  assert.deepEqual(a.kelemahan, []);
  assert.ok(a.kekuatan.length > 0);
  assert.match(a.ringkasan, /Semua ambang batas tercapai/);
  assert.equal(a.saranWaktu.length, 1);
  assert.match(a.saranWaktu[0], /sesuai patokan/);
  assert.ok(a.rencana.length > 0, 'tetap ada rencana walau nilainya sempurna');
});

test('semua kosong: disarankan mengisi semua soal dan peluang paling rendah', () => {
  const a = analisa(buatRiwayat({ jawab: () => null }));
  assert.equal(a.lolos, false);
  assert.equal(a.peluang.persen, 5);
  assert.equal(a.peluang.tingkat, 'kecil');
  assert.match(a.saranWaktu[0], /^110 soal kosong/);
  assert.match(a.ringkasan, /Ambang batas belum tercapai/);
});

test('subtopik yang salah semua dikenali sebagai kelemahan', () => {
  const lemah = new Set(['deret', 'silogisme']);
  const a = analisa(buatRiwayat({ jawab: (q) => (lemah.has(q.subtopik) ? salahSatu(q) : opsiTerbaik(q)) }));
  assert.deepEqual([...a.kelemahan].sort(), ['deret', 'silogisme']);
  assert.ok(!a.kekuatan.some((s) => lemah.has(s)));
  assert.equal(a.lolos, true);
  assert.match(a.ringkasan, /Deret angka/);
});

test('kekurangan nilai ditulis sebagai poin dan jumlah soal', () => {
  let benar = 0;
  const a = analisa(buatRiwayat({ jawab: (q) => (q.subtes === 'TWK' && ++benar > 11 ? salahSatu(q) : opsiTerbaik(q)) }));
  assert.equal(a.ambang.find((r) => r.kunci === 'TWK').nilai, 55);
  assert.match(a.ringkasan, /TWK 10 poin \(2 soal benar lagi\)/);
});

test('waktu: soal terlama, jawaban tergesa, dan jawaban ragu', () => {
  const a = analisa(buatRiwayat({
    jawab: (q, i) => (i < 3 ? salahSatu(q) : opsiTerbaik(q)),
    detik: (q, i) => (i < 3 ? 3 : i === 40 ? 300 : DETIK_WAJAR[q.subtes]),
    ragu: (q, i) => i >= 1 && i <= 5,
  }));
  assert.equal(a.waktu.tergesa, 3);
  assert.deepEqual(a.waktu.lama, [{ nomor: 41, detik: 300, tepat: true }]);
  assert.deepEqual([a.waktu.ragu, a.waktu.raguTepat], [5, 3]);
  assert.ok(a.saranWaktu.some((x) => x.includes('kurang dari 8 detik')));
  assert.ok(a.saranWaktu.some((x) => x.startsWith('3 dari 5 jawaban')));
});

test('tren hanya dibandingkan dengan tes yang jumlah soalnya sama', () => {
  const lama = buatRiwayat({ jawab: () => null });
  const kilat = buatRiwayat({ soal: soalAcak(semua, { skala: 0.2, rng: benih(1) }), jenis: 'kilat', paket: null, skala: 0.2, lama: 15 });
  assert.equal(analisa(buatRiwayat(), { lalu: [lama, kilat] }).tren.total, 550);
  assert.equal(analisa(buatRiwayat(), { lalu: [kilat] }).tren, null);
});

test('peluang: kelipatan 5 antara 5 dan 95, naik bersama nilai, kosong tanpa ambang', () => {
  let sebelum = 0;
  for (let k = 0; k <= 10; k++) {
    const rng = benih(77);
    const p = analisa(buatRiwayat({ jawab: (q) => (rng() < k / 10 ? opsiTerbaik(q) : salahSatu(q)) })).peluang.persen;
    assert.ok(p >= 5 && p <= 95 && p % 5 === 0, String(p));
    assert.ok(p >= sebelum, `turun dari ${sebelum} ke ${p} pada ${k * 10}%`);
    sebelum = p;
  }
  assert.equal(sebelum, 95);
  assert.equal(peluangAmbang(buatRiwayat().hasil, [], 'olahragawan'), null);
  assert.ok(Math.abs(normal(0) - 0.5) < 1e-6);
  assert.ok(Math.abs(normal(1.96) - 0.975) < 1e-3);
});

test('rencana harian: dari besok sampai H-1, dengan persiapan di akhir', () => {
  const { rencana } = analisa(buatRiwayat({ jawab: salahSatu }));
  assert.equal(rencana.length, 39);
  assert.equal(rencana[0].tanggal, '2026-12-25');
  assert.equal(rencana.at(-1).tanggal, '2027-02-01');
  assert.equal(rencana.at(-1).jenis, 'Persiapan akhir');
  assert.equal(rencana.at(-2).jenis, 'Penyegaran');
  assert.equal(rencana[3].jenis, 'Ulangan');
  assert.equal(rencana[6].jenis, 'Simulasi penuh');
  assert.equal(new Set(rencana.map((r) => r.tanggal)).size, 39);
  for (const r of rencana) assert.ok(r.tugas.length > 0 && r.tugas.every((t) => t.teks && t.menit > 0));
});

test('rencana pada batas tanggal', () => {
  const prioritas = [{ s: 'deret', prioritas: 30 }, { s: 'bahasa', prioritas: 5 }, { s: 'cerita', prioritas: 5 }, { s: 'sosbud', prioritas: 5 }];
  assert.deepEqual(buatRencana({ prioritas, hariIni: '2027-02-01', tanggalSkd: SKD }), [], 'H-1: tidak ada hari tersisa');
  assert.deepEqual(buatRencana({ prioritas, hariIni: '2027-01-31', tanggalSkd: SKD }).map((r) => r.jenis), ['Persiapan akhir']);
  const lewat = buatRencana({ prioritas, hariIni: '2027-03-01', tanggalSkd: SKD });
  assert.equal(lewat.length, 14);
  assert.ok(lewat.every((r) => r.jenis !== 'Persiapan akhir'));
  const jauh = buatRencana({ prioritas, hariIni: '2026-01-01', tanggalSkd: SKD });
  assert.equal(jauh.length, MAKS_HARI_RENCANA);
  const latihan = jauh.flatMap((r) => r.tugas).filter((t) => t.aksi?.jenis === 'latihan').map((t) => t.aksi.subtopik);
  const n = (s) => latihan.filter((x) => x === s).length;
  assert.ok(n('deret') > n('bahasa') && n('bahasa') > 0, 'subtopik terpenting paling sering, yang lain tetap kebagian');
});

const AI = {
  model: 'tiruan', ringkasan: 'Ringkasan dari AI.', kekuatan: ['Kuat'], kelemahan: ['Lemah'], waktu: 'Atur waktu.',
  fokus: [{ s: 'matriks', saran: 'Latih pola baris.' }, { s: 'tik', saran: 'Baca kasus.' }],
};

test('jawaban AI hanya mengganti narasi dan urutan fokus, bukan angka', () => {
  const a = analisa(buatRiwayat({ jawab: salahSatu }));
  const g = gabungAi(a, AI, { hariIni: HARI, tanggalSkd: SKD });
  assert.equal(g.sumber, 'ai');
  assert.equal(g.ai, AI);
  for (const k of ['hasil', 'ambang', 'subtopik', 'peluang', 'waktu', 'ringkasan']) assert.deepEqual(g[k], a[k], k);
  assert.equal(a.sumber, 'aturan', 'analisa asal tidak ikut berubah');
  const tetap = gabungAi(a, AI, { hariIni: HARI, tanggalSkd: SKD, susunUlang: false });
  assert.equal(tetap.rencana, a.rencana, 'rencana yang sudah dicentang tidak disusun ulang');
});

test('ringkasan untuk AI lolos validasi Worker di semua jenis kebutuhan dan jenis tes', () => {
  for (const formasi of Object.keys(FORMASI)) {
    for (const jawab of [opsiTerbaik, salahSatu, () => null]) {
      const penuh = buatRiwayat({ formasi, jawab });
      const kilat = buatRiwayat({ formasi, jawab, soal: soalAcak(semua, { skala: 0.2, rng: benih(4) }), jenis: 'kilat', paket: null, skala: 0.2, lama: 12 });
      for (const r of [penuh, kilat]) {
        const kiriman = JSON.parse(JSON.stringify(ringkasanUntukAi(analisa(r), { hariIni: HARI, tanggalSkd: SKD, lalu: [penuh, penuh, penuh, penuh, penuh, kilat] })));
        assert.equal(sah(kiriman), true, `${formasi} ${r.jenis}`);
        assert.ok(JSON.stringify(kiriman).length < 4096);
      }
    }
  }
});

test('ringkasan untuk AI tidak memuat nama, id soal, atau jawaban', () => {
  const kiriman = ringkasanUntukAi(analisa(buatRiwayat()), { hariIni: HARI, tanggalSkd: '2030-01-01' });
  assert.deepEqual(Object.keys(kiriman).sort(), ['ambang', 'formasi', 'habis', 'hari', 'jumlah', 'kosong', 'lalu', 'menit', 'subtopik', 'tergesa', 'total', 'v']);
  assert.equal(kiriman.hari, 400, 'hari dibatasi');
  assert.doesNotMatch(JSON.stringify(kiriman), /P[1-3]-T/);
});
