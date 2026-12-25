import { test as dasar, expect } from '@playwright/test';

// Setiap tes gagal bila halaman melempar galat.
const test = dasar.extend({
  page: async ({ page }, pakai) => {
    const galat = [];
    page.on('pageerror', (e) => galat.push(e.message));
    await pakai(page);
    expect(galat).toEqual([]);
  },
});

const sesi = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('lolosin:ujian')));
const data = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('lolosin:data')));

async function mulaiKilat(page) {
  await page.goto('/#/mulai/kilat');
  await page.getByLabel('Nama panggilan').fill('Penguji');
  await page.getByRole('button', { name: 'Lanjut ke tata tertib' }).click();
  await page.getByRole('button', { name: 'Saya sudah membaca, lanjutkan' }).click();
  await page.getByRole('button', { name: 'Mulai Ujian' }).click();
  await expect(page.getByText('Soal No. 1', { exact: true })).toBeVisible();
}

async function jawab(page, huruf) {
  await page.keyboard.press(huruf);
  await page.getByRole('button', { name: 'Simpan dan Lanjutkan' }).click();
}

test('tes kilat: dari persiapan sampai nilai, pembahasan, dan riwayat', async ({ page }) => {
  await mulaiKilat(page);
  for (let i = 1; i <= 22; i++) {
    await expect(page.getByText(`Soal No. ${i}`, { exact: true })).toBeVisible();
    await jawab(page, 'a');
  }
  await page.getByRole('button', { name: 'Selesai Ujian' }).click();
  await expect(page.getByRole('dialog')).toContainText('Terjawab 22 dari 22 soal');
  await page.getByRole('button', { name: /^Ya/ }).click();

  await expect(page.getByRole('heading', { name: 'Nilai Anda' })).toBeVisible();
  const d = await data(page);
  expect(d.riwayat).toHaveLength(1);
  expect(d.catatan).toHaveLength(1);
  expect(await sesi(page)).toBeNull();
  await expect(page.getByRole('row', { name: /Total nilai/ })).toContainText(`${d.riwayat[0].hasil.total} dari 110`);

  await page.getByRole('link', { name: 'Semua pembahasan' }).click();
  await expect(page).toHaveURL(/#\/pembahasan\//);
  await page.goto('/#/riwayat');
  await expect(page.locator('#isi')).toContainText('Tes kilat');
});

test('jawaban dan posisi soal bertahan sesudah halaman dimuat ulang', async ({ page }) => {
  await mulaiKilat(page);
  await jawab(page, 'b');
  await jawab(page, 'c');
  const sebelum = await sesi(page);
  await page.reload();
  await expect(page.getByText('Soal No. 3', { exact: true })).toBeVisible();
  const sesudah = await sesi(page);
  expect(sesudah.id).toBe(sebelum.id);
  expect(sesudah.mulai).toBe(sebelum.mulai);
  expect(sesudah.jawaban.slice(0, 3)).toEqual([1, 2, null]);
});

test('waktu habis saat ujian terbuka: dinilai otomatis', async ({ page }) => {
  await page.clock.install();
  await mulaiKilat(page);
  await jawab(page, 'a');
  await page.clock.fastForward('21:00');
  await expect(page.getByRole('heading', { name: 'Nilai Anda' })).toBeVisible();
  const [r] = (await data(page)).riwayat;
  expect(r.habis).toBe(true);
  expect(r.jawaban.filter((j) => j !== null)).toHaveLength(1);
});

test('waktu habis saat halaman tertutup: dinilai ketika dibuka lagi', async ({ page }) => {
  await mulaiKilat(page);
  await jawab(page, 'a');
  await page.goto('about:blank');
  await page.clock.install({ time: Date.now() + 60 * 60_000 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Nilai Anda' })).toBeVisible();
  expect((await data(page)).riwayat).toHaveLength(1);
});

test('luring: aplikasi terbuka dan ujian bisa dimulai tanpa jaringan', async ({ page, context }) => {
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await mulaiKilat(page);
  await jawab(page, 'd');
  expect((await sesi(page)).jawaban[0]).toBe(3);
});

test('AI tidak tersedia: analisis berbasis aturan tetap tampil', async ({ page }) => {
  await page.goto('/#/mulai/kilat');
  await page.getByLabel(/Minta analisis AI setelah tes/).check();
  await mulaiKilat(page);
  await jawab(page, 'a');
  const jawaban = page.waitForResponse('**/api/analisa');
  await page.getByRole('button', { name: 'Selesai Ujian' }).click();
  await page.getByRole('button', { name: /^Ya/ }).click();
  expect((await jawaban).status()).toBe(503);
  await expect(page.getByRole('heading', { name: 'Nilai Anda' })).toBeVisible();
  const [c] = (await data(page)).catatan;
  expect(c.analisa.sumber).toBe('aturan');
  await expect(page.locator('#isi')).toContainText(c.analisa.ringkasan.slice(0, 40));
});

for (const rute of ['', 'mulai', 'latihan', 'catatan', 'riwayat', 'materi', 'pengaturan', 'info']) {
  test(`halaman "${rute || 'beranda'}" terbuka dan tidak melebar`, async ({ page }) => {
    await page.goto(`/#/${rute}`);
    await expect(page.locator('#isi h1').first()).toBeVisible();
    await expect(page.locator('#isi')).not.toContainText('gagal dimuat');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
