// Status pemeriksaan tiap soal, disimpan terpisah dari soalnya: laporan/status-soal.json.
//   node alat/status.mjs                      menghitung ulang status dan public/js/mutu.js
//   node alat/status.mjs --cek                hanya memeriksa (keluar dengan kode 1 bila usang atau ada selisih yang belum ditinjau)
//   node alat/status.mjs --tinjau <id ...>    mencatat bahwa MANUSIA sudah memeriksa soal-soal ini, lalu menghitung ulang
//
// draf              belum dijawab dua penguji pada isi yang sekarang
// dicek-mesin       GPT dan Gemini sudah menjawab tanpa melihat kunci, dan tiap selisihnya sudah ditinjau
// ditinjau-manusia  seseorang menandainya lewat --tinjau
//
// Tiap status terikat pada sidik isi soal. Begitu teks, pilihan, atau kuncinya berubah, statusnya kembali menjadi draf.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SEMUA_PAKET, soalPaket } from '../public/js/bank.js';
import { URUTAN_SUBTES } from '../public/js/skd.js';
import { bacaBank, sidikSoal } from './bank-berkas.mjs';
import { PENGUJI, hasilUji } from './uji-buta/banding.mjs';

const alamat = (f) => new URL(`../${f}`, import.meta.url);
const STATUS = 'laporan/status-soal.json';
const SELISIH = 'laporan/uji-buta/selisih.json';
const AUDIT = 'laporan/audit-sampel.json';
const MUTU = 'public/js/mutu.js';
const baca = (f, bawaan) => (existsSync(alamat(f)) ? JSON.parse(readFileSync(alamat(f), 'utf8')) : bawaan);

/** Batas bawah dan atas interval Wilson 95% untuk proporsi, dalam persen. */
export function wilson(cocok, jumlah, z = 1.959964) {
  if (!jumlah) return [0, 100];
  const p = cocok / jumlah;
  const tengah = p + (z * z) / (2 * jumlah);
  const lebar = z * Math.sqrt((p * (1 - p)) / jumlah + (z * z) / (4 * jumlah * jumlah));
  return [tengah - lebar, tengah + lebar].map((x) => Math.min(100, Math.max(0, (100 * x) / (1 + (z * z) / jumlah))));
}

/** @param {{ tinjau?: string[], tanggal?: string }} p */
export function susunStatus({ tinjau = [], tanggal = new Date().toISOString().slice(0, 10) } = {}) {
  const bank = bacaBank();
  const peta = new Map(bank.map((q) => [q.id, q]));
  const aktif = SEMUA_PAKET.flatMap(soalPaket);
  const uji = hasilUji(bank);
  const lama = baca(STATUS, {});
  const ditinjau = new Set(baca(SELISIH, []).map((x) => `${x.id} ${x.sidik}`));
  for (const id of tinjau) if (!peta.has(id)) throw new Error(`Tidak ada soal ${id}`);

  const status = {}; const belum = [];
  for (const id of aktif) {
    const sidik = sidikSoal(peta.get(id));
    const manusia = tinjau.includes(id) ? tanggal : lama[id]?.sidik === sidik ? lama[id].manusia : undefined;
    const jawaban = Object.keys(PENGUJI).map((m) => uji.get(id)?.[m]);
    const lengkap = jawaban.every(Boolean);
    const sepakat = lengkap && jawaban.every((j) => j.cocok);
    const beres = sepakat || (lengkap && ditinjau.has(`${id} ${sidik}`));
    if (lengkap && !beres) belum.push(id);
    status[id] = { status: manusia ? 'ditinjau-manusia' : beres ? 'dicek-mesin' : 'draf', sidik, ...(lengkap && { sepakat }), ...(manusia && { manusia }) };
  }

  const hitung = (daftar) => ({
    jumlah: daftar.length,
    sepakat: daftar.filter((id) => status[id].sepakat).length,
    dicekMesin: daftar.filter((id) => status[id].status === 'dicek-mesin').length,
    ditinjauManusia: daftar.filter((id) => status[id].status === 'ditinjau-manusia').length,
    draf: daftar.filter((id) => status[id].status === 'draf').length,
  });
  const audit = baca(AUDIT, { tanggal: '', soal: [] });
  const sampel = audit.soal.filter((x) => status[x.id]);
  const benar = sampel.filter((x) => x.putusan === 'benar').length;
  const mutu = {
    semua: hitung(aktif),
    subtes: Object.fromEntries(URUTAN_SUBTES.map((s) => [s, hitung(aktif.filter((id) => id.includes(s)))])),
    sampel: { jumlah: sampel.length, benar, bawah: Math.floor(wilson(benar, sampel.length)[0] * 10) / 10 },
  };
  return { status, mutu, belum };
}

const tulisStatus = (status) => `{\n${Object.entries(status).map(([id, x]) => `${JSON.stringify(id)}: ${JSON.stringify(x)}`).join(',\n')}\n}\n`;
const tulisMutu = (mutu) => `// Ringkasan status pemeriksaan soal. Ditulis oleh alat/status.mjs, jangan disunting.\n/** @typedef {{ jumlah: number, sepakat: number, dicekMesin: number, ditinjauManusia: number, draf: number }} HitungMutu */\n/** @type {{ semua: HitungMutu, subtes: Record<Subtes, HitungMutu>, sampel: { jumlah: number, benar: number, bawah: number } }} */\nexport const MUTU = ${JSON.stringify(mutu, null, 2).replace(/"(\w+)":/g, '$1:').replaceAll('"', "'")};\n`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = process.argv.slice(2);
  const tinjau = arg[0] === '--tinjau' ? arg.slice(1) : [];
  if (arg[0] === '--tinjau' && !tinjau.length) throw new Error('Sebutkan id soal yang sudah Anda periksa, mis. P1-TWK-01.');
  const { status, mutu, belum } = susunStatus({ tinjau });
  const berkas = [[STATUS, tulisStatus(status)], [MUTU, tulisMutu(mutu)]];
  const usang = berkas.filter(([f, isi]) => !existsSync(alamat(f)) || readFileSync(alamat(f), 'utf8') !== isi);
  const { semua } = mutu;
  console.log(`Status ${semua.jumlah} soal: ${semua.dicekMesin} dicek mesin (${semua.sepakat} langsung sepakat), ${semua.ditinjauManusia} ditinjau manusia, ${semua.draf} draf.`);
  if (belum.length) console.log(`Selisih yang belum ditinjau (${belum.length}): ${belum.join(', ')}`);
  if (arg[0] === '--cek') {
    if (usang.length) console.log(`Usang: ${usang.map(([f]) => f).join(', ')}. Jalankan: node alat/status.mjs`);
    process.exit(usang.length || belum.length ? 1 : 0);
  }
  for (const [f, isi] of usang) writeFileSync(alamat(f), isi);
}
