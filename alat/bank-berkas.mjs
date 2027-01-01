// Membaca dan menulis bank soal dari berkasnya. Dipakai alat-alat di folder ini.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { SEMUA_PAKET, namaBerkas } from '../public/js/bank.js';
import { URUTAN_SUBTES, subtopikId } from '../public/js/skd.js';

const alamat = (paket, subtes) => new URL(`../public/soal/${namaBerkas(paket, subtes)}`, import.meta.url);

/** Semua soal di berkas, lengkap dengan paket, subtes, dan subtopiknya. @returns {Soal[]} */
export const bacaBank = () => SEMUA_PAKET.flatMap((paket) => URUTAN_SUBTES.flatMap((subtes) =>
  JSON.parse(readFileSync(alamat(paket, subtes), 'utf8')).map((q) => ({ ...q, paket, subtes, subtopik: subtopikId(q.id) }))));

/** Menulis kembali soal yang diberikan, satu soal per baris. Kolom turunan tidak ikut ditulis. @param {Soal[]} soal */
export function tulisBank(soal) {
  for (const paket of SEMUA_PAKET) for (const subtes of URUTAN_SUBTES) {
    const isi = soal.filter((q) => q.paket === paket && q.subtes === subtes).map(({ paket: _p, subtes: _s, subtopik: _t, ...q }) => q);
    const baru = `[\n${isi.map((q) => JSON.stringify(q)).join(',\n')}\n]\n`;
    if (baru !== readFileSync(alamat(paket, subtes), 'utf8')) writeFileSync(alamat(paket, subtes), baru);
  }
}

/** Sidik isi yang dinilai: teks, tabel, gambar, pilihan, dan kunci. Pembahasan tidak ikut. @param {Soal} q */
export const sidikSoal = (q) => createHash('sha256')
  .update(JSON.stringify([q.teks, q.tabel ?? null, q.figural ?? null, q.opsi, q.kunci ?? q.bobot])).digest('hex').slice(0, 10);
