// Merender setiap layar dengan DOM tiruan seadanya. Yang dicari galat saat jalan
// (misalnya variabel dipakai sebelum dibuat), bukan tampilan atau tata letaknya.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GudangTiruan } from './bantu.js';

class Simpul {
  children = [];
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
  querySelector() { return null; }
  querySelectorAll() { return []; }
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
    createTextNode: () => new Simpul(),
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
const { mulaiTes, selesaikanTes } = await import('../public/js/alur.js');
const muat = async (berkas, nama) => (await import(`../public/js/tampilan/${berkas}.js`))[nama];

async function render(berkas, nama, ...arg) {
  const hasil = await (await muat(berkas, nama))(...arg);
  assert.ok(hasil.el, `${nama} tidak menghasilkan elemen`);
  hasil.sesudah?.();
  hasil.tutup?.();
}

const LAYAR_UMUM = [
  ['beranda', 'tampilBeranda'], ['latihan', 'tampilLatihan'], ['catatan', 'tampilCatatan'],
  ['riwayat', 'tampilRiwayat'], ['materi', 'tampilMateri'], ['pengaturan', 'tampilPengaturan'], ['info', 'tampilInfo'],
];

test('layar tanpa data bisa dirender', async () => {
  for (const [b, n] of LAYAR_UMUM) await render(b, n);
  await render('persiapan', 'tampilPersiapan', 'paket-1');
});

for (const ketat of [false, true]) {
  test(`layar ujian bisa dirender, mode ketat ${ketat}`, async () => {
    simpanan.data.setelan.ketat = ketat;
    await mulaiTes('paket-1');
    await render('ujian', 'tampilUjian');
    simpanan.hapusUjian();
  });
}

test('layar sesudah tes bisa dirender', async () => {
  simpanan.data.setelan.ai = false;
  const sesi = await mulaiTes('kilat');
  sesi.jawaban = sesi.jawaban.map((_, i) => (i % 3 ? 0 : null));
  const r = await selesaikanTes(sesi);
  await render('hasil', 'tampilHasil', r.id);
  await render('pembahasan', 'tampilPembahasan', r.id);
  for (const [b, n] of LAYAR_UMUM) await render(b, n);
  await render('catatan', 'tampilCatatan', simpanan.data.catatan[0].id);
});

test('tanpa persetujuan, menyelesaikan tes tidak mengirim apa pun', async () => {
  const asli = globalThis.fetch;
  const kiriman = [];
  globalThis.fetch = async (...a) => { kiriman.push(a); return { ok: false, status: 503 }; };
  try {
    simpanan.kosongkan(); // data bawaan: pengguna belum memilih apa pun
    await selesaikanTes(await mulaiTes('kilat'));
    await new Promise((selesai) => setTimeout(selesai, 20));
    assert.equal(kiriman.length, 0);

    simpanan.data.setelan.ai = true;
    simpanan.simpan();
    await selesaikanTes(await mulaiTes('kilat'));
    await new Promise((selesai) => setTimeout(selesai, 20));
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
