import test from 'node:test';
import assert from 'node:assert/strict';
import { mintaAi, saringAi, SEBAB } from '../public/js/ai.js';

const BALASAN = {
  model: 'tiruan', ringkasan: 'Nilai Anda sudah dekat dengan ambang.', kekuatan: ['Bahasa'], kelemahan: ['Deret'], waktu: 'Cukup.',
  fokus: [{ s: 'deret', saran: 'Latih selisih bertingkat.' }],
};
const jawab = (status, isi) => async () => new Response(typeof isi === 'string' ? isi : JSON.stringify(isi), { status });

test('jawaban yang sah dikembalikan sebagai data', async () => {
  let permintaan;
  const { data } = await mintaAi({ v: 1 }, { daring: true, ambil: async (url, opsi) => { permintaan = { url, opsi }; return Response.json(BALASAN); } });
  assert.deepEqual(data, BALASAN);
  assert.equal(permintaan.url, '/api/analisa');
  assert.equal(permintaan.opsi.method, 'POST');
  assert.equal(permintaan.opsi.body, '{"v":1}');
});

test('semua kegagalan menghasilkan sebab, bukan galat', async () => {
  assert.deepEqual(await mintaAi({}, { daring: false, ambil: () => assert.fail('tidak boleh meminta saat luring') }), { sebab: 'luring' });
  assert.deepEqual(await mintaAi({}, { daring: true, ambil: jawab(429, {}) }), { sebab: 'laju' });
  assert.deepEqual(await mintaAi({}, { daring: true, ambil: jawab(503, { galat: 'ai' }) }), { sebab: 'gagal' });
  assert.deepEqual(await mintaAi({}, { daring: true, ambil: jawab(200, '<html>') }), { sebab: 'gagal' });
  assert.deepEqual(await mintaAi({}, { daring: true, ambil: jawab(200, { ringkasan: 'tanpa fokus' }) }), { sebab: 'gagal' });
  assert.deepEqual(await mintaAi({}, { daring: true, ambil: async () => { throw new TypeError('putus'); } }), { sebab: 'gagal' });
  for (const s of ['luring', 'laju', 'gagal']) assert.ok(SEBAB[s]);
});

test('permintaan yang terlalu lama dibatalkan', async () => {
  const ambil = (_, { signal }) => new Promise((_ya, tolak) => { signal.addEventListener('abort', () => tolak(new Error('batal'))); });
  assert.deepEqual(await mintaAi({}, { daring: true, ambil, batasMs: 20 }), { sebab: 'gagal' });
});

test('keluaran disaring: subtopik asing, ganda, dan tipe yang salah dibuang', () => {
  const x = saringAi({
    ...BALASAN, kekuatan: ['a', 5, null, 'b', 'c', 'd'], kelemahan: 'bukan daftar',
    fokus: [{ s: 'constructor', saran: 'x' }, { s: 'tik', saran: 'pertama' }, { s: 'tik', saran: 'kedua' }, null, { s: 'deret', saran: 7 }],
    tambahan: '<script>',
  });
  assert.deepEqual(x.kekuatan, ['a', 'b', 'c']);
  assert.deepEqual(x.kelemahan, []);
  assert.deepEqual(x.fokus, [{ s: 'tik', saran: 'pertama' }]);
  assert.equal('tambahan' in x, false);
  assert.equal(saringAi(null), null);
  assert.equal(saringAi('teks'), null);
  assert.equal(saringAi({ ...BALASAN, ringkasan: '' }), null);
});
