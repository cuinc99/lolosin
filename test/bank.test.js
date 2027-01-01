import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { semua, tersimpan, peta, isiPaket, bacaBerkas, opsiTerbaik } from './bantu.js';
import { JUMLAH_BANK, SEMUA_PAKET, namaBerkas } from '../public/js/bank.js';
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK, idSah, jumlahTersimpan, nomorAktif, susunId } from '../public/js/skd.js';
import { PENGGANTI } from '../public/js/pengganti.js';
import { svgPokok, svgOpsi } from '../public/js/figural.js';
import { MATERI, idContoh } from '../public/js/materi.js';

test('ujian memakai 2.200 soal: 20 paket, masing-masing 30 TWK, 35 TIU, dan 45 TKP', async () => {
  assert.equal(JUMLAH_BANK, 2200);
  assert.equal(semua.length, JUMLAH_BANK);
  const berkas = SEMUA_PAKET.flatMap((p) => URUTAN_SUBTES.map((s) => namaBerkas(p, s)));
  assert.deepEqual(readdirSync(new URL('../public/soal/', import.meta.url)).sort(), [...berkas].sort());
  for (const p of SEMUA_PAKET) for (const s of URUTAN_SUBTES) {
    const isi = await bacaBerkas(namaBerkas(p, s));
    assert.deepEqual(isi.map((q) => q.id), isi.map((_, i) => susunId(p, s, i + 1)), `paket ${p} ${s}: id urut dan lengkap`);
    assert.equal(isi.length, jumlahTersimpan(p, s), `paket ${p} ${s}`);
  }
});

test('tiap subtopik kisi-kisi terwakili dengan jumlah tetap di semua paket', () => {
  for (const p of SEMUA_PAKET) for (const s of URUTAN_SUBTOPIK) {
    assert.equal(isiPaket(p).filter((q) => q.subtopik === s).length, SUBTOPIK[s].jumlah, `paket ${p} ${s}`);
  }
});

test('id unik dan cocok dengan pola penyimpanan', () => {
  assert.equal(peta.size, semua.length);
  assert.equal(new Set(tersimpan.map((q) => q.id)).size, tersimpan.length);
  for (const q of tersimpan) {
    assert.ok(idSah(q.id), q.id);
    assert.equal(SUBTOPIK[q.subtopik].subtes, q.subtes, q.id);
  }
});

test('soal yang digantikan tidak dipakai lagi, dan penggantinya ada di nomor yang sama', () => {
  for (const p of SEMUA_PAKET) for (const s of URUTAN_SUBTES) {
    const lama = PENGGANTI[s][p - 1] ?? [];
    const aktif = nomorAktif(p, s);
    assert.equal(new Set(lama).size, lama.length, `paket ${p} ${s}`);
    lama.forEach((n, k) => {
      assert.ok(n >= 1 && n <= SUBTES[s].jumlah && !aktif.includes(n), `paket ${p} ${s} nomor ${n}`);
      assert.equal(aktif[n - 1], SUBTES[s].jumlah + k + 1);
    });
  }
});

test('struktur soal lengkap', () => {
  for (const q of tersimpan) {
    assert.ok(typeof q.teks === 'string' && q.teks.trim().length > 10, `${q.id} teks`);
    assert.ok(['mudah', 'sedang', 'sulit'].includes(q.tingkat), `${q.id} tingkat`);
    assert.equal(q.opsi.length, 5, `${q.id} jumlah opsi`);
    assert.equal(new Set(q.opsi.map((o) => o.trim())).size, 5, `${q.id} opsi kembar`);
    assert.ok(q.pembahasan.trim().length >= 80, `${q.id} pembahasan`);
    assert.doesNotMatch(JSON.stringify(q), /\bundefined\b|\bNaN\b|\[object |https?:\/\/|<\/?[a-zA-Z]+>/, `${q.id} sisa penyusunan`);
  }
});

test('TWK dan TIU punya satu kunci; TKP punya bobot 1 sampai 5 yang masing-masing dipakai sekali', () => {
  for (const q of tersimpan) {
    if (q.subtes === 'TKP') {
      assert.deepEqual([...q.bobot].sort(), [1, 2, 3, 4, 5], q.id);
      assert.equal(q.kunci, undefined, q.id);
    } else {
      assert.ok(Number.isInteger(q.kunci) && q.kunci >= 0 && q.kunci <= 4, q.id);
      assert.equal(q.bobot, undefined, q.id);
    }
  }
});

test('letak kunci tersebar rata di A sampai E dan tidak beruntun lebih dari dua kali', () => {
  for (const p of SEMUA_PAKET) for (const s of URUTAN_SUBTES) {
    const kunci = isiPaket(p).filter((q) => q.subtes === s).map(opsiTerbaik);
    const n = [0, 1, 2, 3, 4].map((i) => kunci.filter((k) => k === i).length);
    assert.deepEqual(n, Array(5).fill(SUBTES[s].jumlah / 5), `paket ${p} ${s}`);
    for (let i = 2; i < kunci.length; i++) assert.ok(!(kunci[i] === kunci[i - 1] && kunci[i] === kunci[i - 2]), `paket ${p} ${s} mulai urutan ke-${i - 1}`);
  }
});

test('tidak ada soal ganda', () => {
  const rapat = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const lihat = new Map();
  for (const q of tersimpan) {
    // Beberapa soal bahasa dan figural memakai kalimat perintah yang sama, jadi opsinya ikut dibandingkan.
    const kunci = `${rapat(q.teks)}|${[...q.opsi].sort().join('|')}|${JSON.stringify(q.figural?.sel ?? q.tabel ?? '')}`;
    assert.ok(!lihat.has(kunci), `${q.id} sama dengan ${lihat.get(kunci)}`);
    lihat.set(kunci, q.id);
  }
  const panjang = new Map();
  for (const q of tersimpan) {
    const t = rapat(q.teks);
    if (q.figural || q.tabel || t.length <= 90) continue;
    assert.ok(!panjang.has(t), `${q.id} memakai pokok soal ${panjang.get(t)}`);
    panjang.set(t, q.id);
  }
});

test('pembahasan tidak merujuk huruf opsi, karena letak opsi bisa berubah saat bank disunting', () => {
  for (const q of tersimpan) assert.doesNotMatch(q.pembahasan, /\b([Oo]psi|[Pp]ilihan|[Jj]awaban) [A-E]\b/, q.id);
});

test('soal figural: 6 per paket, gambarnya tergambar, dan kelima opsinya berbeda', () => {
  const figural = semua.filter((q) => q.figural);
  assert.equal(figural.length, SEMUA_PAKET.length * 6);
  assert.deepEqual(new Set(figural.map((q) => q.subtopik)), new Set(['serial', 'analogi', 'matriks']));
  for (const q of figural) {
    assert.match(svgPokok(q.figural), /^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, q.id);
    assert.equal(q.figural.opsi.length, 5, q.id);
    const gambar = q.figural.opsi.map(svgOpsi);
    assert.equal(new Set(gambar).size, 5, `${q.id} gambar opsi kembar`);
    for (const g of [svgPokok(q.figural), ...gambar]) assert.doesNotMatch(g, /NaN|undefined|style=/, q.id);
  }
});

test('materi ringkas tersedia untuk semua subtopik', () => {
  assert.deepEqual(Object.keys(MATERI).sort(), [...URUTAN_SUBTOPIK].sort());
  for (const [s, m] of Object.entries(MATERI)) assert.ok(m.inti && m.kiat && m.poin.length >= 3, s);
});

test('contoh soal di tiap materi berasal dari topiknya sendiri dan punya langkah', () => {
  for (const s of URUTAN_SUBTOPIK) {
    const q = peta.get(idContoh(s));
    assert.equal(q?.subtopik, s);
    assert.ok(q.uraian.langkah.length >= 2, q.id);
  }
});
