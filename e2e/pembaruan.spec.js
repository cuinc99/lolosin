// Rilis baru tidak boleh menghapus data pengguna. Server kecil di sini berganti rilis di alamat yang sama,
// seperti `npm run deploy`, sementara peramban sudah menyimpan rilis lama lengkap dengan nilainya.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

const PUBLIK = fileURLToPath(new URL('../public', import.meta.url));
const TIPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain', webmanifest: 'application/manifest+json' };

test('nilai, catatan, dan ujian yang sedang berjalan tetap ada sesudah rilis baru dipasang', async ({ page, context }) => {
  let rilis = 1;
  const server = createServer(async (req, res) => {
    const jalur = new URL(req.url, 'http://x').pathname;
    try {
      let isi = await readFile(PUBLIK + (jalur === '/' ? '/index.html' : jalur));
      if (rilis === 2 && jalur === '/sw.js') isi = Buffer.from(String(isi).replace(/^const VERSI = .*$/m, "const VERSI = 'rilis-dua';"));
      if (rilis === 2 && jalur === '/js/tampilan/info.js') isi = Buffer.from(String(isi).replace("h('h1', {}, 'Tentang tes SKD')", "h('h1', {}, 'Rilis kedua')"));
      res.writeHead(200, { 'Content-Type': TIPE[jalur.split('.').pop()] ?? 'text/html', 'Cache-Control': 'no-cache' }).end(isi);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((siap) => server.listen(0, '127.0.0.1', () => siap(undefined)));
  const alamat = `http://127.0.0.1:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}`;
  const tombol = (name) => page.getByRole('button', { name, exact: true });
  const isiPenyimpanan = () => page.evaluate(() => ({ data: JSON.parse(localStorage.getItem('lolosin:data')), ujian: JSON.parse(localStorage.getItem('lolosin:ujian')) }));
  const mulai = async (kunci) => {
    await page.goto(`${alamat}/#/mulai/${kunci}`);
    await tombol('Mulai Ujian').click();
    await page.locator('.opsi-baris').nth(2).click();
    await tombol('Simpan dan Lanjutkan').click();
    await expect(page.getByRole('heading', { name: 'Soal No. 2', exact: true })).toBeVisible();
  };
  try {
    await page.goto(alamat);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await mulai('kilat');
    await tombol('Selesai Ujian').click();
    await tombol('Ya, saya sudah selesai').click();
    await page.getByLabel('Catatan Anda').fill('rumus kecepatan');
    await expect(page.getByText('Tersimpan.')).toBeVisible();
    await mulai('paket-3');
    await page.goto(`${alamat}/#/`);
    await expect(page.getByRole('link', { name: 'Lanjutkan ujian' })).toBeVisible();
    const sebelum = await isiPenyimpanan();
    expect([sebelum.data.riwayat.length, sebelum.data.catatan[0].tulisan, sebelum.ujian.jawaban[0]]).toEqual([1, 'rumus kecepatan', 2]);

    rilis = 2;
    await page.reload();
    await tombol('Perbarui').click();
    await expect.poll(() => page.evaluate(() => caches.keys()).catch(() => [])).toEqual(['lolosin-rilis-dua']); // cache aplikasi berganti
    await expect(page.getByRole('link', { name: 'Lanjutkan ujian' })).toBeVisible();
    expect(await isiPenyimpanan()).toEqual(sebelum); // data pengguna tidak

    await page.goto(`${alamat}/#/info`);
    await expect(page.getByRole('heading', { name: 'Rilis kedua' })).toBeVisible();
    await page.goto(`${alamat}/#/ujian`);
    await expect(page.getByRole('heading', { name: 'Soal No. 2', exact: true })).toBeVisible();
  } finally {
    await context.close(); // melepas sambungan supaya servernya bisa berhenti
    server.close();
  }
});
