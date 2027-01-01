import { readFile } from 'node:fs/promises';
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
const tombol = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const nomor = (page, n) => page.getByRole('heading', { name: `Soal No. ${n}`, exact: true });

async function mulai(page, kunci = 'kilat') {
  await page.goto(`/#/mulai/${kunci}`);
  await tombol(page, 'Mulai Ujian').click();
  await expect(nomor(page, 1)).toBeVisible();
}
/** Memilih dengan mengetuk baris opsinya, seperti pengguna. */
const pilih = (page, i) => page.locator('.opsi-baris').nth(i).click();
async function jawab(page, i) {
  await pilih(page, i);
  await tombol(page, 'Simpan dan Lanjutkan').click();
}
async function selesai(page) {
  await tombol(page, 'Selesai Ujian').click();
  await tombol(page, 'Ya, saya sudah selesai').click();
  await expect(page.locator('.vonis h1')).toBeVisible();
}

test('pengguna baru: dari beranda ke tes singkat, nilai, pembahasan, dan daftar nilai', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Coba tes singkat, 22 soal' }).click();
  await tombol(page, 'Mulai Ujian').click();
  for (let i = 1; i <= 22; i++) {
    await expect(nomor(page, i)).toBeVisible();
    await jawab(page, 0);
  }
  await tombol(page, 'Selesai Ujian').click();
  await expect(page.getByRole('dialog')).toContainText('Anda menjawab 22 dari 22 soal');
  await tombol(page, 'Ya, saya sudah selesai').click();

  await expect(page.locator('.vonis')).toBeVisible();
  const d = await data(page);
  expect(d.riwayat).toHaveLength(1);
  expect(await sesi(page)).toBeNull();
  await expect(page.locator('.vonis-nilai')).toHaveText(`${d.riwayat[0].hasil.total} dari 110`);

  await page.getByRole('link', { name: /^Lihat pembahasan/ }).click();
  await expect(page.getByRole('heading', { name: 'Pembahasan Tes singkat' })).toBeVisible();
  await expect(page.locator('.pembahasan').first()).toBeVisible();
  await page.getByRole('navigation', { name: 'Menu utama' }).getByRole('link', { name: 'Nilai' }).click();
  await expect(page.locator('#isi')).toContainText('Tes singkat');
});

test('paket penuh: 110 soal, nomor bisa dilompati, dan paketnya ditandai selesai di beranda', async ({ page, isMobile }) => {
  await mulai(page, 'paket-20');
  await jawab(page, 1);
  if (isMobile) await tombol(page, 'Daftar soal').click();
  await page.locator('.cat-nomor button').nth(109).click();
  await expect(nomor(page, 110)).toBeVisible();
  await jawab(page, 2);
  await expect(nomor(page, 2)).toBeVisible(); // dari soal terakhir ke soal kosong pertama
  await tombol(page, 'Selesai Ujian').click();
  await expect(page.getByRole('dialog')).toContainText('108 soal belum dijawab');
  await expect(tombol(page, 'Tidak, lanjutkan menjawab')).toBeFocused(); // Enter tidak boleh langsung menutup ujian
  await tombol(page, 'Tidak, lanjutkan menjawab').click();
  await expect(nomor(page, 2)).toBeVisible();
  await selesai(page);
  await page.goto('/#/');
  await expect(page.getByRole('link', { name: /^Paket 20, nilai terbaik/ })).toBeVisible();
});

test('pilihan yang belum disimpan tidak hilang diam-diam', async ({ page }) => {
  await mulai(page);
  await pilih(page, 3);
  await tombol(page, 'Lewatkan Soal Ini').click();
  await expect(page.getByRole('dialog')).toContainText('Anda memilih D untuk soal 1');
  await tombol(page, 'Simpan jawaban D').click();
  await expect(nomor(page, 2)).toBeVisible();
  expect((await sesi(page)).jawaban.slice(0, 2)).toEqual([3, null]);

  await tombol(page, 'Simpan dan Lanjutkan').click(); // belum memilih apa pun
  await expect(page.getByText('Pilih dulu salah satu jawaban')).toBeVisible();
  await expect(nomor(page, 2)).toBeVisible();
});

test('papan ketik: huruf memilih, Enter menyimpan, L melewati', async ({ page }) => {
  await mulai(page);
  await page.keyboard.press('b');
  await page.keyboard.press('Enter');
  await expect(nomor(page, 2)).toBeVisible();
  await page.keyboard.press('l');
  await expect(nomor(page, 3)).toBeVisible();
  expect((await sesi(page)).jawaban.slice(0, 3)).toEqual([1, null, null]);
});

test('ragu-ragu: ditandai lewat kotak atau huruf R, bertahan sesudah dimuat ulang, dan diingatkan sebelum selesai', async ({ page, isMobile }) => {
  await mulai(page);
  await page.getByLabel('Tandai ragu-ragu').check();
  await jawab(page, 1);
  await page.keyboard.press('r');
  await expect(page.getByLabel('Tandai ragu-ragu')).toBeChecked();
  await tombol(page, 'Lewatkan Soal Ini').click();
  await expect(page.getByLabel('Tandai ragu-ragu')).not.toBeChecked();
  expect((await sesi(page)).ragu.slice(0, 3)).toEqual([true, true, false]);

  await page.reload();
  await expect(nomor(page, 3)).toBeVisible();
  if (isMobile) await tombol(page, 'Daftar soal').click();
  await expect(page.locator('.cat-hitung-ragu')).toHaveText('2 ragu-ragu');
  await tombol(page, 'Soal 1, dijawab B, ragu-ragu').click();
  await page.getByLabel('Tandai ragu-ragu').uncheck();
  await tombol(page, 'Selesai Ujian').click();
  await expect(page.getByRole('dialog')).toContainText('1 soal masih Anda tandai ragu-ragu');
  await tombol(page, 'Ya, saya sudah selesai').click();
  await expect(page.locator('.vonis')).toBeVisible();
  expect((await data(page)).riwayat[0].jawaban[0]).toBe(1); // tanda ragu tidak menghapus jawaban
});

test('kartu nilai: terlihat dulu, disimpan sebagai gambar, dan tidak menyebut data pribadi', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined }); });
  await mulai(page);
  await jawab(page, 1);
  await selesai(page);
  await tombol(page, 'Bagikan kartu nilai').click();
  const kartu = page.getByRole('dialog').getByRole('img');
  await expect(kartu).toBeVisible();
  expect(await kartu.getAttribute('aria-label')).toMatch(/^Kartu nilai Tes singkat: \d+ dari 110\. (Lolos|Belum lolos) nilai minimal \(perkiraan\)\.$/);
  const unduhan = page.waitForEvent('download');
  await tombol(page, 'Simpan gambar').click();
  const berkas = await unduhan;
  expect(berkas.suggestedFilename()).toBe('lolosin-tes-singkat.png');
  expect([...(await readFile(await berkas.path())).subarray(1, 4)]).toEqual([...Buffer.from('PNG')]);
});

test('mode kontras tinggi: jawaban terpilih dan soal yang sudah dijawab tetap terlihat', async ({ page, isMobile }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await mulai(page);
  const latar = (l) => l.evaluate((el) => getComputedStyle(el).backgroundColor);
  await pilih(page, 1);
  const bulatan = page.locator('.bulatan');
  expect(await latar(bulatan.nth(1))).not.toBe(await latar(bulatan.nth(0)));
  await tombol(page, 'Simpan dan Lanjutkan').click();
  if (isMobile) await tombol(page, 'Daftar soal').click();
  const kotak = page.locator('.cat-nomor button');
  expect(await latar(kotak.nth(0))).not.toBe(await latar(kotak.nth(1)));
});

test('jawaban dan posisi soal bertahan sesudah halaman dimuat ulang', async ({ page }) => {
  await mulai(page);
  await jawab(page, 1);
  await jawab(page, 2);
  const sebelum = await sesi(page);
  await page.reload();
  await expect(nomor(page, 3)).toBeVisible();
  const sesudah = await sesi(page);
  expect(sesudah.id).toBe(sebelum.id);
  expect(sesudah.mulai).toBe(sebelum.mulai);
  expect(sesudah.jawaban.slice(0, 3)).toEqual([1, 2, null]);

  await page.goto('/#/');
  await page.getByRole('link', { name: 'Lanjutkan ujian' }).click();
  await expect(nomor(page, 3)).toBeVisible();
});

test('waktu habis saat ujian terbuka: dinilai otomatis', async ({ page }) => {
  await page.clock.install();
  await mulai(page);
  await jawab(page, 0);
  await page.clock.fastForward('21:00');
  await expect(page.locator('.vonis')).toBeVisible();
  const [r] = (await data(page)).riwayat;
  expect(r.habis).toBe(true);
  expect(r.jawaban.filter((j) => j !== null)).toHaveLength(1);
});

test('waktu habis saat halaman tertutup: dinilai ketika dibuka lagi', async ({ page }) => {
  await mulai(page);
  await jawab(page, 0);
  await page.goto('about:blank');
  await page.clock.install({ time: Date.now() + 60 * 60_000 });
  await page.goto('/');
  await expect(page.locator('.vonis')).toBeVisible();
  expect((await data(page)).riwayat).toHaveLength(1);
});

test('luring: ujian penuh dan latihan bisa dimulai tanpa jaringan', async ({ page, context }) => {
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await mulai(page, 'paket-11');
  await jawab(page, 3);
  expect((await sesi(page)).jawaban[0]).toBe(3);
  await page.goto('/#/latihan/fokus/matriks');
  await expect(page.getByRole('heading', { name: 'Soal 1 dari 10' })).toBeVisible();
});

test('jaringan putus sebelum soal terambil: ada pesan, waktu belum berjalan, dan bisa dicoba lagi', async ({ page }) => {
  let putus = true;
  await page.route('**/soal/*.json', (r) => (putus ? r.abort() : r.continue()));
  await page.goto('/#/mulai/paket-2');
  await tombol(page, 'Mulai Ujian').click();
  await expect(page.getByText('Soal belum bisa dimuat')).toBeVisible();
  expect(await sesi(page)).toBeNull();
  putus = false;
  await tombol(page, 'Mulai Ujian').click();
  await expect(nomor(page, 1)).toBeVisible();
});

test('latihan: jawaban langsung dibahas, yang salah bisa langsung diulang', async ({ page }) => {
  await page.goto('/#/latihan');
  await page.getByRole('link', { name: /\(TIU\)/ }).click();
  await page.getByRole('link', { name: /Deret angka/ }).click();
  await page.getByRole('link', { name: 'Latihan 10 soal topik ini' }).click();
  let salah = 0;
  for (let i = 1; i <= 10; i++) {
    await expect(page.getByRole('heading', { name: `Soal ${i} dari 10` })).toBeVisible();
    await pilih(page, 0);
    await tombol(page, 'Periksa jawaban').click();
    await expect(page.locator('.pembahasan')).toBeVisible();
    if (await page.locator('.putusan-tidak').count()) salah += 1;
    await tombol(page, i < 10 ? 'Soal berikutnya' : 'Lihat hasil latihan').click();
  }
  await expect(page.locator('#isi')).toContainText(`${10 - salah} dari 10 soal sudah tepat`);
  expect(salah).toBeGreaterThan(0);
  expect(Object.keys((await data(page)).ulang)).toHaveLength(salah);
  await page.getByRole('link', { name: `Ulangi soal yang salah (${salah})` }).click();
  await expect(page.getByRole('heading', { name: `Soal 1 dari ${salah}` })).toBeVisible();
});

test('saran AI: tidak ada yang dikirim sebelum diminta, dan kegagalannya dijelaskan', async ({ page }) => {
  const kiriman = [];
  page.on('request', (r) => { if (r.url().includes('/api/')) kiriman.push(r.postData()); });
  await mulai(page);
  await jawab(page, 0);
  await selesai(page);
  expect(kiriman).toHaveLength(0);
  await tombol(page, 'Minta saran AI').click();
  await expect(page.getByRole('alert')).toContainText('Saran AI belum tersedia');
  expect(kiriman).toHaveLength(1);
  expect(kiriman[0]).not.toMatch(/P\d+-T/);
  await expect(page.getByRole('heading', { name: 'Pelajari ini dulu' })).toBeVisible();
});

test('beranda di tab lain ikut berganti saat ujian dimulai dan selesai', async ({ page, context }) => {
  const lain = await context.newPage();
  await lain.goto('/#/');
  await expect(lain.getByRole('link', { name: 'Mulai ujian Paket 1' })).toBeVisible();
  await mulai(page);
  await expect(lain.getByRole('link', { name: 'Lanjutkan ujian' })).toBeVisible();
  await jawab(page, 0);
  await selesai(page);
  await expect(lain.getByRole('link', { name: 'Lanjutkan ujian' })).toHaveCount(0);
});

test('cadangan: disimpan ke berkas, dihapus, lalu diambil lagi', async ({ page }) => {
  await mulai(page);
  await jawab(page, 0);
  await selesai(page);
  await page.getByLabel('Catatan Anda').fill('rumus deret');
  await page.goto('/#/pengaturan');
  const unduhan = page.waitForEvent('download');
  await tombol(page, 'Simpan cadangan ke berkas').click();
  const berkas = await (await unduhan).path();
  expect(await readFile(berkas, 'utf8')).toContain('rumus deret');

  await tombol(page, 'Hapus semua data saya').click();
  await page.keyboard.press('Enter'); // fokus awal di "Batal"
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect((await data(page)).riwayat).toHaveLength(1);
  await tombol(page, 'Hapus semua data saya').click();
  await tombol(page, 'Hapus semua').click();
  await expect(page.getByText('Semua data sudah dihapus.')).toBeVisible();
  await page.goto('/#/pengaturan');
  await page.locator('#berkas').setInputFiles({ name: 'lolosin.json', mimeType: 'application/json', buffer: await readFile(berkas) });
  await tombol(page, 'Ambil data').click();
  await expect(page.getByText('Data dari cadangan sudah masuk.')).toBeVisible();
  const d = await data(page);
  expect([d.riwayat.length, d.catatan[0].tulisan]).toEqual([1, 'rumus deret']);
});

test('data dari versi lama tetap terbaca, dan alamat catatan lama dialihkan', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.length) return;
    localStorage.setItem('lolosin:data', JSON.stringify({
      versi: 1, profil: { nama: 'x', formasi: 'umum', target: 420, tanggalSkd: '2027-02-02' }, setelan: { ai: true, ketat: true, tema: 'gelap' },
      catatan: [{ id: 'c1', dibuat: 1, judul: 'Rumus', tulisan: 'catatan versi lama', centang: {}, analisa: null }],
    }));
  });
  await page.goto('/#/catatan');
  await expect(page).toHaveURL(/#\/riwayat$/);
  await page.getByText(/^Rumus/).click();
  await expect(page.getByText('catatan versi lama')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'gelap');
});

const HALAMAN = ['', 'mulai/paket-1', 'mulai/kilat', 'latihan', 'latihan/TKP', 'latihan/fokus/serial', 'latihan/ulang', 'latihan/hari-ini', 'riwayat', 'materi/deret', 'pengaturan', 'info',
  'tentang', 'metodologi', 'perubahan', 'privasi', 'ketentuan', 'kontak', 'dukung'];
for (const rute of HALAMAN) {
  test(`halaman "${rute || 'beranda'}" terbuka dan tidak melebar, juga di layar sempit dengan huruf terbesar`, async ({ page }) => {
    // clientWidth, bukan innerWidth: di ponsel innerWidth ikut melebar bersama isi yang meluber.
    const lebih = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.goto(`/#/${rute}`);
    await expect(page.locator('#isi h1').first()).toBeVisible();
    await expect(page.locator('#isi')).not.toContainText('gagal dimuat');
    expect(await lebih()).toBeLessThanOrEqual(0);
    await page.evaluate(() => localStorage.setItem('lolosin:data', JSON.stringify({ setelan: { huruf: 3 } })));
    await page.setViewportSize({ width: 320, height: 640 });
    await page.reload();
    await expect(page.locator('#isi h1').first()).toBeVisible();
    expect(await lebih()).toBeLessThanOrEqual(0);
  });
}

test('sasaran ketuk cukup besar untuk jari', async ({ page }) => {
  await page.goto('/');
  for (const rute of ['', 'latihan', 'pengaturan', 'mulai/kilat']) {
    await page.goto(`/#/${rute}`);
    await expect(page.locator('#isi h1').first()).toBeVisible();
    const kecil = await page.evaluate(() => [...document.querySelectorAll('.tombol, .pilihan a, .lembar a, .menu a')]
      .map((e) => ({ teks: e.textContent.trim().slice(0, 30), k: e.getBoundingClientRect() }))
      .filter(({ k }) => k.width && (k.height < 44 || k.width < 44)).map(({ teks, k }) => `${teks} ${Math.round(k.width)}x${Math.round(k.height)}`));
    expect(kecil, rute).toEqual([]);
  }
});
