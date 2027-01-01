import test from 'node:test';
import assert from 'node:assert/strict';
import { ALASAN, SEBAB_LAPOR, jalurLain, kirimLaporan } from '../public/js/lapor.js';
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

test('jalur lain hanya berisi nomor soal dan alasan, dan tidak muncul sebelum pemilik mengisi kontak', () => {
  const buka = (kontak) => jalurLain('P3-TWK-07', 'kunci', { email: '', pesan: '', ...kontak });
  assert.equal(buka({}), null);
  assert.equal(buka({ pesan: 'https://contoh.id/formulir' }), null); // formulir tidak bisa diisi dari sini
  const isi = encodeURIComponent('Laporan soal Lolosin\nNomor soal: P3-TWK-07\nMasalah: Kunci jawabannya salah');
  assert.deepEqual(buka({ email: 'halo@contoh.id' }), { url: `mailto:halo@contoh.id?subject=Laporan%20soal%20P3-TWK-07&body=${isi}`, nama: 'email' });
  assert.deepEqual(buka({ pesan: 'https://wa.me/620000' }), { url: `https://wa.me/620000?text=${isi}`, nama: 'WhatsApp' });
});
