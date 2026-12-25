import { SUBTOPIK, SUBTES, URUTAN_SUBTES, URUTAN_SUBTOPIK } from './skd.js';
import { acakUrut } from './util.js';
import p1twk from './bank/p1-twk.js';
import p1tiu from './bank/p1-tiu.js';
import p1figural from './bank/p1-figural.js';
import p1tkp from './bank/p1-tkp.js';
import p2twk from './bank/p2-twk.js';
import p2tiu from './bank/p2-tiu.js';
import p2figural from './bank/p2-figural.js';
import p2tkp from './bank/p2-tkp.js';
import p3twk from './bank/p3-twk.js';
import p3tiu from './bank/p3-tiu.js';
import p3figural from './bank/p3-figural.js';
import p3tkp from './bank/p3-tkp.js';

const urutSubtopik = Object.fromEntries(URUTAN_SUBTOPIK.map((s, i) => [s, i]));
const urutSoal = (a, b) => urutSubtopik[a.subtopik] - urutSubtopik[b.subtopik] || a.id.localeCompare(b.id);

const semua = /** @type {Soal[]} */ ([p1twk, p1tiu, p1figural, p1tkp, p2twk, p2tiu, p2figural, p2tkp, p3twk, p3tiu, p3figural, p3tkp].flat());
const bank = { semua, peta: new Map(semua.map((s) => [s.id, s])) };
/**
 * Seluruh bank soal sebagai { semua, peta }. Diimpor statis: dengan import() susulan,
 * muat ulang halaman bisa berhenti di "Memuat Lolosin…" saat ujian berlangsung.
 */
export const muatBank = async () => bank;

/** 110 soal satu paket, urut TWK, TIU, TKP. @param {Soal[]} semua @param {number} paket */
export const soalPaket = (semua, paket) => semua.filter((s) => s.paket === paket).sort(urutSoal);

/**
 * Jumlah soal per subtopik untuk tes berskala `skala` (1 = penuh, 0,2 = kilat).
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

/** Tes acak dari seluruh bank dengan komposisi kisi-kisi. Soal yang jarang muncul didahulukan. @param {Soal[]} semua */
export function soalAcak(semua, { skala = 1, tampil = {}, rng = Math.random } = {}) {
  const porsi = kuota(skala, rng);
  return URUTAN_SUBTOPIK.flatMap((s) =>
    acakUrut(semua.filter((q) => q.subtopik === s), rng)
      .sort((a, b) => (tampil[a.id] || 0) - (tampil[b.id] || 0))
      .slice(0, porsi[s]));
}

/**
 * Soal latihan untuk subtopik tertentu. Urutan pilihan: soal yang sudah muncul di paket yang
 * pernah dikerjakan lebih dulu, supaya paket yang belum dikerjakan tetap segar untuk simulasi.
 */
export function soalLatihan(semua, { subtopik, jumlah, paketSelesai = [], tampil = {}, rng = Math.random }) {
  const pilih = new Set(subtopik);
  const segar = (q) => (paketSelesai.includes(q.paket) ? 0 : 1);
  return acakUrut(semua.filter((q) => pilih.has(q.subtopik)), rng)
    .sort((a, b) => segar(a) - segar(b) || (tampil[a.id] || 0) - (tampil[b.id] || 0))
    .slice(0, jumlah);
}
