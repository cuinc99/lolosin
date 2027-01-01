// Menggambar public/ikon/bagikan.png (1200 x 630), gambar yang muncul saat tautan Lolosin dibagikan.
// Jalankan hanya bila tulisannya berubah: node alat/gambar-bagikan.mjs
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { JUMLAH_BANK } from '../public/js/bank.js';
import { PEMILIK } from '../public/js/pemilik.js';
import { JUMLAH_PAKET } from '../public/js/skd.js';

const huruf = readFileSync(new URL('../public/huruf/atkinson-next.woff2', import.meta.url)).toString('base64');
const garis = Array.from({ length: 9 }, () => '<i></i>').join('');
const bulatan = [['A', 0], ['B', 0], ['C', 1], ['D', 0], ['E', 0]].map(([x, isi]) => `<b class="${isi ? 'isi' : ''}">${x}</b>`).join('');
const isi = `<style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${huruf}) format('woff2');font-weight:200 800}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#3247b0;font-family:A,sans-serif;color:#1d2130;padding:48px}
main{position:relative;height:100%;background:#fff;border-radius:36px;padding:52px 64px 0 110px}
.tepi{position:absolute;left:0;top:44px;display:grid;gap:36px}.tepi i{width:30px;height:16px;background:#262a38}
.merek{font-size:44px;font-weight:750;color:#3247b0}
h1{font-size:82px;line-height:1.08;font-weight:750;letter-spacing:-.01em;margin:26px 0 22px;max-width:920px}
p{font-size:36px;color:#454c61;font-weight:500}
.baris{display:flex;gap:18px;position:absolute;right:64px;top:52px}
.baris b{width:60px;height:60px;border-radius:50%;border:4px solid #3247b0;color:#3247b0;display:grid;place-items:center;font-size:30px;font-weight:700}
.baris .isi{background:#262a38;border-color:#262a38;color:#fff}
.kaki{position:absolute;left:110px;right:64px;bottom:44px;display:flex;justify-content:space-between;align-items:center}
.alamat{background:#ffc93c;border-radius:16px;padding:12px 26px;font-size:34px;font-weight:700}
.kaki small{font-size:26px;color:#545b70}
</style><main><div class="tepi">${garis}</div><div class="merek">Lolosin</div><div class="baris">${bulatan}</div>
<h1>Latihan tes SKD CPNS, gratis tanpa akun</h1>
<p>${JUMLAH_PAKET} paket ujian, ${JUMLAH_BANK.toLocaleString('id-ID')} soal dengan pembahasan</p>
<div class="kaki"><span class="alamat">${PEMILIK.situs}</span><small>Simulasi latihan, bukan aplikasi resmi BKN</small></div></main>`;

// Argumen yang sama dengan playwright.config.js: tanpa ini Chromium mati di sandbox agen.
const peramban = await chromium.launch({ args: ['--no-zygote', '--in-process-gpu'] });
const halaman = await peramban.newPage({ viewport: { width: 1200, height: 630 } });
await halaman.setContent(isi);
await halaman.evaluate(() => document.fonts.ready);
await halaman.screenshot({ path: 'public/ikon/bagikan.png' });
await peramban.close();
