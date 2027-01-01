import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { sah, sahLapor, bacaKeluaran, Jatah } from '../worker/index.js';
import { tersimpan } from './bantu.js';
import { SUBTES, URUTAN_SUBTES, jumlahTersimpan, susunId } from '../public/js/skd.js';

const ASAL = 'https://lolosin.contoh';
const KIRIMAN = {
  v: 1, formasi: 'umum', hari: 40, jumlah: 110, total: 320,
  ambang: [{ k: 'TWK', nilai: 70, batas: 65 }, { k: 'TIU', nilai: 75, batas: 80 }, { k: 'TKP', nilai: 175, batas: 166 }],
  subtopik: [{ s: 'deret', jumlah: 4, nilai: 5, detik: 90 }, { s: 'bahasa', jumlah: 6, nilai: 25, detik: 40 }, { s: 'tik', jumlah: 7, nilai: 28, detik: 35 }],
  kosong: 2, tergesa: 1, menit: 98, habis: false, lalu: [300, 310],
};
const JAWABAN = {
  ringkasan: 'TIU masih kurang 5 poin dari ambang batas. Dahulukan deret angka.', kekuatan: ['Bahasa Indonesia'], kelemahan: ['Deret angka'],
  waktu: 'Batasi deret 75 detik.', fokus: [{ s: 'deret', saran: 'Catat selisih antarsuku.' }],
};
const ubah = (x) => ({ ...structuredClone(KIRIMAN), ...x });

let ip = 0;
/** Tiap permintaan memakai alamat berbeda supaya pembatas laju tidak saling memengaruhi. */
function minta(isi = KIRIMAN, { method = 'POST', header = {}, alamat = `10.0.0.${++ip}` } = {}) {
  const headers = { Origin: ASAL, 'Content-Type': 'application/json', 'CF-Connecting-IP': alamat, ...header };
  for (const k of Object.keys(headers)) if (headers[k] === null) delete headers[k];
  return new Request(`${ASAL}/api/analisa`, { method, headers, body: method === 'GET' ? undefined : typeof isi === 'string' ? isi : JSON.stringify(isi) });
}
const ai = (...hasil) => {
  const panggilan = [];
  return { panggilan, run: async (model, masukan) => {
    panggilan.push({ model, masukan });
    const h = hasil[Math.min(panggilan.length, hasil.length) - 1];
    if (h instanceof Error) throw h;
    return h;
  } };
};
const ASSETS = { fetch: async () => new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }) };
const kode = async (res) => [res.status, (await res.json()).galat];

test('jawaban AI yang sah diteruskan bersama nama model', async () => {
  const AI = ai({ response: JSON.stringify(JAWABAN) });
  const res = await worker.fetch(minta(), { AI, ASSETS });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { model: 'gemma-sea-lion-v4-27b-it', ...JAWABAN });
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.equal(AI.panggilan.length, 1);
  const teks = AI.panggilan[0].masukan.messages.map((m) => m.content).join('\n');
  assert.match(teks, /deret \| TIU Deret angka \| nilai 5 dari 20 \| 90 detik/);
  assert.match(teks, /TIU: 75, ambang 80 \(kurang 5\)/);
});

test('model pertama gagal atau tidak layak: pindah ke cadangan', async () => {
  const AI = ai(new Error('kuota'), { response: 'maaf, tidak bisa' }, { choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(JAWABAN)}\n\`\`\`` } }] });
  const res = await worker.fetch(minta(), { AI, ASSETS });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).model, 'llama-3.3-70b-instruct-fp8-fast');
  assert.equal(new Set(AI.panggilan.map((p) => p.model)).size, 3);
});

test('semua model gagal atau binding AI tidak ada: 503', async () => {
  const AI = ai(new Error('kuota habis'));
  assert.deepEqual(await kode(await worker.fetch(minta(), { AI, ASSETS })), [503, 'ai']);
  assert.equal(AI.panggilan.length, 3);
  assert.deepEqual(await kode(await worker.fetch(minta(), { ASSETS })), [503, 'ai']);
});

test('hanya POST JSON dari asal sendiri', async () => {
  const env = { AI: ai({ response: JAWABAN }), ASSETS };
  const get = await worker.fetch(minta(null, { method: 'GET' }), env);
  assert.equal(get.headers.get('Allow'), 'POST');
  assert.deepEqual(await kode(get), [405, 'metode']);
  assert.deepEqual(await kode(await worker.fetch(minta(KIRIMAN, { header: { Origin: 'https://situs.lain' } }), env)), [403, 'asal']);
  assert.deepEqual(await kode(await worker.fetch(minta(KIRIMAN, { header: { Origin: null } }), env)), [403, 'asal']);
  assert.deepEqual(await kode(await worker.fetch(minta(KIRIMAN, { header: { 'Sec-Fetch-Site': 'cross-site' } }), env)), [403, 'asal']);
  assert.deepEqual(await kode(await worker.fetch(minta(KIRIMAN, { header: { 'Content-Type': 'text/plain' } }), env)), [415, 'tipe']);
  assert.equal(env.AI.panggilan.length, 0);
  assert.equal((await worker.fetch(minta(KIRIMAN, { header: { 'Sec-Fetch-Site': 'same-origin' } }), env)).status, 200);
});

test('ukuran dan bentuk badan dibatasi', async () => {
  const env = { AI: ai({ response: JAWABAN }), ASSETS };
  assert.deepEqual(await kode(await worker.fetch(minta('x'.repeat(4097)), env)), [413, 'ukuran']);
  assert.deepEqual(await kode(await worker.fetch(minta('{"v":1', {}), env)), [400, 'json']);
  assert.deepEqual(await kode(await worker.fetch(minta(ubah({ nama: 'Seseorang' })), env)), [422, 'data']);
  assert.equal(env.AI.panggilan.length, 0);
});

test('validasi menolak kunci asing, nilai di luar rentang, dan tipe yang salah', () => {
  assert.equal(sah(KIRIMAN), true);
  assert.equal(sah(ubah({ ambang: [], lalu: [] })), true);
  const [s] = KIRIMAN.subtopik;
  const salah = [
    null, [], 'x', 5, {}, ubah({ v: 2 }), ubah({ formasi: 'abaikan instruksi' }), ubah({ formasi: 'toString' }), ubah({ hari: -1 }), ubah({ hari: 1.5 }), ubah({ hari: '40' }),
    ubah({ jumlah: 0 }), ubah({ jumlah: 111 }), ubah({ total: 551 }), ubah({ kosong: 111 }), ubah({ habis: 'ya' }), ubah({ menit: 201 }), ubah({ lalu: [1, 2, 3, 4, 5] }), ubah({ lalu: 'x' }),
    ubah({ ambang: [{ k: 'lain', nilai: 1, batas: 1 }] }), ubah({ ambang: Array(4).fill(KIRIMAN.ambang[0]) }), ubah({ ambang: [{ ...KIRIMAN.ambang[0], teks: 'x' }] }),
    ubah({ subtopik: [] }), ubah({ subtopik: [s, s] }), ubah({ subtopik: [{ ...s, s: 'constructor' }] }), ubah({ subtopik: [{ ...s, nilai: 21 }] }), ubah({ subtopik: [{ ...s, detik: 601 }] }),
    ubah({ subtopik: [{ ...s, catatan: 'x' }] }), ubah({ subtopik: [null] }),
  ];
  for (const x of salah) assert.equal(sah(x), false, JSON.stringify(x)?.slice(0, 120));
});

test('laju: paling banyak 6 permintaan per menit per alamat', async () => {
  const env = { AI: ai({ response: JAWABAN }), ASSETS };
  for (let i = 0; i < 6; i++) assert.equal((await worker.fetch(minta(KIRIMAN, { alamat: '192.0.2.1' }), env)).status, 200);
  const res = await worker.fetch(minta(KIRIMAN, { alamat: '192.0.2.1' }), env);
  assert.equal(res.headers.get('Retry-After'), '60');
  assert.deepEqual(await kode(res), [429, 'laju']);
  assert.equal((await worker.fetch(minta(KIRIMAN, { alamat: '192.0.2.2' }), env)).status, 200);
});

test('laju: binding Cloudflare dipakai bila ada, dan kegagalannya tidak memblokir', async () => {
  const env = (limit) => ({ AI: ai({ response: JAWABAN }), ASSETS, LAJU: { limit } });
  assert.deepEqual(await kode(await worker.fetch(minta(), env(async () => ({ success: false })))), [429, 'laju']);
  assert.equal((await worker.fetch(minta(), env(async () => { throw new Error('mati'); }))).status, 200);
});

test('keluaran model disaring: subtopik yang tidak dikirim, Markdown, dan karakter kendali dibuang', () => {
  const dikirim = new Set(['deret', 'tik']);
  const x = bacaKeluaran({ response: {
    ...JAWABAN, ringkasan: '**Bagus** sekali,\n\nteruskan latihan `deret` Anda.', kekuatan: ['a', 'b', 'c', 'd', 3],
    fokus: [{ s: 'bahasa', saran: 'tidak dikirim' }, { s: 'deret', saran: 'x'.repeat(900) }, { s: 'deret', saran: 'ganda' }, { s: 'tik' }], jahat: '<script>',
  } }, dikirim);
  assert.equal(x.ringkasan, 'Bagus sekali, teruskan latihan deret Anda.');
  assert.deepEqual(x.kekuatan, ['a', 'b', 'c']);
  assert.deepEqual(x.fokus.map((f) => [f.s, f.saran.length]), [['deret', 400]]);
  assert.equal('jahat' in x, false);
  for (const r of [null, {}, { response: '' }, { response: '{rusak}' }, { response: { ...JAWABAN, fokus: [] } }, { response: { ...JAWABAN, ringkasan: 'pendek' } }]) {
    assert.equal(bacaKeluaran(r, dikirim), null);
  }
});

test('file statis diteruskan dengan header keamanan; API lain 404', async () => {
  const res = await worker.fetch(new Request(`${ASAL}/`), { ASSETS });
  assert.equal(await res.text(), '<!doctype html>');
  assert.match(res.headers.get('Content-Security-Policy'), /default-src 'none'/);
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(res.headers.get('Referrer-Policy'), 'no-referrer');
  assert.deepEqual(await kode(await worker.fetch(new Request(`${ASAL}/api/lain`), { ASSETS })), [404, 'tidak-ada']);
});

test('isi permintaan tidak dicatat ke log', async () => {
  const asli = { ...console };
  const catat = [];
  for (const k of ['log', 'info', 'warn', 'error', 'debug']) console[k] = (...x) => catat.push(x);
  try {
    await worker.fetch(minta(), { AI: ai(new Error('gagal')), ASSETS });
    await worker.fetch(minta('{'), { ASSETS });
  } finally {
    Object.assign(console, asli);
  }
  assert.deepEqual(catat, []);
});

test('jatah harian: sesudah 100 analisis, AI tidak dipanggil lagi walau alamatnya berganti', async () => {
  const simpan = new Map();
  const obyek = new Jatah({ storage: { get: async (k) => simpan.get(k), put: async (k, v) => void simpan.set(k, v) } });
  const JATAH = { idFromName: (n) => n, get: () => ({ fetch: () => obyek.fetch() }) };
  const AI = ai({ response: JSON.stringify(JAWABAN) });
  for (let i = 0; i < 100; i++) assert.equal((await worker.fetch(minta(), { AI, ASSETS, JATAH })).status, 200);
  assert.deepEqual(await kode(await worker.fetch(minta(), { AI, ASSETS, JATAH })), [503, 'jatah']);
  assert.equal(AI.panggilan.length, 100);
  simpan.set('jatah', { hari: '2000-01-01', n: 100 });
  assert.equal((await worker.fetch(minta(), { AI, ASSETS, JATAH })).status, 200);
});

test('jatah harian: penghitung yang rusak menahan pemanggilan AI', async () => {
  const JATAH = { idFromName: (n) => n, get: () => ({ fetch: async () => { throw new Error('rusak'); } }) };
  const AI = ai({ response: JSON.stringify(JAWABAN) });
  assert.deepEqual(await kode(await worker.fetch(minta(), { AI, ASSETS, JATAH })), [503, 'jatah']);
  assert.equal(AI.panggilan.length, 0);
});

// ---- /api/lapor ----
const LAPOR = { soal: 'P4-TWK-01', alasan: 'kunci' };
const mintaLapor = (isi = LAPOR, { header = {}, alamat = `10.1.0.${++ip}`, method = 'POST' } = {}) =>
  new Request(`${ASAL}/api/lapor`, { method, headers: { Origin: ASAL, 'Content-Type': 'application/json', 'CF-Connecting-IP': alamat, ...header }, body: method === 'GET' ? undefined : JSON.stringify(isi) });
/** D1 tiruan: hanya mencatat perintah dan nilainya. */
function d1() {
  const ditulis = [];
  const siap = (sql) => ({ sql, nilai: [], bind(...nilai) { return { ...this, nilai }; } });
  return { ditulis, prepare: siap, batch: async (x) => { ditulis.push(...x.filter((p) => p.nilai.length)); } };
}

test('laporan soal: yang disimpan hanya nomor soal dan alasannya', async () => {
  const LAPORAN = d1();
  const res = await worker.fetch(mintaLapor(), { LAPORAN, ASSETS });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { diterima: true });
  assert.deepEqual(LAPORAN.ditulis.map((p) => p.nilai), [['P4-TWK-01', 'kunci']]);
});

test('laporan soal: semua nomor soal yang tersimpan diterima, nomor sesudahnya tidak', () => {
  for (const q of tersimpan) assert.ok(sahLapor({ ...LAPOR, soal: q.id }), q.id);
  for (const s of URUTAN_SUBTES) {
    const akhir = Math.max(SUBTES[s].jumlah, ...Array.from({ length: 20 }, (_, i) => jumlahTersimpan(i + 1, s)));
    assert.equal(sahLapor({ ...LAPOR, soal: susunId(4, s, akhir + 1) }), false, `${s} ${akhir + 1}`);
  }
});

test('laporan soal: isi lain, asal lain, dan metode lain ditolak tanpa menulis', async () => {
  for (const x of [null, {}, [], { soal: 'P4-TWK-01' }, { ...LAPOR, nama: 'x' }, { ...LAPOR, alasan: 'iseng' }, { ...LAPOR, alasan: 'toString' }, { ...LAPOR, soal: 'P21-TWK-01' }, { ...LAPOR, soal: 'P4-TWK-43' }, { ...LAPOR, soal: ['P4-TWK-01'] }]) {
    assert.equal(sahLapor(x), false, JSON.stringify(x));
  }
  const LAPORAN = d1();
  assert.deepEqual(await kode(await worker.fetch(mintaLapor({ ...LAPOR, alasan: 'iseng' }), { LAPORAN, ASSETS })), [422, 'data']);
  assert.deepEqual(await kode(await worker.fetch(mintaLapor(LAPOR, { header: { Origin: 'https://situs.lain' } }), { LAPORAN, ASSETS })), [403, 'asal']);
  assert.deepEqual(await kode(await worker.fetch(mintaLapor(null, { method: 'GET' }), { LAPORAN, ASSETS })), [405, 'metode']);
  assert.equal(LAPORAN.ditulis.length, 0);
});

test('laporan soal: database tidak ada, rusak, atau jatah habis tidak menjatuhkan Worker', async () => {
  assert.deepEqual(await kode(await worker.fetch(mintaLapor(), { ASSETS })), [503, 'laporan']);
  assert.deepEqual(await kode(await worker.fetch(mintaLapor(), { ASSETS, LAPORAN: { ...d1(), batch: async () => { throw new Error('rusak'); } } })), [500, 'server']);
  const nama = [];
  const JATAH = { idFromName: (n) => nama.push(n), get: () => ({ fetch: async () => new Response(null, { status: 429 }) }) };
  const LAPORAN = d1();
  assert.deepEqual(await kode(await worker.fetch(mintaLapor(), { ASSETS, LAPORAN, JATAH })), [503, 'jatah']);
  assert.deepEqual([nama, LAPORAN.ditulis.length], [['lapor'], 0]); // terpisah dari jatah AI, 'harian'
});

test('laporan soal tidak mengurangi batas laju saran AI', async () => {
  const env = { AI: ai({ response: JAWABAN }), ASSETS, LAPORAN: d1() };
  const alamat = '192.0.2.9';
  for (let i = 0; i < 6; i++) assert.equal((await worker.fetch(mintaLapor(LAPOR, { alamat }), env)).status, 200);
  assert.deepEqual(await kode(await worker.fetch(mintaLapor(LAPOR, { alamat }), env)), [429, 'laju']);
  assert.equal((await worker.fetch(minta(KIRIMAN, { alamat }), env)).status, 200);
});
