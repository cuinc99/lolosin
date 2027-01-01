// Menggambar soal figural sebagai lembar PNG, tiga soal per lembar, supaya dijawab dari gambarnya (memakai Chromium milik Playwright).
import { mkdirSync } from 'node:fs';
import { svgOpsi, svgPokok } from '../../public/js/figural.js';

const GAYA = 'body{font:18px sans-serif;margin:16px;background:#fff}section{border-bottom:3px solid #000;padding:8px 0 14px}h2{margin:0}p{margin:6px 0}.pokok svg{height:150px;width:auto;max-width:1000px}.opsi{display:flex;gap:34px;margin-top:10px}figure{margin:0;text-align:center}figure svg{width:120px;height:120px;display:block}';

/** @param {{ n: number, q: any }[]} soal @param {string} folder */
export async function gambarLembar(soal, folder) {
  const { chromium } = await import('@playwright/test');
  mkdirSync(folder, { recursive: true });
  // Argumen yang sama dengan playwright.config.js: tanpa ini Chromium mati di sandbox agen.
  const peramban = await chromium.launch({ args: ['--no-zygote', '--in-process-gpu'] });
  const halaman = await peramban.newPage({ viewport: { width: 1100, height: 800 }, deviceScaleFactor: 1.4 });
  for (let i = 0; i < soal.length; i += 3) {
    const isi = soal.slice(i, i + 3).map(({ n, q }) => `<section><h2>Soal ${n}</h2><p>${q.teks.replaceAll('<', '&lt;')}</p><div class="pokok">${svgPokok(q.figural)}</div>
      <div class="opsi">${q.figural.opsi.map((o, j) => `<figure>${svgOpsi(o)}<b>${'ABCDE'[j]}</b></figure>`).join('')}</div></section>`).join('');
    await halaman.setContent(`<style>${GAYA}</style>${isi}`);
    await halaman.screenshot({ path: `${folder}/lembar-${String(i / 3 + 1).padStart(2, '0')}.png`, fullPage: true });
  }
  await peramban.close();
}

/** Soal tanpa kunci, sebagai teks. @param {number} n @param {any} q */
export const soalPolos = (n, q) => [`### ${n}`, q.teks, ...(q.tabel ?? []).map((r) => r.join(' | ')), ...q.opsi.map((o, k) => `${'ABCDE'[k]}. ${o}`)].join('\n');
