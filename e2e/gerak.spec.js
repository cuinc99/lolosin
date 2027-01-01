// Perpindahan layar dan tanda menunggu. Jaringan ditahan dengan sengaja supaya keadaan menunggunya terlihat.
import { test as dasar, expect } from '@playwright/test';

const test = dasar.extend({
  // Pekerja layanan menjawab dari cache, sehingga jaringan tidak bisa ditahan.
  serviceWorkers: 'block',
  page: async ({ page }, pakai) => {
    const galat = [];
    page.on('pageerror', (e) => galat.push(e.message));
    await pakai(page);
    expect(galat).toEqual([]);
  },
});
const tombol = (page, name) => page.getByRole('button', { name, exact: true });

/** Menahan permintaan sampai fungsi yang dikembalikan dipanggil. */
async function tahan(page, alamat, jawab = (r) => r.continue()) {
  let lepas;
  const izin = new Promise((selesai) => { lepas = selesai; });
  await page.route(alamat, async (r) => { await izin; await jawab(r); });
  return lepas;
}
async function sampaiNilai(page) {
  await page.goto('/#/mulai/kilat');
  await tombol(page, 'Mulai Ujian').click();
  await expect(page.getByRole('heading', { name: 'Soal No. 1', exact: true })).toBeVisible();
  await tombol(page, 'Selesai Ujian').click();
  await tombol(page, 'Ya, saya sudah selesai').click();
  await expect(page.locator('.vonis h1')).toBeVisible();
}
const SARAN = { model: 'x', ringkasan: 'Nilai TIU paling perlu dinaikkan.', kekuatan: [], kelemahan: [], waktu: '', fokus: [{ s: 'deret', saran: 'Latih sepuluh soal setiap hari.' }] };

test('soal yang lama datang: kerangka tunggu muncul, menu langsung berpindah, lalu soalnya menggantikan', async ({ page }) => {
  await page.goto('/#/materi/deret');
  const lepas = await tahan(page, '**/soal/*.json');
  await page.getByRole('link', { name: 'Latihan 10 soal topik ini' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Menyiapkan soal…' })).toBeVisible();
  await expect(page.locator('#isi')).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('.menu [aria-current]')).toHaveText('Latihan');
  lepas();
  await expect(page.getByRole('heading', { name: 'Soal 1 dari 10' })).toBeVisible();
  await expect(page.locator('#isi')).not.toHaveAttribute('aria-busy');
  await expect(page.locator('.rangka')).toHaveCount(0);
});

test('pindah lagi selagi menunggu: layar yang terlambat datang tidak menimpa layar tujuan', async ({ page }) => {
  await page.goto('/#/materi/deret');
  const lepas = await tahan(page, '**/soal/*.json');
  await page.getByRole('link', { name: 'Latihan 10 soal topik ini' }).click();
  await expect(page.locator('.rangka').first()).toBeVisible();
  await page.getByRole('navigation', { name: 'Menu utama' }).getByRole('link', { name: 'Pengaturan' }).click();
  await expect(page.getByRole('heading', { name: 'Pengaturan', level: 1 })).toBeVisible();
  const diterima = page.waitForResponse('**/soal/*.json');
  lepas();
  await diterima;
  await page.waitForTimeout(300);
  await expect(page.getByRole('heading', { name: 'Pengaturan', level: 1 })).toBeVisible();
  await expect(page.locator('#isi')).not.toHaveAttribute('aria-busy');
});

test('Mulai Ujian menandai dirinya sibuk selama soal diambil', async ({ page }) => {
  await page.goto('/#/mulai/kilat');
  const lepas = await tahan(page, '**/soal/*.json');
  await tombol(page, 'Mulai Ujian').click();
  await expect(tombol(page, 'Menyiapkan soal…')).toBeDisabled();
  await expect(tombol(page, 'Menyiapkan soal…')).toHaveAttribute('aria-busy', 'true');
  lepas();
  await expect(page.getByRole('heading', { name: 'Soal No. 1', exact: true })).toBeVisible();
});

test('saran AI: tanda menunggu tampil sampai sarannya datang, dan tetap ada bila halamannya ditinggal sebentar', async ({ page }) => {
  await sampaiNilai(page);
  const lepas = await tahan(page, '**/api/analisa', (r) => r.fulfill({ json: SARAN }));
  await tombol(page, 'Minta saran AI').click();
  const saran = page.locator('.saran');
  await expect(saran.getByText('AI sedang menulis saran…')).toBeVisible();
  await expect(saran.locator('.tunggu')).toBeVisible();
  await expect(saran.locator('.saran-isi')).toHaveAttribute('aria-busy', 'true');
  await expect(tombol(page, 'Minta saran AI')).toHaveCount(0);
  await expect(saran.getByRole('heading')).toBeFocused(); // tombolnya hilang, fokus tidak boleh ikut hilang

  await page.getByRole('link', { name: /^Lihat pembahasan/ }).click();
  await expect(page.locator('.soal-kartu').first()).toBeVisible();
  await page.goBack();
  await expect(saran.locator('.tunggu')).toBeVisible();
  lepas();
  await expect(saran).toContainText(SARAN.ringkasan);
  await expect(saran.getByRole('status')).toHaveText('Saran AI sudah siap.');
  await expect(saran.locator('.tunggu')).toHaveCount(0);
  await expect(saran.locator('.saran-isi')).not.toHaveAttribute('aria-busy');
});

test('saran AI yang lama ditunggu mengabari bahwa prosesnya masih jalan', async ({ page }) => {
  await sampaiNilai(page);
  await page.clock.install();
  const lepas = await tahan(page, '**/api/analisa', (r) => r.fulfill({ json: SARAN }));
  await tombol(page, 'Minta saran AI').click();
  await expect(page.locator('.saran').getByText('AI sedang menulis saran…')).toBeVisible();
  await page.clock.fastForward(16_000);
  await expect(page.locator('.saran').getByRole('status')).toHaveText('Masih menulis, mohon tunggu…');
  lepas();
  await expect(page.locator('.saran')).toContainText(SARAN.ringkasan);
});

test('pesan di layar ujian tidak menutupi tombol, dan hilang begitu jawabannya dipilih', async ({ page }) => {
  await page.goto('/#/mulai/kilat');
  await tombol(page, 'Mulai Ujian').click();
  await tombol(page, 'Simpan dan Lanjutkan').click();
  const teguran = page.locator('.pesan');
  await expect(teguran).toContainText('Pilih dulu salah satu jawaban');
  const [a, b] = [await teguran.boundingBox(), await tombol(page, 'Simpan dan Lanjutkan').boundingBox()];
  expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  await page.locator('.opsi-baris').nth(0).click();
  await expect(teguran).toHaveCount(0, { timeout: 1500 }); // jauh sebelum 4,5 detik bawaannya
});

test('dialog dan daftar soal selesai ditutup, tidak tertinggal menghalangi ketukan', async ({ page, isMobile }) => {
  await page.goto('/#/mulai/kilat');
  await tombol(page, 'Mulai Ujian').click();
  await tombol(page, 'Selesai Ujian').click();
  await page.keyboard.press('Escape');
  await page.locator('.opsi-baris').nth(1).click();
  await expect(page.locator('dialog')).toHaveCount(0);
  if (isMobile) {
    await tombol(page, 'Daftar soal').click();
    await tombol(page, 'Kembali ke soal').click();
    await page.locator('.opsi-baris').nth(2).click();
    await expect(page.locator('.cat-panel')).toBeHidden();
  }
  await expect(page.locator('.opsi-baris input:checked')).toHaveCount(1);
});

test('gerak dimatikan bila perangkat memintanya', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => {
    globalThis.jumlahGerak = 0;
    const asli = Element.prototype.animate;
    Element.prototype.animate = function (...a) { globalThis.jumlahGerak += 1; return asli.apply(this, a); };
    for (const jenis of ['transitionrun', 'animationstart']) document.addEventListener(jenis, () => { globalThis.jumlahGerak += 1; });
  });
  const menu = page.getByRole('navigation', { name: 'Menu utama' });
  await menu.getByRole('link', { name: 'Latihan' }).click();
  await expect(page.getByRole('heading', { name: 'Latihan', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: /\(TIU\)/ }).click();
  await page.getByRole('link', { name: 'Mulai 10 soal campuran' }).click();
  await page.locator('.opsi-baris').first().click();
  await tombol(page, 'Periksa jawaban').click();
  await expect(page.locator('.pembahasan')).toBeVisible();
  expect(await page.evaluate(() => globalThis.jumlahGerak)).toBe(0);
});
