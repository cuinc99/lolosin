import { test, expect } from '@playwright/test';

const tombol = (wadah, name) => wadah.getByRole('button', { name, exact: true });

async function cekLebar(page) {
  const lebar = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(lebar).toBeLessThanOrEqual(0);
}

test('latihan menyembunyikan uraian hingga jawaban diperiksa', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#/latihan/fokus/berhitung');
  const uraian = page.locator('.uraian');
  await page.locator('.opsi-baris').first().click();
  await expect(uraian).toHaveCount(0);
  await expect(page.locator('.opsi-baris.tepat')).toHaveCount(0);
  await tombol(page, 'Periksa jawaban').click();
  await expect(uraian).toBeVisible();
  await expect(uraian.locator('.uraian-akhir')).toHaveCount(0);
  await tombol(uraian, 'Lihat langkah 1').focus();
  await page.keyboard.press('Enter');
  await expect(uraian.getByRole('heading', { name: /Langkah 1 dari/ })).toBeFocused();
  await expect(uraian.locator('.uraian-akhir')).toHaveCount(0);
  await tombol(uraian, 'Tampilkan semua').click();
  await expect(uraian.locator('.uraian-akhir')).toContainText('Jawaban benar');
  await expect(uraian.locator('.uraian-status')).toContainText('A. ');
  await expect(uraian.locator('.uraian-status')).toContainText('pilihan Anda');
  await cekLebar(page);
  await tombol(uraian, 'Ulangi').click();
  await expect(uraian.locator('.uraian-langkah')).toHaveCount(0);
  await expect(uraian.locator('.uraian-akhir')).toHaveCount(0);
  await tombol(page, 'Soal berikutnya').click();
  await expect(uraian).toHaveCount(0);
});

test('pembahasan ujian menampilkan langkah, jawaban pribadi dan soal kosong', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/mulai/paket-1');
  await tombol(page, 'Mulai Ujian').click();
  async function lompat(nomor) {
    if (isMobile) await tombol(page, 'Daftar soal').click();
    await page.locator('.cat-nomor button').nth(nomor - 1).click();
    await expect(page.getByRole('heading', { name: 'Soal No. ' + nomor, exact: true })).toBeVisible();
    await expect(page.locator('.uraian')).toHaveCount(0);
  }
  for (const [nomor, opsi] of [[44, 0], [48, 2], [52, 0]]) {
    await lompat(nomor);
    await page.locator('.opsi-baris').nth(opsi).click();
    await tombol(page, 'Simpan dan Lanjutkan').click();
  }
  await lompat(56);
  await tombol(page, 'Selesai Ujian').click();
  await tombol(page, 'Ya, saya sudah selesai').click();
  await page.getByRole('link', { name: /^Lihat pembahasan/ }).click();
  await page.getByRole('button', { name: /^Semua \(/ }).click();
  await tombol(page, 'TIU').click();
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: /^Tampilkan .*soal berikutnya/ }).click();

  const jenis = ['berhitung', 'deret', 'perbandingan', 'cerita'];
  for (const [i, nama] of jenis.entries()) {
    const kartu = page.locator('.soal-kartu').nth(13 + i * 4);
    const uraian = kartu.locator('.uraian');
    await expect(uraian).toBeVisible();
    await expect(uraian.locator('.uraian-akhir')).toHaveCount(0);
    await cekLebar(page);
    const foto = async (tahap) => {
      if (isMobile) await uraian.screenshot({ path: `test-results/uraian/${nama}-${tahap}.png`, scale: 'css' });
    };
    await foto('sebelum');
    await tombol(uraian, 'Lihat langkah 1').click();
    await expect(uraian.locator('.uraian-langkah')).toHaveCount(1);
    if (nama === 'deret') await expect(uraian.locator('.uraian-cari')).toHaveText('?');
    if (nama === 'berhitung') await tombol(uraian, 'Lihat langkah 2').click();
    else await tombol(uraian, 'Tampilkan semua').click();
    if (nama !== 'perbandingan') await expect(uraian.locator('.uraian-akhir')).toContainText('Jawaban benar');
    if (nama === 'deret') await expect(uraian.locator('.uraian-cari')).toHaveText('74');
    if (nama === 'berhitung') {
      await expect(uraian.locator('.uraian-status')).toHaveText('A. Kurang tepat, pilihan Anda');
      await expect(uraian).toContainText('480 dikurangkan dari 900 dulu');
      await expect(uraian).toContainText('Hati-hati');
    } else if (nama === 'cerita') {
      await expect(kartu).toContainText('Tidak dijawab');
      await expect(kartu).not.toContainText(/Jawaban Anda|pilihan Anda/);
    } else await expect(uraian.locator('.uraian-status')).toHaveText(/Jawaban benar, pilihan Anda$/);
    await foto('sesudah');
  }
  await page.evaluate(() => {
    document.documentElement.dataset.tema = 'gelap';
    document.documentElement.dataset.huruf = '3';
  });
  if (isMobile) await page.setViewportSize({ width: 360, height: 800 });
  await cekLebar(page);
  for (const elemen of await page.locator('.uraian button, .uraian summary').all()) {
    const kotak = await elemen.boundingBox();
    expect(kotak.height).toBeGreaterThanOrEqual(44);
    expect(kotak.width).toBeGreaterThanOrEqual(44);
  }
});

test('soal bukan hitungan: alasan tiap pilihan bisa diketuk, termasuk gambar dan TKP', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#/mulai/paket-1');
  await tombol(page, 'Mulai Ujian').click();
  await page.locator('.opsi-baris').nth(1).click();
  await tombol(page, 'Simpan dan Lanjutkan').click();
  await tombol(page, 'Selesai Ujian').click();
  await page.getByRole('button', { name: /sudah selesai|Ya/ }).click();
  await page.getByRole('link', { name: /^Lihat pembahasan/ }).click();
  await page.getByRole('button', { name: /^Semua \(/ }).click();

  async function cek(bagian, kartu, nama) {
    const uraian = kartu.locator('.uraian');
    await expect(uraian.locator('.uraian-huruf button')).toHaveCount(5);
    await uraian.locator('.uraian-huruf button').nth(2).click();
    await expect(uraian.locator('.uraian-alasan')).toContainText('C. ');
    await expect(uraian.locator('.uraian-huruf button').nth(2)).toHaveAttribute('aria-pressed', 'true');
    await tombol(uraian, 'Tampilkan semua').click();
    await uraian.locator('summary').click();
    await cekLebar(page);
    for (const elemen of await uraian.locator('button, summary').all()) {
      const kotak = await elemen.boundingBox();
      expect(kotak.height).toBeGreaterThanOrEqual(44);
      expect(kotak.width).toBeGreaterThanOrEqual(44);
    }
    if (isMobile) await kartu.screenshot({ path: `test-results/uraian/${bagian}-${nama}.png`, scale: 'css' });
  }

  await tombol(page, 'TWK').click();
  await cek('twk', page.locator('.soal-kartu').first(), 'pertama');
  await tombol(page, 'TKP').click();
  await cek('tkp', page.locator('.soal-kartu').first(), 'pertama');
  await tombol(page, 'TIU').click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /^Tampilkan .*soal berikutnya/ }).click();
  await cek('tiu', page.locator('.soal-kartu').filter({ has: page.locator('.figural') }).first(), 'gambar');
});
