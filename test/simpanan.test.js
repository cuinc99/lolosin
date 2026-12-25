import test from 'node:test';
import assert from 'node:assert/strict';
import { peta, buatRiwayat, salahSatu, GudangTiruan, MULAI } from './bantu.js';
import { bukaSimpanan, dataBawaan, rapikan, keBerkas, dariBerkas, gabung, KUNCI_SIMPANAN } from '../public/js/simpanan.js';
import { analisaAturan } from '../public/js/analisa.js';
import { buatSesi } from '../public/js/ujian.js';

function dataIsi() {
  const d = dataBawaan();
  const riwayat = { ...buatRiwayat({ jawab: salahSatu }), pindah: 3 };
  d.profil.nama = 'Peserta Uji';
  d.profil.formasi = 'papua';
  d.profil.target = 420;
  d.setelan.fokus = false;
  d.setelan.tema = 'gelap';
  d.riwayat.push(riwayat);
  d.catatan.push({
    id: 'cat1', percobaan: riwayat.id, dibuat: MULAI, judul: 'Paket 1', centang: { 'h0-1': true }, tulisan: 'rumus',
    analisa: analisaAturan({ riwayat, peta, lalu: [], hariIni: '2026-12-24', tanggalSkd: '2027-02-02' }),
  });
  d.latihan.push({ t: '2026-12-24', s: { deret: [2, 5, 10, 80] } });
  d.ulang['P1-TWK-01'] = { kotak: 1, jatuh: '2026-12-25', salah: 1 };
  d.tampil['P1-TWK-01'] = 1;
  return d;
}
const murni = (x) => JSON.parse(JSON.stringify(x));

test('data kembali utuh sesudah disimpan dan dibuka lagi', () => {
  const g = new GudangTiruan();
  const s = bukaSimpanan(g);
  assert.deepEqual(s.data, dataBawaan());
  s.data = dataIsi();
  assert.equal(s.simpan(), true);
  assert.deepEqual(murni(bukaSimpanan(g).data), murni(s.data));
});

test('JSON rusak: mulai dari data baru, isi lama disalin, dan pengguna diberi tahu', () => {
  const g = new GudangTiruan();
  g.setItem(KUNCI_SIMPANAN.data, '{"riwayat":[');
  const lapor = [];
  const s = bukaSimpanan(g, (m) => lapor.push(m));
  assert.deepEqual(s.data, dataBawaan());
  assert.deepEqual(lapor, ['rusak']);
  assert.equal(g.getItem('lolosin:rusak'), '{"riwayat":[');
});

test('bentuk yang aneh tidak menjatuhkan aplikasi', () => {
  for (const x of [null, undefined, 5, 'teks', [], [1], { riwayat: 'x', catatan: 3, ulang: [], latihan: null, profil: 7, setelan: [] }]) {
    assert.deepEqual(rapikan(x).data, dataBawaan());
  }
  const d = rapikan({ profil: { nama: 'x'.repeat(500), formasi: 'toString', tanggalSkd: '2027-02-31' }, setelan: { tema: 'ungu', huruf: 99 } }).data;
  assert.equal(d.profil.nama.length, 40);
  assert.equal(d.profil.formasi, 'umum');
  assert.equal(d.profil.tanggalSkd, '2027-02-02');
  assert.deepEqual(d.setelan, dataBawaan().setelan);
});

test('target nilai hanya menerima bilangan bulat 1 sampai 550', () => {
  const target = (x) => rapikan({ profil: { target: x } }).data.profil.target;
  assert.deepEqual([1, 420, 550].map(target), [1, 420, 550]);
  assert.deepEqual([0, 551, 400.5, '420', null, undefined, NaN].map(target), Array(7).fill(null));
});

test('riwayat dari versi lama tidak punya catatan pindah layar', () => {
  const { pindah, ...lama } = murni(dataIsi()).riwayat[0];
  assert.equal(pindah, 3);
  assert.equal(rapikan({ riwayat: [lama] }).data.riwayat[0].pindah, null);
});

test('bagian yang rusak dibuang, bagian yang sah dipertahankan', () => {
  const baik = murni(dataIsi());
  const r = baik.riwayat[0];
  const { data, dibuang } = rapikan({
    ...baik,
    riwayat: [
      r, null, { id: 'x' }, r,
      { ...r, id: 'a1', soal: ['P9-XXX-01'], jawaban: [0] },
      { ...r, id: 'a2', jawaban: r.jawaban.map(() => 9) },
      { ...r, id: 'a3', hasil: { subtes: {} } },
      { ...r, id: '<img src=x>' },
    ],
    ulang: { ...baik.ulang, 'P1-TWK-31': { kotak: 1, jatuh: '2026-12-25', salah: 1 }, 'P1-TIU-01': { kotak: 9, jatuh: 'besok' } },
  });
  assert.equal(data.riwayat.length, 1);
  assert.deepEqual(Object.keys(data.ulang), ['P1-TWK-01']);
  assert.equal(dibuang, 9);
});

test('catatan dengan analisa rusak tetap menyimpan tulisan pengguna', () => {
  const [c] = murni(dataIsi()).catatan;
  const rusak = [{ ...c, analisa: { subtopik: 1 } }, { ...c, id: 'c2', analisa: { ...c.analisa, rencana: [{ tanggal: '2026-12-25', tugas: [null] }] } }];
  const { data } = rapikan({ catatan: rusak });
  assert.deepEqual(data.catatan.map((x) => [x.analisa, x.tulisan]), [[null, 'rumus'], [null, 'rumus']]);
});

test('kunci berbahaya dari berkas tidak mencemari prototipe', () => {
  const { data } = dariBerkas('{"aplikasi":"lolosin","data":{"__proto__":{"cemar":1},"ulang":{"__proto__":{"kotak":1}},"profil":{"formasi":"__proto__"}}}');
  assert.equal({}.cemar, undefined);
  assert.equal(data.profil.formasi, 'umum');
  assert.deepEqual(data.ulang, {});
});

test('ekspor lalu impor menghasilkan data yang sama', () => {
  const d = dataIsi();
  const { data, dibuang } = dariBerkas(keBerkas(d));
  assert.equal(dibuang, 0);
  assert.deepEqual(murni(data), murni(d));
});

test('berkas yang salah ditolak dengan pesan yang jelas', () => {
  assert.throws(() => dariBerkas('bukan json'), /bukan JSON yang utuh/);
  assert.throws(() => dariBerkas(keBerkas(dataIsi()).slice(0, -40)), /bukan JSON yang utuh/);
  assert.throws(() => dariBerkas('{"aplikasi":"lain","data":{}}'), /bukan hasil ekspor Lolosin/);
  assert.throws(() => dariBerkas('null'), /bukan hasil ekspor Lolosin/);
  assert.throws(() => dariBerkas('x'.repeat(6e6 + 1)), /terlalu besar/);
});

test('menggabungkan data tidak menggandakan dan tidak menimpa profil', () => {
  const a = dataIsi();
  const b = murni(a);
  b.profil.nama = 'Lain';
  b.riwayat.push({ ...murni(a.riwayat[0]), id: 'tesbaru', selesai: a.riwayat[0].selesai + 1000 });
  b.ulang['P1-TWK-01'].salah = 4;
  b.tampil['P1-TWK-02'] = 2;
  const g = gabung(a, b);
  assert.equal(g.riwayat.length, 2);
  assert.equal(g.catatan.length, 1);
  assert.equal(g.latihan.length, 1);
  assert.equal(g.profil.nama, 'Peserta Uji');
  assert.equal(g.ulang['P1-TWK-01'].salah, 4);
  assert.deepEqual(g.tampil, { 'P1-TWK-01': 1, 'P1-TWK-02': 2 });
  assert.equal(a.riwayat.length, 1, 'data asal tidak berubah');
});

test('penyimpanan penuh: dilaporkan, dan sesi ujian tetap terbaca dari memori', () => {
  const g = new GudangTiruan();
  const lapor = [];
  const s = bukaSimpanan(g, (m) => lapor.push(m));
  g.penuh = true;
  assert.equal(s.simpan(), false);
  const sesi = buatSesi({ jenis: 'kilat', soal: [{ id: 'P1-TWK-01' }], formasi: 'umum', skala: 0.2, sekarang: MULAI });
  assert.equal(s.simpanUjian(sesi), false);
  assert.equal(s.bacaUjian().id, sesi.id);
  assert.deepEqual(lapor, ['penuh', 'penuh']);
  g.penuh = false;
  assert.equal(s.simpanUjian(sesi), true);
  assert.equal(bukaSimpanan(g).bacaUjian().id, sesi.id);
});

test('peramban tanpa penyimpanan tetap bisa dipakai selama tab terbuka', () => {
  const lapor = [];
  const s = bukaSimpanan(null, (m) => lapor.push(m));
  assert.equal(s.tetap, false);
  assert.deepEqual(lapor, ['tidak-ada']);
  const sesi = buatSesi({ jenis: 'kilat', soal: [{ id: 'P2-TIU-35' }], formasi: 'umum', sekarang: MULAI });
  s.simpanUjian(sesi);
  assert.equal(s.bacaUjian().id, sesi.id);
  s.hapusUjian();
  assert.equal(s.bacaUjian(), null);
});

test('menghapus semua data membersihkan seluruh kunci Lolosin', () => {
  const g = new GudangTiruan();
  const s = bukaSimpanan(g);
  s.data = dataIsi();
  s.simpan();
  s.simpanUjian(buatSesi({ jenis: 'kilat', soal: [{ id: 'P1-TWK-01' }], formasi: 'umum', sekarang: MULAI }));
  g.setItem('milik-lain', '1');
  s.kosongkan();
  assert.deepEqual([...g.isi.keys()], ['milik-lain']);
  assert.deepEqual(s.data, dataBawaan());
});

test('riwayat dibatasi 150 dan catatan 60, yang terbaru dipertahankan', () => {
  const [r] = murni(dataIsi()).riwayat;
  const { data } = rapikan({
    riwayat: Array.from({ length: 200 }, (_, i) => ({ ...r, id: `r${i}`, selesai: r.selesai + i })),
    catatan: Array.from({ length: 70 }, (_, i) => ({ id: `c${i}`, dibuat: MULAI + i, judul: `Catatan ${i}` })),
  });
  assert.equal(data.riwayat.length, 150);
  assert.equal(data.riwayat.at(-1).id, 'r199');
  assert.equal(data.catatan.length, 60);
  assert.equal(data.catatan[0].id, 'c10');
});

test('analisis AI mati sampai pengguna menyalakannya', () => {
  assert.equal(dataBawaan().setelan.ai, false);
  assert.equal(rapikan({}).data.setelan.ai, false);
  assert.equal(rapikan({ setelan: { ai: true } }).data.setelan.ai, true);
});

test('di atas batas, catatan bertulisan tidak dibuang lebih dulu', () => {
  const catatan = Array.from({ length: 62 }, (_, i) => ({ id: `c${i}`, dibuat: i + 1, judul: 'Paket 1', tulisan: i === 0 ? 'rumus deret' : '' }));
  const hasil = rapikan({ catatan }).data.catatan.map((c) => c.id);
  assert.equal(hasil.length, 60);
  assert.ok(hasil.includes('c0'));
  assert.ok(!hasil.includes('c1') && !hasil.includes('c2'));
  assert.ok(hasil.includes('c61'));
});
