import { defineConfig, devices } from '@playwright/test';

const PORT = 8788;
// 127.0.0.1, bukan localhost: pekerja layanan sengaja tidak dipasang di localhost (lihat app.js).
const ALAMAT = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: ALAMAT,
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    trace: 'retain-on-failure',
    // Tanpa ini Chromium mati di lingkungan yang menutup /proc, seperti sandbox agen di VPS.
    launchOptions: { args: ['--no-zygote', '--in-process-gpu'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'ponsel', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // --local: tanpa login Cloudflare dan tanpa memanggil Workers AI.
    command: `npx wrangler dev --local --ip 127.0.0.1 --port ${PORT}`,
    url: ALAMAT,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
