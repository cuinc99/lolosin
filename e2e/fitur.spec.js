// Belajar hari ini, laporan soal, cadangan, petunjuk iPhone, contoh soal, dan persiapan hari tes.
import { readFile } from 'node:fs/promises';
import { test as dasar, expect } from '@playwright/test';

const test = dasar.extend({
  page: async ({ page }, pakai) => {
    const galat = [];
    page.on('pageerror', (e) => galat.push(e.message));
    await pakai(page);
    expect(galat).toEqual([]);
  },
});
const data = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('lolosin:data')));
const tombol = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const tautan = (page, name) => page.getByRole('link', { name, exact: typeof name === 'string' });

async function tesSingkat(page) {
  await page.goto('/#/mulai/kilat');
  await tombol(page, 'Mulai Ujian').click();
  await page.locator('.opsi-baris').first().click();
  await tombol(page, 'Simpan dan Lanjutkan').click();
  await tombol(page, 'Selesai Ujian').click();
  await tombol(page, 'Ya, saya sudah selesai').click();
  await expect(page.locator('.vonis h1')).toBeVisible();
}
/** Mulai dari data yang sudah ada, tanpa menimpa yang ditulis aplikasi sesudahnya. */
const isiData = (page, isi) => page.addInitScript((x) => { if (!localStorage.length) localStorage.setItem('lolosin:data', JSON.stringify(x)); }, isi);

test('sesudah tes pertama, beranda mengajak belajar hari ini dan sepuluh soalnya bisa dikerjakan', async ({ page }) => {
  await tesSingkat(page);
  await tautan(page, 'Beranda').click();
  await expect(page.getByRole('heading', { name: 'Belajar hari ini' })).toBeVisible();
  await expect(page.getByText('Baru pertama kali?')).toHaveCount(0);
  await expect(tautan(page, 'Mulai ujian Paket 1')).toBeVisible();
  await tautan(page, 'Mulai belajar').click();
  for (let i = 1; i <= 10; i++) {
    await expect(page.getByRole('heading', { name: `Soal ${i} dari 10` })).toBeVisible();
    await page.locator('.opsi-baris').nth(1).click();
    await tombol(page, 'Periksa jawaban').click();
    await tombol(page, i < 10 ? 'Soal berikutnya' : 'Lihat hasil latihan').click();
  }
  await expect(page.getByRole('heading', { name: 'Latihan selesai' })).toBeVisible();
  await tautan(page, 'Selesai, ke beranda').click();
  await expect(page.locator('.sampul')).toContainText('Anda sudah berlatih 10 soal hari ini');
  await expect(tautan(page, 'Belajar 10 soal lagi')).toBeVisible();
});

test('laporan soal: dua ketukan, hanya nomor soal dan alasan yang terkirim, dan tidak ditawarkan dua kali', async ({ page }) => {
  const kiriman = [];
  await page.route('**/api/lapor', async (r) => {
    kiriman.push(r.request().postDataJSON());
    await r.fulfill({ json: { diterima: true } });
  });
  await page.goto('/#/latihan/fokus/deret');
  await page.locator('.opsi-baris').first().click();
  await expect(tombol(page, 'Laporkan soal ini')).toHaveCount(0); // kuncinya belum terlihat
  await tombol(page, 'Periksa jawaban').click();
  await tombol(page, 'Laporkan soal ini').click();
  await page.keyboard.press('Enter'); // fokus awal di "Batal"
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(kiriman).toEqual([]);
  await tombol(page, 'Laporkan soal ini').click();
  await expect(tombol(page, 'Gambarnya tidak jelas')).toHaveCount(0);
  await tombol(page, 'Kunci jawabannya salah').click();
  await expect(page.getByText('Sudah Anda laporkan. Terima kasih.')).toBeVisible();
  expect(kiriman).toEqual([{ soal: expect.stringMatching(/^P\d+-TIU-\d\d$/), alasan: 'kunci' }]);
  expect((await data(page)).lapor).toEqual([kiriman[0].soal]);
});

test('laporan soal: tanpa server pun ada penjelasan, dan bisa dicoba lagi', async ({ page }) => {
  await page.route('**/api/lapor', (r) => r.abort());
  await page.goto('/#/latihan/fokus/serial');
  await page.locator('.opsi-baris').first().click();
  await tombol(page, 'Periksa jawaban').click();
  await tombol(page, 'Laporkan soal ini').click();
  await tombol(page, 'Gambarnya tidak jelas').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Laporan belum bisa dikirim');
  await expect(dialog).toContainText(/Nomor soal: P\d+-TIU-\d\d/); // jalan lain: email yang isinya sudah siap
  await expect(tombol(page, 'Kirim lewat email')).toBeVisible();
  await tombol(page, 'Nanti saja').click();
  await expect(tombol(page, 'Laporkan soal ini')).toBeEnabled();
  expect((await data(page)).lapor).toEqual([]);
});

test('laporan soal sampai ke database', async ({ page }) => {
  await page.goto('/');
  const jawab = await page.evaluate(async () => {
    const kirim = (isi) => fetch('/api/lapor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isi) }).then(async (r) => [r.status, await r.json()]);
    return [await kirim({ soal: 'P3-TKP-08', alasan: 'bahasan' }), await kirim({ soal: 'P3-TKP-08', alasan: 'bahasan' }), await kirim({ soal: 'P3-TKP-99', alasan: 'bahasan' })];
  });
  expect(jawab).toEqual([[200, { diterima: true }], [200, { diterima: true }], [422, { galat: 'data' }]]);
});

test('cadangan: diingatkan sesudah tes, dikirim lewat aplikasi lain, lalu bisa diambil lagi', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async ({ files }) => { window.terkirim = { nama: files[0].name, isi: await files[0].text() }; };
  });
  await tesSingkat(page);
  await expect(page.getByRole('heading', { name: 'Jaga nilai Anda' })).toBeVisible();
  await tombol(page, 'Kirim cadangan ke WhatsApp').click();
  await expect(page.getByText('Cadangan sudah dikirim.')).toBeVisible();
  const { nama, isi } = await page.evaluate(() => window.terkirim);
  expect(nama).toMatch(/^lolosin-\d{4}-\d\d-\d\d\.txt$/);
  await page.reload();
  await expect(page.locator('.vonis')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Jaga nilai Anda' })).toHaveCount(0); // tidak mengingatkan lagi

  await page.goto('/#/pengaturan');
  await expect(page.getByText(/^Cadangan terakhir:/)).toBeVisible();
  await tombol(page, 'Hapus semua data saya').click();
  await tombol(page, 'Hapus semua').click();
  await expect(page.getByText('Semua data sudah dihapus.')).toBeVisible();
  await page.goto('/#/pengaturan');
  await page.locator('#berkas').setInputFiles({ name: nama, mimeType: 'text/plain', buffer: Buffer.from(isi) });
  await tombol(page, 'Ambil data').click();
  await expect(page.getByText('Data dari cadangan sudah masuk.')).toBeVisible();
  expect((await data(page)).riwayat).toHaveLength(1);
});

test('cadangan: batal mengirim tidak dianggap aman, dan tanpa fitur berbagi berkasnya diunduh', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.canShare = () => !window.tanpaBagi;
    navigator.share = async () => { throw new DOMException('batal', 'AbortError'); };
  });
  await tesSingkat(page);
  await tombol(page, 'Kirim cadangan ke WhatsApp').click();
  await expect(page.getByText('Cadangan belum jadi dikirim.')).toBeVisible();
  expect((await data(page)).cadangan).toBe(0);
  await page.evaluate(() => { window.tanpaBagi = true; dispatchEvent(new HashChangeEvent('hashchange')); });
  const unduhan = page.waitForEvent('download');
  await tombol(page, 'Simpan cadangan ke berkas').click();
  expect(await readFile(await (await unduhan).path(), 'utf8')).toContain('"riwayat"');
  expect((await data(page)).cadangan).toBeGreaterThan(0);
});

test.describe('iPhone', () => {
  const diIphone = (page, layarUtama) => page.addInitScript((x) => Object.defineProperty(navigator, 'standalone', { value: x }), layarUtama);
  const petunjuk = (page) => page.getByText('Pasang di iPhone supaya nilai tidak hilang');

  test('pengguna baru melihat tiga langkah, yang sudah punya nilai diminta mengirim cadangan dulu', async ({ page }) => {
    await diIphone(page, false);
    await page.goto('/');
    await petunjuk(page).click();
    await expect(page.locator('.pasang-langkah li')).toHaveCount(3);
    await expect(page.getByText('Tambah ke Layar Utama')).toBeVisible();
    await tesSingkat(page);
    await tautan(page, 'Beranda').click();
    await petunjuk(page).click();
    await expect(page.locator('.pasang-langkah li')).toHaveCount(5);
    await expect(page.locator('.pasang-langkah li').first()).toContainText('Kirim cadangannya dulu');
  });
  test('di aplikasi yang sudah dipasang, petunjuknya diganti jalan mengambil cadangan', async ({ page }) => {
    await diIphone(page, true);
    await page.goto('/');
    await expect(petunjuk(page)).toHaveCount(0);
    await expect(tautan(page, 'Ambil nilainya dari cadangan')).toBeVisible();
  });
  test('selain iPhone tidak melihat petunjuk ini', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.sampul')).toBeVisible();
    await expect(petunjuk(page)).toHaveCount(0);
  });
});

test('materi: contoh soal terbuka beserta langkahnya, dan jaringan putus bisa dicoba lagi', async ({ page }) => {
  let putus = true;
  await page.route('**/soal/p20-tiu.json', (r) => (putus ? r.abort() : r.continue()));
  await page.goto('/#/materi/cerita');
  await page.getByText('Lihat contoh soal dan cara menjawabnya').click();
  await expect(page.getByText('Contoh soal belum bisa dimuat.')).toBeVisible();
  putus = false;
  await tombol(page, 'Coba lagi').click();
  await expect(page.locator('.contoh .opsi-baris.tepat')).toContainText('16 jam');
  await tombol(page, 'Lihat langkah 1').click();
  await expect(page.locator('.contoh .uraian-langkah')).toHaveCount(1);
  expect((await data(page)).tampil).toEqual({ 'P20-TIU-29': 1 });
});

test.describe('persiapan hari tes', () => {
  const kartu = (page) => page.getByRole('heading', { name: 'Siapkan hari tes Anda' });
  const buka = async (page, kini, tanggalSkd) => {
    await page.clock.setFixedTime(new Date(`${kini}T08:00:00`));
    await isiData(page, { profil: { tanggalSkd } });
    await page.goto('/');
    await expect(page.locator('.sampul')).toBeVisible();
  };
  for (const [kini, tanggal, muncul, mundur] of [
    ['2027-02-02', '2027-02-10', false, '8 hari lagi menuju tes Anda'],
    ['2027-02-03', '2027-02-10', true, '7 hari lagi menuju tes Anda'],
    ['2027-02-10', '2027-02-10', true, 'Hari ini jadwal tes Anda'],
    ['2027-02-11', '2027-02-10', false, 'sudah lewat'],
    // 2 Februari adalah tanggal bawaan: jadwal pengguna belum diketahui.
    ['2026-12-28', '2027-02-02', false, '36 hari lagi tes SKD dimulai'],
    ['2027-02-12', '2027-02-02', true, 'Tes SKD sedang berlangsung'],
    ['2027-02-22', '2027-02-02', false, 'sudah lewat'],
  ]) {
    test(`${kini} dengan tes ${tanggal}: ${muncul ? 'muncul' : 'tidak muncul'}`, async ({ page }) => {
      await buka(page, kini, tanggal);
      await expect(page.locator('.mundur')).toContainText(mundur);
      await expect(kartu(page)).toHaveCount(muncul ? 1 : 0);
    });
  }
});

test('layar baru tidak melebar di layar sempit dengan huruf terbesar', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { value: false });
    navigator.canShare = () => true;
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await tesSingkat(page);
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('lolosin:data')); d.setelan.huruf = 3; localStorage.setItem('lolosin:data', JSON.stringify(d)); });
  await page.reload();
  const lebih = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await expect(page.getByRole('heading', { name: 'Jaga nilai Anda' })).toBeVisible();
  expect(await lebih()).toBeLessThanOrEqual(0);
  await page.goto('/#/');
  await page.getByText('Pasang di iPhone supaya nilai tidak hilang').click();
  expect(await lebih()).toBeLessThanOrEqual(0);
  await page.goto('/#/latihan/hari-ini');
  await page.locator('.opsi-baris').first().click();
  await tombol(page, 'Periksa jawaban').click();
  await tombol(page, 'Laporkan soal ini').click();
  await expect(tombol(page, 'Batal')).toBeInViewport();
  expect(await lebih()).toBeLessThanOrEqual(0);
  await tombol(page, 'Batal').click();
  await page.goto('/#/materi/matriks');
  await page.getByText('Lihat contoh soal dan cara menjawabnya').click();
  await expect(page.locator('.contoh .opsi')).toBeVisible();
  expect(await lebih()).toBeLessThanOrEqual(0);
});

test('pilihan jawaban dengan kata panjang dipatahkan, tidak melebarkan layar', async ({ page }) => {
  await isiData(page, { setelan: { huruf: 3 }, ulang: { 'P20-TWK-21': { kotak: 1, jatuh: '2026-01-01', salah: 1 } } });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#/latihan/ulang');
  await expect(page.getByText('lex specialis derogat legi generali')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
