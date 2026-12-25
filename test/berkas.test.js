import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { susun } from '../alat/versi.mjs';
import worker from '../worker/index.js';

const AKAR = fileURLToPath(new URL('../', import.meta.url));
const baca = (f) => readFileSync(AKAR + f, 'utf8');
const skrip = readdirSync(`${AKAR}public/js`, { recursive: true }).map(String).filter((f) => f.endsWith('.js')).map((f) => `public/js/${f.replaceAll('\\', '/')}`);

test('daftar berkas dan versi di sw.js terkini (perbaiki dengan: node alat/versi.mjs)', () => {
  const { alamat, terkini } = susun();
  assert.equal(terkini, true);
  for (const a of alamat) assert.ok(existsSync(`${AKAR}public${a === '/' ? '/index.html' : a}`), a);
  assert.ok(alamat.includes('/') && alamat.includes('/js/app.js') && !alamat.includes('/404.html'));
});

test('semua impor menunjuk ke berkas yang ada dan tidak keluar dari proyek', () => {
  for (const f of skrip) {
    for (const [, alamat] of baca(f).matchAll(/^(?:import|export)\b[^'"]*?from\s+['"]([^'"]+)['"]/gm)) {
      assert.match(alamat, /^\.{1,2}\//, `${f}: ${alamat}`);
      assert.ok(existsSync(fileURLToPath(new URL(alamat, `file://${AKAR}${f}`))), `${f}: ${alamat}`);
    }
  }
});

test('tidak ada HTML mentah atau evaluasi kode di aplikasi', () => {
  for (const f of skrip) assert.doesNotMatch(baca(f), /\.innerHTML|\.outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function/, f);
  for (const f of ['public/index.html', 'public/404.html']) {
    assert.doesNotMatch(baca(f), /<script(?![^>]*\bsrc=)|<style|\sstyle=|\son\w+=/, `${f} harus lolos CSP tanpa inline`);
    assert.doesNotMatch(baca(f), /(?:src|href)="https?:/, `${f} tidak memuat sumber luar`);
  }
});

test('CSP di _headers sama dengan CSP di Worker', async () => {
  const res = await worker.fetch(new Request('https://lolosin.contoh/'), { ASSETS: { fetch: async () => new Response('') } });
  const headers = baca('public/_headers');
  for (const k of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy', 'Cross-Origin-Opener-Policy', 'Strict-Transport-Security']) {
    assert.ok(headers.includes(`${k}: ${res.headers.get(k)}`), k);
  }
});

test('Worker satu berkas tanpa impor dan di bawah 11 KB', () => {
  const isi = baca('worker/index.js');
  assert.doesNotMatch(isi, /^\s*import\b/m);
  assert.ok(Buffer.byteLength(isi) < 11264);
});

test('penafian bukan aplikasi resmi tampil di halaman, layar ujian, dan manifes', () => {
  for (const f of ['public/index.html', 'public/manifest.webmanifest', 'public/js/tampilan/kerangka.js', 'public/js/tampilan/ujian.js', 'public/js/tampilan/info.js']) {
    assert.match(baca(f), /bukan aplikasi resmi BKN/i, f);
  }
});
