// Menulis halaman statis untuk mesin pencari dan orang yang membuka tautan tanpa JavaScript:
// public/panduan/*.html dan public/sitemap.xml. Isinya diambil dari data yang sama dengan aplikasi,
// jadi jangan menyunting hasilnya dengan tangan.
//   node alat/halaman.mjs          menulis
//   node alat/halaman.mjs --cek    hanya memeriksa (keluar dengan kode 1 bila usang)
// Aplikasinya sendiri memakai alamat "#/", yang tidak dianggap halaman terpisah oleh mesin pencari.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { JUMLAH_BANK } from '../public/js/bank.js';
import { MATERI } from '../public/js/materi.js';
import { PEMILIK } from '../public/js/pemilik.js';
import { FORMASI, SUBTES, SUBTOPIK, URUTAN_SUBTES, subtopikDari } from '../public/js/skd.js';
import { HARI_TES, JADWAL_SELEKSI, KEPMEN } from '../public/js/tampilan/info.js';

const PUBLIK = fileURLToPath(new URL('../public/', import.meta.url));
const ASAL = `https://${PEMILIK.situs}`;
const aman = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const daftar = (isi) => `<ul>\n${isi.map((x) => `        <li>${x}</li>`).join('\n')}\n      </ul>`;

/** @param {{ alamat: string, judul: string, uraian: string, isi: string }} p */
const halaman = ({ alamat, judul, uraian, isi }) => `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${aman(judul)} | Lolosin</title>
  <meta name="description" content="${aman(uraian)}">
  <meta name="theme-color" content="#3247b0">
  <link rel="canonical" href="${ASAL}${alamat}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Lolosin">
  <meta property="og:locale" content="id_ID">
  <meta property="og:title" content="${aman(judul)}">
  <meta property="og:description" content="${aman(uraian)}">
  <meta property="og:url" content="${ASAL}${alamat}">
  <meta property="og:image" content="${ASAL}/ikon/bagikan.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Lolosin, latihan tes SKD CPNS gratis tanpa akun">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/ikon/ikon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/ikon/ikon-180.png">
  <script src="/js/tema.js"></script>
  <link rel="stylesheet" href="/css/gaya.css">
</head>
<body>
  <a class="lompat" href="#isi">Langsung ke isi</a>
  <header class="kepala">
    <a class="merek" href="/"><img src="/ikon/ikon.svg" alt="" width="32" height="32">Lolosin</a>
  </header>
  <main id="isi" tabindex="-1">
    <div class="halaman">
${isi}
    </div>
  </main>
  <footer class="kaki">
    <p>Lolosin adalah simulasi latihan, bukan aplikasi resmi BKN. Soal disusun sendiri dari kisi-kisi dan pola tes tahun-tahun sebelumnya, bukan bocoran.</p>
    <nav class="kaki-tautan" aria-label="Panduan">
      <a href="/panduan/">Panduan tes SKD</a>
${URUTAN_SUBTES.map((s) => `      <a href="/panduan/${s.toLowerCase()}">Materi ${s}</a>`).join('\n')}
      <a href="/">Latihan soal</a>
    </nav>
  </footer>
</body>
</html>
`;

const ajakan = (teks) => `      <p><a class="tombol tombol-utama tombol-besar" href="/">${aman(teks)}</a></p>`;

function panduan() {
  const isi = `      <h1>Panduan tes SKD CPNS 2026</h1>
      <p class="pengantar">SKD adalah tes pertama dalam seleksi CPNS. Isinya ${JUMLAH_BANK / 20} soal dalam 100 menit, dikerjakan di komputer, dan nilainya langsung keluar.</p>
      <section class="bagian"><h2>Isi tes</h2>
      ${daftar([
    ...URUTAN_SUBTES.map((s) => `<a href="/panduan/${s.toLowerCase()}"><b>${aman(SUBTES[s].nama)} (${s})</b></a>, ${SUBTES[s].jumlah} soal. ${aman(SUBTES[s].uraian)}.`),
    'TWK dan TIU: benar 5 poin, salah atau kosong 0. TKP: 1 sampai 5 poin menurut pilihan, kosong 0. Tidak ada nilai minus.',
    'Penyandang disabilitas sensorik netra yang melamar formasi khusus disabilitas mendapat waktu 130 menit.',
  ])}</section>
      <section class="bagian"><h2>Nilai minimal supaya lolos</h2>
      <p>Disebut juga nilai ambang batas atau passing grade. Setelah lolos, peserta masih diperingkat: yang lanjut ke tahap berikutnya paling banyak tiga kali jumlah formasi.</p>
      <div class="gulir"><table>
        <thead><tr><th>Jenis formasi</th>${URUTAN_SUBTES.map((s) => `<th class="angka">${s}</th>`).join('')}<th class="angka">Jumlah</th></tr></thead>
        <tbody>
${Object.values(FORMASI).map((f) => `          <tr><td>${aman(f.nama)}</td>${f.ambang ? [...URUTAN_SUBTES, 'total'].map((k) => `<td class="angka">${f.ambang[k] ?? '–'}</td>`).join('') : '<td colspan="4">Tidak ada angka tetap</td>'}</tr>`).join('\n')}
        </tbody>
      </table></div>
      <p class="kecil redup">Tanda – berarti tidak diatur tersendiri untuk formasi itu.</p></section>
      <section class="bagian"><h2>Jadwal seleksi CPNS 2026</h2>
      ${daftar(JADWAL_SELEKSI.map(([a, b]) => `<b>${aman(a)}:</b> ${aman(b)}`))}</section>
      <section class="bagian"><h2>Pada hari tes</h2>
      ${daftar(HARI_TES.map(aman))}</section>
${ajakan('Coba latihan soal gratis')}
      <p class="kecil redup">Sumber: <a href="${KEPMEN}" rel="noopener noreferrer">KepmenPANRB 674/2026</a>. Jadwal dapat berubah; pengumuman resmi BKN dan instansi selalu lebih berwenang.</p>`;
  return { alamat: '/panduan/', berkas: 'panduan/index.html', judul: 'Panduan tes SKD CPNS 2026: isi tes, nilai minimal, dan jadwal', uraian: 'Isi tes SKD CPNS 2026, nilai ambang batas TWK, TIU, dan TKP tiap formasi, jadwal seleksi, serta yang perlu dibawa pada hari tes.', isi };
}

function materi(s) {
  const topik = subtopikDari(s);
  const isi = `      <p class="kembali"><a href="/panduan/">Panduan tes SKD</a></p>
      <h1>Materi ${s} SKD CPNS 2026</h1>
      <p class="pengantar">${aman(SUBTES[s].nama)}: ${SUBTES[s].jumlah} soal, nilai paling tinggi ${SUBTES[s].maks}. ${aman(SUBTES[s].uraian)}.</p>
${topik.map((t) => `      <section class="kertas"><h2>${aman(SUBTOPIK[t].nama)}</h2>
      <p>${aman(MATERI[t].inti)}</p>
      ${daftar(MATERI[t].poin.map(aman))}
      <p class="kiat"><b>Kiat:</b> ${aman(MATERI[t].kiat)}</p>
      <p><a href="/#/latihan/fokus/${t}">Latihan 10 soal topik ini</a></p></section>`).join('\n')}
${ajakan('Coba tes lengkap gratis')}
      <p class="kecil redup">Ringkasan ini ditulis sendiri mengikuti kisi-kisi <a href="${KEPMEN}" rel="noopener noreferrer">KepmenPANRB 674/2026</a>.</p>`;
  const nama = topik.map((t) => SUBTOPIK[t].nama.replace(/ \(.*/, '').toLowerCase());
  return { alamat: `/panduan/${s.toLowerCase()}`, berkas: `panduan/${s.toLowerCase()}.html`, judul: `Materi ${s} SKD CPNS 2026: ringkasan dan kiat`, uraian: `Ringkasan materi ${SUBTES[s].nama} untuk SKD CPNS 2026: ${nama.slice(0, 4).join(', ')}, dan lainnya, lengkap dengan kiat menjawab.`, isi };
}

/** @returns {Record<string, string>} nama berkas di public/ dan isinya */
export function susunHalaman() {
  const semua = [panduan(), ...URUTAN_SUBTES.map(materi)];
  const peta = ['/', ...semua.map((x) => x.alamat)].map((a) => `  <url><loc>${ASAL}${a}</loc></url>`).join('\n');
  return {
    ...Object.fromEntries(semua.map((x) => [x.berkas, halaman(x)])),
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${peta}\n</urlset>\n`,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const usang = Object.entries(susunHalaman()).filter(([f, isi]) => !existsSync(PUBLIK + f) || readFileSync(PUBLIK + f, 'utf8') !== isi);
  if (process.argv.includes('--cek')) {
    if (usang.length) console.error(`Halaman statis usang: ${usang.map(([f]) => f).join(', ')}. Jalankan: node alat/halaman.mjs`);
    process.exit(usang.length ? 1 : 0);
  }
  mkdirSync(`${PUBLIK}panduan`, { recursive: true });
  for (const [f, isi] of usang) writeFileSync(PUBLIK + f, isi);
  console.log(`halaman statis: ${usang.length} berubah`);
}
