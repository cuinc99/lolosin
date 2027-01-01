import test from 'node:test';
import assert from 'node:assert/strict';
import { buatRiwayat, salahSatu, tersimpan, GudangTiruan, MULAI } from './bantu.js';
import { bukaSimpanan, dataBawaan, rapikan, rapikanSesi, keBerkas, dariBerkas, gabung, pakaiCadangan, belumDicadangkan, KUNCI_SIMPANAN } from '../public/js/simpanan.js';
import { SEMUA_PAKET, soalPaket } from '../public/js/bank.js';
import { idSah, jumlahTersimpan, susunId } from '../public/js/skd.js';
import { buatSesi } from '../public/js/ujian.js';

const SARAN = { model: 'tiruan', ringkasan: 'Dekat dengan ambang.', kekuatan: ['Bahasa'], kelemahan: ['Deret'], waktu: 'Cukup.', fokus: [{ s: 'deret', saran: 'Latih selisih.' }] };

function dataIsi() {
  const d = dataBawaan();
  const riwayat = buatRiwayat({ jawab: salahSatu });
  d.profil.nama = 'Peserta Uji';
  d.profil.formasi = 'papua';
  d.setelan.tema = 'gelap';
  d.riwayat.push(riwayat);
  d.catatan.push({ id: 'cat1', percobaan: riwayat.id, dibuat: MULAI, judul: 'Paket 1', tulisan: 'rumus', ai: SARAN });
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

test('data versi lama tetap terbaca, isinya yang tidak dipakai lagi dibuang', () => {
  const baru = murni(dataIsi());
  const lama = murni(baru);
  Object.assign(lama.profil, { target: 420 });
  Object.assign(lama.setelan, { ai: true, ketat: false, fokus: true, urutan: 'acak' });
  Object.assign(lama.riwayat[0], { ragu: [3], pindah: 2 });
  lama.riwayat.push({ ...murni(baru.riwayat[0]), id: 'acaklama', jenis: 'acak', paket: null, selesai: baru.riwayat[0].selesai + 1 });
  const [c] = lama.catatan;
  delete c.ai;
  Object.assign(c, { centang: { 'h0-1': true }, analisa: { sumber: 'ai', ai: SARAN, subtopik: [], rencana: [{ tanggal: '2026-12-25', tugas: [] }] } });
  const { data, dibuang } = rapikan(lama);
  assert.equal(dibuang, 0);
  assert.equal(data.riwayat[1].jenis, 'acak');
  data.riwayat.pop();
  assert.deepEqual(murni(data), baru, 'tulisan dan saran AI terbawa, analisis lama tidak');
});

test('sesi ujian versi lama tetap bisa dilanjutkan', () => {
  const s = buatSesi({ jenis: 'paket', paket: 1, soal: soalPaket(1), formasi: 'umum', sekarang: MULAI });
  const { ragu, ...tanpaRagu } = murni(s);
  assert.deepEqual(rapikanSesi({ ...tanpaRagu, buram: s.soal.map(() => 'coretan'), pindah: 2 }), s);
  s.ragu[3] = true;
  assert.deepEqual(rapikanSesi(murni(s)), s, 'tanda ragu-ragu bertahan saat halaman dimuat ulang');
  assert.deepEqual(rapikanSesi({ ...murni(s), ragu: [1, 'ya', null] }).ragu, ragu, 'tanda yang rusak dianggap tidak ada');
});

test('id yang diterima tepat yang ada di bank, termasuk soal yang sudah digantikan', () => {
  assert.ok(tersimpan.every((q) => idSah(q.id)));
  const berikut = (s) => susunId(4, s, jumlahTersimpan(4, s) + 1);
  for (const id of ['P0-TWK-01', 'P21-TWK-01', 'P01-TWK-01', 'P4-TWK-00', berikut('TWK'), berikut('TIU'), berikut('TKP'), 'P4-TKP-45x', '__proto__', null]) assert.equal(idSah(id), false, id);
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
    ulang: { ...baik.ulang, 'P1-TWK-61': { kotak: 1, jatuh: '2026-12-25', salah: 1 }, 'P1-TIU-01': { kotak: 9, jatuh: 'besok' } },
  });
  assert.equal(data.riwayat.length, 1);
  assert.deepEqual(Object.keys(data.ulang), ['P1-TWK-01']);
  assert.equal(dibuang, 9);
});

test('catatan dengan saran AI rusak tetap menyimpan tulisan pengguna; catatan kosong dibuang', () => {
  const [c] = murni(dataIsi()).catatan;
  const { data } = rapikan({ catatan: [{ ...c, ai: { ringkasan: 5 } }, { ...c, id: 'c2', ai: 'x' }, { ...c, id: 'c3', ai: null, tulisan: '  ' }] });
  assert.deepEqual(data.catatan.map((x) => [x.id, x.ai, x.tulisan]), [['cat1', null, 'rumus'], ['c2', null, 'rumus']]);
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
  assert.throws(() => dariBerkas('bukan json'), /tidak bisa dibaca/);
  assert.throws(() => dariBerkas(keBerkas(dataIsi()).slice(0, -40)), /tidak bisa dibaca/);
  assert.throws(() => dariBerkas('{"aplikasi":"lain","data":{}}'), /bukan cadangan Lolosin/);
  assert.throws(() => dariBerkas('null'), /bukan cadangan Lolosin/);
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
  const sesi = buatSesi({ jenis: 'kilat', soal: ['P1-TWK-01'], formasi: 'umum', skala: 0.2, sekarang: MULAI });
  assert.equal(s.simpanUjian(sesi), false);
  assert.equal(s.bacaUjian().id, sesi.id);
  assert.deepEqual(lapor, ['penuh', 'penuh']);
  g.penuh = false;
  assert.equal(s.simpanUjian(sesi), true);
  assert.equal(bukaSimpanan(g).bacaUjian().id, sesi.id);
});

test('nilai yang tidak muat disimpan tidak membuang sesi ujiannya', () => {
  const g = new GudangTiruan();
  const s = bukaSimpanan(g);
  const sesi = buatSesi({ jenis: 'kilat', soal: ['P1-TWK-01'], formasi: 'umum', skala: 0.2, sekarang: MULAI });
  s.simpan();
  s.simpanUjian(sesi);
  const terpakai = [...g.isi].reduce((n, [k, v]) => n + k.length + v.length, 0);
  s.data = dataIsi();
  g.batas = terpakai;
  s.tutupUjian(sesi);
  assert.equal(bukaSimpanan(g).bacaUjian()?.id, sesi.id, 'sesi masih ada setelah halaman dimuat ulang');
  assert.equal(s.data.riwayat.length, 1, 'nilainya tetap terlihat di tab ini');
  // Pas bila sesinya dihapus: nilai tersimpan dan sesi hilang.
  g.batas = KUNCI_SIMPANAN.data.length + JSON.stringify(s.data).length;
  s.tutupUjian(sesi);
  assert.equal(bukaSimpanan(g).data.riwayat.length, 1);
  assert.equal(bukaSimpanan(g).bacaUjian(), null);
});

test('cadangan dipakai seutuhnya hanya di perangkat yang kosong', () => {
  const cadangan = dataIsi();
  const baru = dataBawaan();
  baru.profil.formasi = 'papua';
  assert.equal(pakaiCadangan(baru, cadangan), cadangan);
  baru.ulang['P1-TWK-02'] = { ...cadangan.ulang['P1-TWK-01'] };
  const g = pakaiCadangan(baru, cadangan);
  assert.equal(g.profil.formasi, 'papua');
  assert.deepEqual(Object.keys(g.ulang).sort(), ['P1-TWK-01', 'P1-TWK-02']);
  assert.equal(g.riwayat.length, 1);
});

test('peramban tanpa penyimpanan tetap bisa dipakai selama tab terbuka', () => {
  const lapor = [];
  const s = bukaSimpanan(null, (m) => lapor.push(m));
  assert.equal(s.tetap, false);
  assert.deepEqual(lapor, ['tidak-ada']);
  const sesi = buatSesi({ jenis: 'kilat', soal: ['P2-TIU-35'], formasi: 'umum', sekarang: MULAI });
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
  s.simpanUjian(buatSesi({ jenis: 'kilat', soal: ['P1-TWK-01'], formasi: 'umum', sekarang: MULAI }));
  g.setItem('milik-lain', '1');
  s.kosongkan();
  assert.deepEqual([...g.isi.keys()], ['milik-lain']);
  assert.deepEqual(s.data, dataBawaan());
});

test('riwayat dibatasi 150 dan catatan 60, yang terbaru dipertahankan', () => {
  const [r] = murni(dataIsi()).riwayat;
  const { data } = rapikan({
    riwayat: Array.from({ length: 200 }, (_, i) => ({ ...r, id: `r${i}`, selesai: r.selesai + i })),
    catatan: Array.from({ length: 70 }, (_, i) => ({ id: `c${i}`, dibuat: MULAI + i, judul: `Catatan ${i}`, tulisan: 'isi' })),
  });
  assert.equal(data.riwayat.length, 150);
  assert.equal(data.riwayat.at(-1).id, 'r199');
  assert.equal(data.catatan.length, 60);
  assert.equal(data.catatan[0].id, 'c10');
});

test('di atas batas, catatan bertulisan tidak dibuang lebih dulu', () => {
  const catatan = Array.from({ length: 62 }, (_, i) => ({ id: `c${i}`, dibuat: i + 1, judul: 'Paket 1', ai: SARAN, tulisan: i === 0 ? 'rumus deret' : '' }));
  const hasil = rapikan({ catatan }).data.catatan.map((c) => c.id);
  assert.equal(hasil.length, 60);
  assert.ok(hasil.includes('c0'));
  assert.ok(!hasil.includes('c1') && !hasil.includes('c2'));
  assert.ok(hasil.includes('c61'));
});

test('data sebelum ada laporan soal dan waktu cadangan tetap terbaca utuh', () => {
  const { lapor, cadangan, ...lama } = { ...dataBawaan(), riwayat: [buatRiwayat()], tampil: { 'P1-TWK-01': 2 } };
  const { data, dibuang } = rapikan(JSON.parse(JSON.stringify(lama)));
  assert.equal(dibuang, 0);
  assert.deepEqual([data.lapor, data.cadangan], [[], 0]);
  assert.deepEqual([data.riwayat, data.tampil], [lama.riwayat, lama.tampil]);
});

test('daftar laporan disaring dan digabung tanpa ganda', () => {
  const { data } = rapikan({ lapor: ['P1-TWK-01', 'P1-TWK-01', 'P99-TWK-01', 5, null], cadangan: 'kemarin' });
  assert.deepEqual([data.lapor, data.cadangan], [['P1-TWK-01'], 0]);
  assert.deepEqual(gabung(data, rapikan({ lapor: ['P1-TWK-01', 'P2-TIU-03'] }).data).lapor, ['P1-TWK-01', 'P2-TIU-03']);
});

test('menghitung nilai yang belum masuk cadangan', () => {
  const r = buatRiwayat();
  const data = { ...dataBawaan(), riwayat: [r, { ...r, id: 'baru', selesai: r.selesai + 1000 }] };
  assert.equal(belumDicadangkan(data), 2);
  assert.equal(belumDicadangkan({ ...data, cadangan: r.selesai }), 1);
  assert.equal(belumDicadangkan({ ...data, cadangan: r.selesai + 1000 }), 0);
});
