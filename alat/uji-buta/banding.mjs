// Membandingkan jawaban uji buta dengan kunci di bank.
//   node alat/uji-buta/banding.mjs [--rinci] [nama berkas ...]
// Berkas jawaban: laporan/uji-buta/jawab/<model>-<berkas soal>.jsonl, mis. gpt-twk-1a.jsonl.
// Soal yang isinya berubah sesudah diuji (sidiknya lain) tetap dihitung di ringkasan berkasnya, tetapi
// tidak lagi dianggap teruji: `hasilUji` hanya memakai jawaban atas isi soal yang sekarang.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { bacaBank, sidikSoal } from '../bank-berkas.mjs';

const H = 'ABCDE';
const FOLDER = new URL('../../laporan/uji-buta/', import.meta.url);
export const PENGUJI = { gpt: 'GPT-6.2 Sol', gemini: 'Gemini 4 Neon' };

/**
 * @typedef {{ model: string, berkas: string, n: number, id: string, sidik: string, pilihan: number, urut?: string, yakin?: string, dekat?: string, masalah: string }} JawabanUji
 * @returns {JawabanUji[]}
 */
export function bacaJawaban() {
  const folder = new URL('jawab/', FOLDER);
  if (!existsSync(folder)) return [];
  const peta = JSON.parse(readFileSync(new URL('peta.json', FOLDER), 'utf8'));
  return readdirSync(folder).filter((x) => x.endsWith('.jsonl')).sort().flatMap((berkas) => {
    const [model, ...nama] = berkas.slice(0, -6).split('-');
    const daftar = peta[nama.join('-')];
    if (!daftar || !PENGUJI[model]) throw new Error(`${berkas}: tidak ada di peta uji`);
    return readFileSync(new URL(berkas, folder), 'utf8').trim().split('\n').map((b) => JSON.parse(b)).map((j) => {
      const [id, sidik] = daftar[j.n - 1];
      return { model, berkas, n: j.n, id, sidik, pilihan: H.indexOf((j.jawab ?? j.urut)[0]), urut: j.urut, yakin: j.yakin, dekat: j.dekat, masalah: j.masalah || '' };
    });
  });
}

/** Indeks jawaban terbaik. @param {any} q */
export const terbaik = (q) => (q.bobot ? q.bobot.indexOf(5) : q.kunci);

/**
 * Jawaban tiap penguji atas isi soal yang sekarang.
 * @param {any[]} bank @returns {Map<string, Record<string, JawabanUji & { cocok: boolean }>>}
 */
export function hasilUji(bank = bacaBank()) {
  const peta = new Map(bank.map((q) => [q.id, { q, sidik: sidikSoal(q) }]));
  const hasil = new Map();
  for (const j of bacaJawaban()) {
    const s = peta.get(j.id);
    if (!s || s.sidik !== j.sidik) continue;
    if (!hasil.has(j.id)) hasil.set(j.id, {});
    hasil.get(j.id)[j.model] = { ...j, cocok: j.pilihan === terbaik(s.q) };
  }
  return hasil;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sisa = process.argv.slice(2);
  const rinci = sisa.includes('--rinci');
  const pilih = sisa.filter((x) => !x.startsWith('--')).map((x) => x.replace(/\.jsonl$/, ''));
  const bank = new Map(bacaBank().map((q) => [q.id, q]));
  const peta = JSON.parse(readFileSync(new URL('peta.json', FOLDER), 'utf8'));
  const perBerkas = Map.groupBy(bacaJawaban(), (j) => j.berkas.slice(0, -6));
  for (const [nama, daftar] of perBerkas) {
    if (pilih.length && !pilih.includes(nama)) continue;
    const jumlah = peta[nama.slice(nama.indexOf('-') + 1)].length;
    if (new Set(daftar.map((j) => j.n)).size !== daftar.length) throw new Error(`${nama}: ada nomor ganda`);
    const beda = daftar.filter((j) => j.pilihan !== terbaik(bank.get(j.id)));
    const diubah = daftar.filter((j) => sidikSoal(bank.get(j.id)) !== j.sidik).length;
    const masalah = daftar.filter((j) => j.masalah);
    console.log(`${nama.padEnd(18)} cocok ${daftar.length - beda.length}/${jumlah}, hilang ${jumlah - daftar.length}, beda ${beda.length}, bermasalah ${masalah.length}, diubah sesudah diuji ${diubah}`);
    if (rinci) for (const j of daftar.filter((x) => beda.includes(x) || x.masalah)) {
      const q = bank.get(j.id);
      console.log(`\n[${q.id} ${q.subtopik}] kunci ${H[terbaik(q)]}, dijawab ${H[j.pilihan] ?? '?'} (${j.yakin ?? j.urut}) ${j.masalah}\n${q.teks}\n${(q.tabel ?? []).map((r) => `  ${r.join(' | ')}\n`).join('')}${q.opsi.map((o, k) => `  ${H[k]}${q.bobot ? ` ${q.bobot[k]}` : ''}. ${o}`).join('\n')}\n  > ${q.pembahasan}`);
    }
  }
}
