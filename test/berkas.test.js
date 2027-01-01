import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { susun } from '../alat/versi.mjs';
import { susunHalaman } from '../alat/halaman.mjs';
import { bacaBank } from '../alat/bank-berkas.mjs';
import { PEMILIK } from '../public/js/pemilik.js';
import worker from '../worker/index.js';

const AKAR = fileURLToPath(new URL('../', import.meta.url));
const baca = (f) => readFileSync(AKAR + f, 'utf8');
const panduan = Object.keys(susunHalaman()).filter((f) => f.endsWith('.html')).map((f) => `public/${f}`);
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
  for (const f of ['public/index.html', 'public/404.html', ...panduan]) {
    assert.doesNotMatch(baca(f), /<script(?![^>]*\bsrc=)|<style|\sstyle=|\son\w+=/, `${f} harus lolos CSP tanpa inline`);
    assert.doesNotMatch(baca(f).replace(/<link rel="canonical"[^>]*>/, ''), /src="https?:|<link[^>]*href="https?:/, `${f} tidak memuat sumber luar`);
  }
});

test('halaman statis terkini, beralamat benar, dan gambarnya ada (perbaiki dengan: node alat/halaman.mjs)', () => {
  for (const [f, isi] of Object.entries(susunHalaman())) assert.equal(baca(`public/${f}`), isi, f);
  const asal = `https://${PEMILIK.situs}`;
  const peta = [...baca('public/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const kanonik = ['public/index.html', ...panduan].map((f) => baca(f).match(/<link rel="canonical" href="(.*?)">/)[1]);
  assert.deepEqual([...peta].sort(), [...kanonik].sort());
  assert.ok(baca('public/robots.txt').includes(`Sitemap: ${asal}/sitemap.xml`));
  for (const f of ['public/index.html', ...panduan]) {
    const gambar = baca(f).match(/og:image" content="(.*?)"/)[1];
    assert.ok(gambar.startsWith(asal) && existsSync(`${AKAR}public${gambar.slice(asal.length)}`), `${f}: ${gambar}`);
  }
});

test('CSP di _headers sama dengan CSP di Worker', async () => {
  const res = await worker.fetch(new Request('https://lolosin.contoh/'), { ASSETS: { fetch: async () => new Response('') } });
  const headers = baca('public/_headers');
  for (const k of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy', 'Cross-Origin-Opener-Policy', 'Strict-Transport-Security']) {
    assert.ok(headers.includes(`${k}: ${res.headers.get(k)}`), k);
  }
});

test('Worker satu berkas tanpa impor dan di bawah 13 KB', () => {
  const isi = baca('worker/index.js');
  assert.doesNotMatch(isi, /^\s*import\b/m);
  assert.ok(Buffer.byteLength(isi) < 13312);
});

test('penafian bukan aplikasi resmi tampil di halaman, layar ujian, dan manifes', () => {
  for (const f of ['public/index.html', ...panduan, 'public/manifest.webmanifest', 'public/js/tampilan/kerangka.js', 'public/js/tampilan/ujian.js', 'public/js/tampilan/info.js']) {
    assert.match(baca(f), /bukan aplikasi resmi BKN/i, f);
  }
});

test('log koreksi menunjuk soal yang ada, dengan istilah yang seragam, sekali per tanggal', () => {
  const daftar = JSON.parse(baca('public/data/koreksi.json'));
  const id = new Set(bacaBank().map((q) => q.id));
  for (const x of daftar) {
    assert.ok(id.has(x.id), x.id);
    assert.ok(x.ket && typeof x.kunci === 'boolean', x.id);
    for (const b of x.bagian) assert.ok(['kalimat soal', 'pilihan jawaban', 'pembahasan', 'rujukan', 'gambar', 'kunci', 'poin'].includes(b), `${x.id}: ${b}`);
  }
  assert.equal(new Set(daftar.map((x) => x.tanggal + x.id)).size, daftar.length);
});
