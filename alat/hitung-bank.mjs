// Menghitung isi bank soal per paket, subtes, dan subtopik. Hanya membaca.
import { muatBank } from '../public/js/bank.js';
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK, LABEL_OPSI } from '../public/js/skd.js';
import { opsiTerbaik } from '../public/js/penilaian.js';

const { semua, peta } = await muatBank();
const hitung = (f) => semua.filter(f).length;
const PAKET = [1, 2, 3];

console.log('Subtes  Paket 1  Paket 2  Paket 3  Jumlah');
for (const s of URUTAN_SUBTES) {
  const n = PAKET.map((p) => hitung((q) => q.paket === p && q.subtes === s));
  console.log(`${s}     ${n.map((x) => String(x).padStart(7)).join('  ')} ${String(n.reduce((a, b) => a + b)).padStart(7)}`);
}
console.log(`Total   ${PAKET.map((p) => String(hitung((q) => q.paket === p)).padStart(7)).join('  ')} ${String(semua.length).padStart(7)}\n`);

for (const s of URUTAN_SUBTOPIK) {
  const n = PAKET.map((p) => hitung((q) => q.paket === p && q.subtopik === s));
  console.log(`${SUBTOPIK[s].subtes} ${SUBTOPIK[s].nama.padEnd(28)} ${n.join(' / ')}${n.every((x) => x === SUBTOPIK[s].jumlah) ? '' : `  (seharusnya ${SUBTOPIK[s].jumlah})`}`);
}

console.log('\nLetak kunci (TKP: letak bobot 5)');
for (const s of URUTAN_SUBTES) {
  const n = [0, 0, 0, 0, 0];
  for (const q of semua) if (q.subtes === s) n[opsiTerbaik(q)] += 1;
  console.log(`${s}  ${n.map((x, i) => `${LABEL_OPSI[i]} ${x}`).join('  ')}`);
}

const teks = semua.map((q) => q.teks + JSON.stringify(q.figural ?? ''));
console.log(`\nId unik: ${peta.size} dari ${semua.length}. Pokok soal unik: ${new Set(teks).size} dari ${semua.length}.`);
const cukup = semua.length >= 330 && PAKET.every((p) => URUTAN_SUBTES.every((s) => hitung((q) => q.paket === p && q.subtes === s) === SUBTES[s].jumlah));
console.log(cukup ? 'Lengkap: 3 paket, masing-masing 30 TWK, 35 TIU, dan 45 TKP.' : 'BELUM LENGKAP.');
process.exitCode = cukup ? 0 : 1;
