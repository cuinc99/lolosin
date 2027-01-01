import test from 'node:test';
import assert from 'node:assert/strict';
import { ALASAN, SEBAB_LAPOR, kirimLaporan } from '../public/js/lapor.js';
import { sahLapor } from '../worker/index.js';

test('kiriman hanya nomor soal dan alasan, dan setiap alasan diterima server', async () => {
  for (const alasan of Object.keys(ALASAN)) {
    const kiriman = [];
    const hasil = await kirimLaporan('P20-TIU-35', alasan, { daring: true, ambil: /** @type {any} */ (async (alamat, p) => { kiriman.push([alamat, JSON.parse(p.body)]); return { ok: true, status: 200 }; }) });
    assert.equal(hasil, 'terkirim');
    assert.deepEqual(kiriman, [['/api/lapor', { soal: 'P20-TIU-35', alasan }]]);
    assert.equal(sahLapor(kiriman[0][1]), true);
  }
});

test('setiap kegagalan punya penjelasan dan tidak melempar', async () => {
  const kirim = (ambil, daring = true) => kirimLaporan('P1-TWK-01', 'kunci', { daring, ambil });
  const gagal = [
    await kirim(async () => assert.fail('tidak boleh mengirim'), false),
    await kirim(async () => ({ ok: false, status: 429 })),
    await kirim(async () => ({ ok: false, status: 503 })),
    await kirim(async () => { throw new TypeError('putus'); }),
  ];
  assert.deepEqual(gagal, ['luring', 'laju', 'gagal', 'gagal']);
  for (const x of gagal) assert.ok(SEBAB_LAPOR[x]);
});
