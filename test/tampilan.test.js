// Merender setiap layar dengan DOM tiruan seadanya. Yang dicari galat saat jalan
// (misalnya variabel dipakai sebelum dibuat), bukan tampilan atau tata letaknya.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GudangTiruan, buatRiwayat, salahSatu } from './bantu.js';

class Simpul {
  children = [];
  teks = '';
  get isi() { return this.teks + (this.textContent ?? '') + this.children.map((a) => (typeof a === 'string' ? a : a?.isi ?? '')).join(' '); }
  style = { setProperty() {} };
  dataset = {};
  classList = { add() {}, remove() {}, toggle: () => false, contains: () => false };
  append(...a) { this.children.push(...a); }
  prepend(...a) { this.children.unshift(...a); }
  appendChild(a) { this.children.push(a); return a; }
  replaceChildren(...a) { this.children = a; }
  setAttribute() {}
  removeAttribute() {}
  addEventListener() {}
  removeEventListener() {}
  contains() { return false; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  get firstElementChild() { return this.children[0] ?? null; }
  getBoundingClientRect() { return { top: 0, bottom: 0, height: 0 }; }
  scrollIntoView() {}
  focus() {}
}

Object.assign(globalThis, {
  Node: Simpul,
  document: {
    visibilityState: 'visible',
    body: new Simpul(),
    documentElement: new Simpul(),
    createElement: () => new Simpul(),
    createTextNode: (teks) => Object.assign(new Simpul(), { teks: String(teks) }),
    importNode: () => new Simpul(),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
  },
  DOMParser: class { parseFromString() { return { documentElement: new Simpul() }; } },
  localStorage: new GudangTiruan(),
  location: { hash: '', replace() {} },
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {},
  scrollTo() {},
});

const { simpanan } = await import('../public/js/konteks.js');
const { mulaiTes, selesaikanTes, mintaSaranAi } = await import('../public/js/alur.js');
const muat = async (berkas, nama) => (await import(`../public/js/tampilan/${berkas}.js`))[nama];

async function render(berkas, nama, ...arg) {
  const hasil = await (await muat(berkas, nama))(...arg);
  assert.ok(hasil.el, `${nama} tidak menghasilkan elemen`);
  hasil.sesudah?.();
  const { isi } = hasil.el;
  assert.ok(isi.length > 5, `${nama} kosong`);
  assert.doesNotMatch(isi, /\bundefined\b|\bNaN\b|\bnull\b|\[object /, `${nama} ${arg}`);
  hasil.tutup?.();
  return isi;
}

const KOREKSI = JSON.parse(readFileSync(new URL('../public/data/koreksi.json', import.meta.url), 'utf8'));
const LAYAR_UMUM = [
  ['beranda', 'tampilBeranda'], ['latihan', 'tampilLatihan'], ['latihan', 'tampilLatihan', 'TKP'],
  ['latihan', 'tampilLatihan', 'fokus', 'matriks'], ['latihan', 'tampilLatihan', 'fokus', 'TWK'], ['latihan', 'tampilLatihan', 'ulang'], ['latihan', 'tampilLatihan', 'hari-ini'],
  ['riwayat', 'tampilRiwayat'], ['materi', 'tampilMateri'], ['materi', 'tampilMateri', 'deret'],
  ['pengaturan', 'tampilPengaturan'], ['info', 'tampilInfo'],
  ['tentang', 'tampilTentang'], ['metodologi', 'tampilMetodologi'], ['perubahan', 'tampilPerubahan', KOREKSI],
  ['privasi', 'tampilPrivasi'], ['ketentuan', 'tampilKetentuan'], ['kontak', 'tampilKontak'], ['dukung', 'tampilDukung'],
  ['persiapan', 'tampilPersiapan', 'paket-1'], ['persiapan', 'tampilPersiapan', 'paket-20'], ['persiapan', 'tampilPersiapan', 'kilat'],
];

test('layar tanpa data bisa dirender', async () => {
  for (const x of LAYAR_UMUM) await render(...x);
  for (const x of [['hasil', 'tampilHasil', 'tidakada'], ['pembahasan', 'tampilPembahasan', 'tidakada'], ['persiapan', 'tampilPersiapan', 'paket-99'], ['materi', 'tampilMateri', 'constructor'], ['latihan', 'tampilLatihan', 'fokus', '__proto__']]) await render(...x);
});

test('layar ujian bisa dirender', async () => {
  await mulaiTes('paket-1');
  await render('ujian', 'tampilUjian');
  simpanan.hapusUjian();
});

test('layar sesudah tes bisa dirender', async () => {
  const sesi = await mulaiTes('kilat');
  sesi.jawaban = sesi.jawaban.map((_, i) => (i % 3 ? 0 : null));
  sesi.detik = sesi.detik.map(() => 20);
  const r = await selesaikanTes(sesi);
  assert.ok(Object.keys(simpanan.data.ulang).length > 0);
  const lama = { ...buatRiwayat({ jawab: salahSatu }), id: 'acaklama', jenis: /** @type {const} */ ('acak'), paket: null };
  simpanan.data.riwayat.push(lama, buatRiwayat(), { ...buatRiwayat({ formasi: 'olahragawan' }), id: 'atlet' });
  simpanan.data.catatan.push({ id: 'cat1', percobaan: null, dibuat: 1, judul: 'Rumus', ai: null, tulisan: 'catatan lama' });
  for (const id of [r.id, 'acaklama', 'atlet']) {
    await render('hasil', 'tampilHasil', id);
    for (const saring of [undefined, 'semua', 'kosong']) await render('pembahasan', 'tampilPembahasan', id, saring);
  }
  for (const x of LAYAR_UMUM) await render(...x);
  assert.match(await render('riwayat', 'tampilRiwayat'), /catatan lama/);
});

test('soal kosong yang tidak sempat dibaca tidak masuk daftar soal salah', async () => {
  simpanan.kosongkan();
  const sesi = await mulaiTes('kilat');
  sesi.detik = sesi.detik.map((_, i) => (i === 0 ? 30 : 0));
  await selesaikanTes(sesi);
  assert.deepEqual(Object.keys(simpanan.data.ulang), [sesi.soal[0]]);
  assert.deepEqual(simpanan.data.tampil, { [sesi.soal[0]]: 1 });
});

test('menutup tes yang sama dua kali hanya menghasilkan satu riwayat', async () => {
  simpanan.kosongkan();
  const sesi = await mulaiTes('kilat');
  const a = await selesaikanTes(sesi);
  const b = await selesaikanTes(sesi);
  assert.equal(a.id, b.id);
  assert.equal(simpanan.data.riwayat.length, 1);
});

test('tidak ada yang terkirim sebelum pengguna meminta saran AI; dua ketukan menjadi satu permintaan', async () => {
  const asli = globalThis.fetch;
  const kiriman = [];
  globalThis.fetch = async (...a) => { kiriman.push(a); return { ok: false, status: 503 }; };
  try {
    simpanan.kosongkan();
    const r = await selesaikanTes(await mulaiTes('kilat'));
    await render('hasil', 'tampilHasil', r.id);
    await new Promise((selesai) => setTimeout(selesai, 20));
    assert.equal(kiriman.length, 0);
    assert.deepEqual(await Promise.all([mintaSaranAi(r.id), mintaSaranAi(r.id)]), [{ sebab: 'gagal' }, { sebab: 'gagal' }]);
    assert.equal(kiriman.length, 1);
    assert.equal(kiriman[0][0], '/api/analisa');
  } finally {
    globalThis.fetch = asli;
  }
});

test('ujian yang sedang berjalan tidak bisa ditimpa oleh ujian baru', async () => {
  simpanan.hapusUjian();
  const pertama = await mulaiTes('paket-1');
  const tabLain = simpanan.bacaUjian();
  tabLain.jawaban[0] = 2;
  simpanan.simpanUjian(tabLain);
  assert.equal(await mulaiTes('kilat'), null);
  assert.equal(simpanan.bacaUjian().id, pertama.id);
  assert.equal(simpanan.bacaUjian().jawaban[0], 2);
  simpanan.hapusUjian();
});
