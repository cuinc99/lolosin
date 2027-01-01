// Menyalin soal tanpa kunci, bobot, pembahasan, dan id ke folder di luar proyek, supaya model lain menjawabnya buta.
//   node alat/uji-buta/siapkan.mjs <folder tujuan> <gelombang> [--gambar] [subtes ...]
// Yang disalin hanya soal aktif yang isinya belum pernah diuji (lihat laporan/uji-buta/peta.json).
// Nomor urutnya diacak lintas paket. Peta nomor ke id dan sidik isinya tetap di proyek, tidak ikut ke folder tujuan.
// --gambar: soal figural sebagai lembar PNG, tiga soal per lembar (memakai Chromium milik Playwright).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { URUTAN_SUBTES } from '../../public/js/skd.js';
import { SEMUA_PAKET, soalPaket } from '../../public/js/bank.js';
import { bacaBank, sidikSoal } from '../bank-berkas.mjs';
import { gambarLembar, soalPolos } from './lembar.mjs';

const [tujuan, gelombang, ...sisa] = process.argv.slice(2);
if (!tujuan || !gelombang) throw new Error('Sebutkan folder tujuan di luar proyek dan nama gelombangnya.');
const gambar = sisa.includes('--gambar');
const dipilih = sisa.filter((x) => !x.startsWith('--'));
const PER_BERKAS = 300;
const PETA = 'laporan/uji-buta/peta.json';

let benih = 20270102;
const acak = () => { benih = (benih * 1664525 + 1013904223) % 4294967296; return benih / 4294967296; };
const kocok = (x) => { const a = [...x]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

mkdirSync(`${tujuan}/jawab`, { recursive: true });
/** @type {Record<string, [string, string][]>} */
const peta = existsSync(PETA) ? JSON.parse(readFileSync(PETA, 'utf8')) : {};
const teruji = new Set(Object.values(peta).flat().map(([id, sidik]) => `${id} ${sidik}`));
const aktif = new Set(SEMUA_PAKET.flatMap(soalPaket));
const perlu = bacaBank().filter((q) => aktif.has(q.id) && Boolean(q.figural) === gambar && !teruji.has(`${q.id} ${sidikSoal(q)}`));
const catat = (nama, isi) => { peta[nama] = isi.map((q) => [q.id, sidikSoal(q)]); console.log(nama, isi.length); };

if (gambar) {
  const nama = `gambar-${gelombang}a`;
  const soal = kocok(perlu);
  await gambarLembar(soal.map((q, i) => ({ n: i + 1, q })), `${tujuan}/${nama}`);
  catat(nama, soal);
} else {
  for (const subtes of URUTAN_SUBTES.filter((s) => !dipilih.length || dipilih.includes(s))) {
    const soal = kocok(perlu.filter((q) => q.subtes === subtes));
    const bagian = Math.ceil(soal.length / PER_BERKAS);
    for (let b = 0; b < bagian; b++) {
      const isi = soal.slice(Math.floor((b * soal.length) / bagian), Math.floor(((b + 1) * soal.length) / bagian));
      const nama = `${subtes.toLowerCase()}-${gelombang}${'abcdef'[b]}`;
      writeFileSync(`${tujuan}/${nama}.txt`, `${isi.map((q, i) => soalPolos(i + 1, q)).join('\n\n')}\n`);
      catat(nama, isi);
    }
  }
}
writeFileSync(PETA, `{\n${Object.entries(peta).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
