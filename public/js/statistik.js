// Statistik gabungan dari riwayat tes dan latihan.
import { SUBTOPIK } from './skd.js';

/** Penguasaan per subtopik dari lima tes terakhir dan latihan 30 catatan harian terakhir. @param {DataPengguna} data */
export function penguasaan(data) {
  const total = {};
  const tambah = (s, jumlah, nilai, maks) => {
    total[s] ??= { jumlah: 0, nilai: 0, maks: 0 };
    total[s].jumlah += jumlah;
    total[s].nilai += nilai;
    total[s].maks += maks;
  };
  for (const r of data.riwayat.slice(-5)) for (const [s, t] of Object.entries(r.hasil.subtopik)) tambah(s, t.jumlah, t.nilai, t.maks);
  for (const l of data.latihan.slice(-30)) for (const [s, [j, n, m]] of Object.entries(l.s)) tambah(s, j, n, m);
  for (const s of Object.keys(total)) total[s].persen = Math.round((total[s].nilai / (total[s].maks || 1)) * 100);
  return total;
}

// Batas "lemah" dan "kuat" dalam persen nilai. TKP lebih tinggi karena ambangnya 166/225 = 74%.
const BATAS = { TWK: [50, 70], TIU: [50, 70], TKP: [76, 86] };
/** @returns {'kuat'|'cukup'|'lemah'} */
export function golongan(s, persen) {
  const [lemah, kuat] = BATAS[SUBTOPIK[s].subtes];
  return persen >= kuat ? 'kuat' : persen < lemah ? 'lemah' : 'cukup';
}

/** Nilai terbaik per paket: nomor paket -> riwayat. @param {DataPengguna} data @returns {Map<number, Riwayat>} */
export function terbaikPerPaket(data) {
  const hasil = new Map();
  for (const r of data.riwayat) {
    if (r.jenis === 'paket' && r.paket && !(hasil.get(r.paket)?.hasil.total >= r.hasil.total)) hasil.set(r.paket, r);
  }
  return hasil;
}

/** Mencatat satu jawaban latihan ke catatan harian. */
export function catatLatihan(data, { subtopik, nilai, detik, tanggal }) {
  let hari = data.latihan.at(-1);
  if (!hari || hari.t !== tanggal) data.latihan.push((hari = { t: tanggal, s: {} }));
  const x = (hari.s[subtopik] ??= [0, 0, 0, 0]);
  x[0] += 1;
  x[1] += nilai;
  x[2] += 5;
  x[3] += Math.round(detik);
}
