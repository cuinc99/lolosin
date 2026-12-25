// Menghitung isi bank soal per paket, subtes, dan subtopik. Hanya membaca.
import { readFile } from 'node:fs/promises';
import { JUMLAH_BANK, SEMUA_PAKET, aturPengambil, muatSoal, soalPaket } from '../public/js/bank.js';
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK, LABEL_OPSI } from '../public/js/skd.js';
import { opsiTerbaik } from '../public/js/penilaian.js';

aturPengambil(async (nama) => JSON.parse(await readFile(new URL(`../public/soal/${nama}`, import.meta.url), 'utf8')));
const peta = await muatSoal(SEMUA_PAKET.flatMap(soalPaket));
const semua = [...peta.values()].filter(Boolean);
const hitung = (f) => semua.filter(f).length;

for (const s of URUTAN_SUBTES) {
  console.log(`\n${s} (${SUBTES[s].nama}): ${hitung((q) => q.subtes === s)} soal`);
  for (const t of URUTAN_SUBTOPIK.filter((x) => SUBTOPIK[x].subtes === s)) {
    const milik = semua.filter((q) => q.subtopik === t);
    const tingkat = ['mudah', 'sedang', 'sulit'].map((k) => `${k} ${milik.filter((q) => q.tingkat === k).length}`).join(', ');
    const kurang = SEMUA_PAKET.filter((p) => milik.filter((q) => q.paket === p).length !== SUBTOPIK[t].jumlah);
    console.log(`  ${SUBTOPIK[t].nama.padEnd(30)} ${String(milik.length).padStart(4)}  (${tingkat})${kurang.length ? `  KURANG di paket ${kurang.join(', ')}` : ''}`);
  }
  const letak = [0, 0, 0, 0, 0];
  for (const q of semua) if (q.subtes === s) letak[opsiTerbaik(q)] += 1;
  console.log(`  Letak ${s === 'TKP' ? 'bobot 5' : 'kunci'}: ${letak.map((x, i) => `${LABEL_OPSI[i]} ${x}`).join('  ')}`);
}

const teks = semua.map((q) => q.teks + [...q.opsi].sort().join() + JSON.stringify(q.figural ?? ''));
const unik = new Set(teks).size;
const lengkap = semua.length === JUMLAH_BANK && unik === JUMLAH_BANK;
console.log(`\n${semua.length} soal dalam ${SEMUA_PAKET.length} paket, ${unik} di antaranya unik. ${lengkap ? 'Lengkap.' : 'BELUM LENGKAP.'}`);
process.exitCode = lengkap ? 0 : 1;
