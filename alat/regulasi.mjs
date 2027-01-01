// Menulis laporan/regulasi.md: soal yang perlu dibaca ulang bila sebuah peraturan berubah.
//   node alat/regulasi.mjs
// Sumbernya kolom `rujukan`, teks, dan pembahasan soal yang sedang dipakai.
import { writeFileSync } from 'node:fs';
import { SEMUA_PAKET, soalPaket } from '../public/js/bank.js';
import { bacaBank } from './bank-berkas.mjs';

/** Keadaan yang diketahui per tanggal di bawah. Perbarui sesudah memeriksa peraturan.go.id. */
const DIPERIKSA = '2 Januari 2027';
const CATATAN = {
  'UU 20/2023': 'ASN. Pantau revisinya dan peraturan pelaksana yang baru. Kabar revisi ada, tetapi pengesahannya tidak ditemukan.',
  'UU 23/2019': 'Pengelolaan sumber daya nasional untuk pertahanan. Kabar revisi ada pada 2026, tetapi pengesahannya tidak ditemukan.',
  'PP 94/2021': 'Disiplin PNS. Dapat diganti bila peraturan pelaksana UU ASN yang baru terbit.',
  'UU 12/2011': 'Pembentukan peraturan. Sudah diubah UU 15/2019, UU 13/2022, dan UU 1/2026 (yang terakhir mengubah Pasal 15).',
  'UU 13/2022': 'Perubahan kedua UU 12/2011. Baca bersama UU 1/2026.',
  'UU 31/1999': 'Tipikor. Sejak 2 Januari 2026 beberapa pasalnya digantikan KUHP baru (UU 1/2023); sebut nomor pasal hanya sesudah diperiksa.',
  'UU 20/2001': 'Perubahan UU Tipikor. Sejak 2 Januari 2026 Pasal 5, 11, dan 13 digantikan KUHP baru.',
  'UU 1/2023': 'KUHP baru, berlaku sejak 2 Januari 2026.',
  'UU 19/2019': 'KPK. Tugas dan susunannya sering dipersoalkan di MK.',
  'Peraturan KPK 2/2019': 'Pelaporan gratifikasi. Diubah Peraturan KPK 1/2026.',
  'UU 23/2014': 'Pemerintahan daerah. Sering diubah lewat undang-undang lain.',
  'UU 24/2009': 'Bendera, bahasa, lambang negara, dan lagu kebangsaan. Pelaksana bahasanya Perpres 63/2019.',
  'UU 3/2022': 'Ibu Kota Negara, diubah UU 21/2023. Pemindahan ditetapkan dengan keputusan presiden.',
  'UU 2/2024': 'Daerah Khusus Jakarta.',
  'UU 21/2025': 'Pengelolaan ruang udara.',
  'UUD 1945': 'Hanya berubah lewat amendemen MPR.',
};
const POLA = /(Undang-Undang|UU|Peraturan Pemerintah|PP|Peraturan Presiden|Perpres|Peraturan KPK|PermenPANRB|Keputusan Presiden|Keppres|Peraturan BKN|TAP MPR|Ketetapan MPR)\s+(?:(?:RI|Republik Indonesia)\s+)?(?:No(?:mor|\.)\s*)?([IVXLCM]+\/MPR\w*|\d+)\s*(?:Tahun|\/)\s*(\d{4})/g;
const SINGKAT = { 'Undang-Undang': 'UU', 'Peraturan Pemerintah': 'PP', 'Peraturan Presiden': 'Perpres', 'Keputusan Presiden': 'Keppres', 'Ketetapan MPR': 'TAP MPR' };

const aktif = new Set(SEMUA_PAKET.flatMap(soalPaket));
const soal = bacaBank().filter((q) => aktif.has(q.id));
/** @type {Map<string, string[]>} */
const peta = new Map();
for (const q of soal) {
  const teks = [q.rujukan, q.teks, q.pembahasan, ...q.opsi].filter(Boolean).join(' ; ');
  const ada = new Set([...teks.matchAll(POLA)].map(([, jenis, nomor, tahun]) => `${SINGKAT[jenis] ?? jenis} ${nomor}/${tahun}`));
  if (/UUD/.test(q.rujukan ?? '')) ada.add('UUD 1945');
  for (const r of ada) peta.set(r, [...(peta.get(r) ?? []), q.id]);
}
const urut = [...peta].sort(([a, x], [b, y]) => Number(b in CATATAN) - Number(a in CATATAN) || y.length - x.length || a.localeCompare(b));
const twk = soal.filter((q) => q.subtes === 'TWK');
const isi = `# Soal per regulasi

Ditulis oleh \`node alat/regulasi.mjs\`, jangan disunting. Keadaan peraturan diperiksa pada ${DIPERIKSA}.

Bila sebuah peraturan berubah: baca ulang semua soal di barisnya, betulkan yang terdampak, catat di
\`public/data/koreksi.json\`, lalu jalankan \`npm run cek\` dan uji ulang soalnya (lihat \`laporan/akurasi.md\`).

${twk.filter((q) => q.rujukan).length} dari ${twk.length} soal TWK punya rujukan. Sisanya soal bacaan dan penerapan nilai yang jawabannya ada di teks soal.

## Yang perlu dipantau

| Peraturan | Soal | Catatan | Nomor soal |
|---|---|---|---|
${urut.filter(([r]) => r in CATATAN).map(([r, id]) => `| ${r} | ${id.length} | ${CATATAN[r]} | ${id.join(', ')} |`).join('\n')}

## Lainnya

| Peraturan | Soal | Nomor soal |
|---|---|---|
${urut.filter(([r]) => !(r in CATATAN)).map(([r, id]) => `| ${r} | ${id.length} | ${id.join(', ')} |`).join('\n')}
`;
writeFileSync(new URL('../laporan/regulasi.md', import.meta.url), isi);
console.log(`${peta.size} peraturan di ${new Set([...peta.values()].flat()).size} soal`);
