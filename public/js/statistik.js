// Statistik gabungan dari riwayat tes dan latihan.
import { SUBTOPIK } from './skd.js';

/** Penguasaan per subtopik dari lima tes terakhir dan latihan 30 catatan harian terakhir. */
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

/** Jarak penguasaan terhadap ambang batas umum, dipakai untuk mengurutkan yang paling lemah. */
const DASAR = { TWK: 65 / 150, TIU: 80 / 175, TKP: 166 / 225 };
export function subtopikTerlemah(data, n = 3) {
  const p = penguasaan(data);
  return Object.keys(p)
    .filter((s) => p[s].jumlah >= 2 && p[s].persen < 100)
    .map((s) => ({ s, ...p[s], jarak: (p[s].nilai / (p[s].maks || 1) - DASAR[SUBTOPIK[s].subtes]) / (1 - DASAR[SUBTOPIK[s].subtes]) }))
    .sort((a, b) => a.jarak - b.jarak)
    .slice(0, n);
}

export const paketSelesai = (data) => [...new Set(data.riwayat.filter((r) => r.jenis === 'paket').map((r) => r.paket))];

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

/** Banyak hari berturut-turut (sampai hari ini atau kemarin) dengan tes atau latihan. */
export function hariBeruntun(data, hariIni, { keTanggal, tambahHari }) {
  const aktif = new Set([...data.latihan.map((l) => l.t), ...data.riwayat.map((r) => keTanggal(new Date(r.selesai)))]);
  let t = aktif.has(hariIni) ? hariIni : tambahHari(hariIni, -1);
  let n = 0;
  while (aktif.has(t)) {
    n += 1;
    t = tambahHari(t, -1);
  }
  return n;
}
