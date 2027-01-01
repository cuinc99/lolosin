// Menulis daftar berkas dan sidik isinya ke public/sw.js. Jalankan sebelum setiap rilis:
//   node alat/versi.mjs          menulis
//   node alat/versi.mjs --cek    hanya memeriksa (keluar dengan kode 1 bila usang)
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PUBLIK = fileURLToPath(new URL('../public/', import.meta.url));
// Halaman statis dan gambar untuk berbagi hanya dibuka dari luar aplikasi, jadi tidak ikut disimpan untuk luring.
const LEWATI = (f) => ['sw.js', '_headers', '404.html', 'robots.txt', 'sitemap.xml', 'ikon/bagikan.png'].includes(f) || f.startsWith('panduan/');

export function susun(isiSw = readFileSync(`${PUBLIK}sw.js`, 'utf8')) {
  const berkas = readdirSync(PUBLIK, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => `${d.parentPath}/${d.name}`.replaceAll('\\', '/').replace(/\/{2,}/g, '/').slice(PUBLIK.length))
    .filter((f) => !LEWATI(f))
    .sort();
  const sidik = createHash('sha256');
  for (const f of berkas) sidik.update(f).update('\0').update(readFileSync(PUBLIK + f)).update('\0');
  // Logika sw.js sendiri ikut dihitung, tanpa dua baris yang ditulis skrip ini.
  sidik.update(isiSw.replace(/^const (VERSI|BERKAS) = .*$/gm, ''));
  const versi = sidik.digest('hex').slice(0, 12);
  const alamat = berkas.map((f) => (f === 'index.html' ? '/' : `/${f}`));
  const sw = isiSw
    .replace(/^const VERSI = .*$/m, `const VERSI = '${versi}';`)
    .replace(/^const BERKAS = .*$/m, `const BERKAS = ${JSON.stringify(alamat)};`);
  return { versi, alamat, sw, terkini: sw === isiSw };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { versi, alamat, sw, terkini } = susun();
  if (process.argv.includes('--cek')) {
    console.log(terkini ? `sw.js terkini (${versi})` : 'sw.js usang, jalankan: node alat/versi.mjs');
    process.exit(terkini ? 0 : 1);
  }
  if (!terkini) writeFileSync(`${PUBLIK}sw.js`, sw);
  console.log(`versi ${versi}, ${alamat.length} berkas${terkini ? ' (tidak berubah)' : ''}`);
}
