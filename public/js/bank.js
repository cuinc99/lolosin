// Bank soal: satu berkas JSON per paket dan subtes di public/soal/, diambil saat diperlukan saja.
// Memilih soal cukup dengan nomor (id), jadi tidak ada isi soal yang dimuat untuk itu.
import { JUMLAH_PAKET, SUBTES, SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK, nomorSubtopik, subtopikId, susunId, uraiId } from './skd.js';
import { acakUrut } from './util.js';

export const SEMUA_PAKET = Array.from({ length: JUMLAH_PAKET }, (_, i) => i + 1);
export const JUMLAH_BANK = JUMLAH_PAKET * URUTAN_SUBTES.reduce((a, s) => a + SUBTES[s].jumlah, 0);

/** Id seluruh soal satu paket, urut TWK, TIU, TKP. @param {number} paket */
export const soalPaket = (paket) =>
  URUTAN_SUBTES.flatMap((s) => Array.from({ length: SUBTES[s].jumlah }, (_, i) => susunId(paket, s, i + 1)));

const idSubtopik = (s) => SEMUA_PAKET.flatMap((p) => nomorSubtopik(s).map((n) => susunId(p, SUBTOPIK[s].subtes, n)));

// ---- mengambil isi soal ----
export const namaBerkas = (paket, subtes) => `p${String(paket).padStart(2, '0')}-${subtes.toLowerCase()}.json`;
let ambil = async (nama) => {
  const res = await fetch(new URL(`../soal/${nama}`, import.meta.url));
  if (!res.ok) throw new Error(`${nama}: ${res.status}`);
  return res.json();
};
/** Tes unit membaca berkasnya langsung, tanpa jaringan. */
export const aturPengambil = (fungsi) => { ambil = fungsi; };

/** @type {Map<string, Promise<Soal[]>>} */
const tersimpan = new Map();
function muatBerkas(paket, subtes) {
  const nama = namaBerkas(paket, subtes);
  if (!tersimpan.has(nama)) {
    const janji = ambil(nama).then((isi) => isi.map((q) => ({ ...q, paket, subtes, subtopik: subtopikId(q.id) })));
    janji.catch(() => tersimpan.delete(nama)); // koneksi putus: boleh dicoba lagi
    tersimpan.set(nama, janji);
  }
  return tersimpan.get(nama);
}

/** Isi soal untuk daftar id. Melempar bila ada berkas yang gagal diambil. @param {string[]} id @returns {Promise<Map<string, Soal>>} */
export async function muatSoal(id) {
  const perlu = new Map(id.map((x) => {
    const { paket, subtes } = uraiId(x);
    return [namaBerkas(paket, subtes), [paket, subtes]];
  }));
  const berkas = await Promise.all([...perlu.values()].map(([p, s]) => muatBerkas(p, s)));
  const semua = new Map(berkas.flat().map((q) => [q.id, q]));
  return new Map(id.map((x) => [x, semua.get(x)]));
}

// ---- memilih soal ----
/**
 * Jumlah soal per subtopik untuk tes berskala `skala` (0,2 = tes singkat).
 * Sisa pembulatan dibagikan acak supaya semua subtopik mendapat giliran.
 */
export function kuota(skala, rng = Math.random) {
  const hasil = {};
  for (const subtes of URUTAN_SUBTES) {
    const daftar = URUTAN_SUBTOPIK.filter((s) => SUBTOPIK[s].subtes === subtes);
    const target = Math.round(SUBTES[subtes].jumlah * skala);
    let terpakai = 0;
    for (const s of daftar) {
      hasil[s] = Math.floor(SUBTOPIK[s].jumlah * skala + 1e-9);
      terpakai += hasil[s];
    }
    const undian = Object.fromEntries(daftar.map((s) => [s, ((SUBTOPIK[s].jumlah * skala) % 1) * (0.5 + rng())]));
    const sisa = [...daftar].sort((a, b) => undian[b] - undian[a]);
    for (let i = 0; terpakai < target; i = (i + 1) % sisa.length, terpakai++) hasil[sisa[i]] += 1;
  }
  return hasil;
}

/**
 * Soal yang paling jarang muncul didahulukan, lalu dari paket bernomor besar. Dengan begitu paket
 * awal tetap segar untuk ujian simulasi, dan hanya sedikit berkas yang perlu diambil.
 */
function pilih(s, jumlah, tampil, rng, kecuali = []) {
  return acakUrut(idSubtopik(s).filter((id) => !kecuali.includes(id)), rng)
    .sort((a, b) => (tampil[a] || 0) - (tampil[b] || 0) || uraiId(b).paket - uraiId(a).paket)
    .slice(0, jumlah);
}

/** Tes singkat dengan komposisi kisi-kisi. */
export function soalSingkat({ skala = 0.2, tampil = {}, rng = Math.random } = {}) {
  const porsi = kuota(skala, rng);
  return URUTAN_SUBTOPIK.flatMap((s) => pilih(s, porsi[s], tampil, rng));
}

/** Soal latihan, dibagi rata ke semua subtopik yang diminta. @param {{ subtopik: string[], jumlah: number, tampil?: Record<string, number>, kecuali?: string[], rng?: () => number }} p */
export function soalLatihan({ subtopik, jumlah, tampil = {}, kecuali = [], rng = Math.random }) {
  const urut = acakUrut(subtopik, rng);
  const porsi = urut.map((_, i) => Math.floor(jumlah / urut.length) + (i < jumlah % urut.length ? 1 : 0));
  return acakUrut(urut.flatMap((s, i) => pilih(s, porsi[i], tampil, rng, kecuali)), rng);
}
