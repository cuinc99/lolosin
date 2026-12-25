import { FORMASI, URUTAN_SUBTES, URUTAN_SUBTOPIK, JUMLAH_SOAL } from './skd.js';

/**
 * Poin satu soal. `jawaban` = indeks opsi 0-4, atau null bila kosong.
 * @param {Soal} soal
 * @param {Jawaban} jawaban
 */
export function poinSoal(soal, jawaban) {
  if (!Number.isInteger(jawaban) || jawaban < 0 || jawaban > 4) return 0;
  if (soal.subtes === 'TKP') return soal.bobot[jawaban];
  return jawaban === soal.kunci ? 5 : 0;
}

/** @param {Soal} soal */
export const opsiTerbaik = (soal) => (soal.subtes === 'TKP' ? soal.bobot.indexOf(5) : soal.kunci);

/**
 * 'sebagian' hanya untuk TKP bernilai 1-4.
 * @param {Soal} soal
 * @param {Jawaban} jawaban
 * @returns {'benar'|'sebagian'|'salah'|'kosong'}
 */
export function hasilSoal(soal, jawaban) {
  if (jawaban === null || jawaban === undefined) return 'kosong';
  const poin = poinSoal(soal, jawaban);
  if (poin === 5) return 'benar';
  return soal.subtes === 'TKP' ? 'sebagian' : 'salah';
}

/**
 * Perlu dipelajari lagi: salah, kosong, atau pilihan TKP bernilai 3 ke bawah.
 * @param {Soal} soal
 * @param {Jawaban} jawaban
 */
export function perluUlang(soal, jawaban) {
  const poin = poinSoal(soal, jawaban);
  return soal.subtes === 'TKP' ? poin <= 3 : poin === 0;
}

/**
 * Menilai satu percobaan.
 * @param {Soal[]} soal   daftar soal sesuai urutan ujian
 * @param {(number|null)[]} jawaban
 * @param {number[]} detik  waktu per soal
 * @returns {Hasil}
 */
export function nilai(soal, jawaban, detik = []) {
  const subtes = /** @type {Record<Subtes, Tally>} */ ({});
  const subtopik = {};
  for (const s of URUTAN_SUBTES) subtes[s] = kosong();
  soal.forEach((q, i) => {
    const j = jawaban[i] ?? null;
    const poin = poinSoal(q, j);
    const h = hasilSoal(q, j);
    subtopik[q.subtopik] ??= kosong();
    for (const t of [subtes[q.subtes], subtopik[q.subtopik]]) {
      t.jumlah += 1;
      t.maks += 5;
      t.nilai += poin;
      t.detik += detik[i] || 0;
      if (h === 'benar') t.benar += 1;
      if (h === 'kosong') t.kosong += 1;
    }
  });
  const total = URUTAN_SUBTES.reduce((a, s) => a + subtes[s].nilai, 0);
  const maks = URUTAN_SUBTES.reduce((a, s) => a + subtes[s].maks, 0);
  const urut = {};
  for (const s of URUTAN_SUBTOPIK) if (subtopik[s]) urut[s] = subtopik[s];
  return { subtes, subtopik: urut, total, maks, jumlah: soal.length };
}

const kosong = () => ({ jumlah: 0, maks: 0, nilai: 0, benar: 0, kosong: 0, detik: 0 });

/**
 * Membandingkan nilai dengan ambang batas.
 * Untuk tes ringkas (kurang dari 110 soal), ambang disesuaikan secara proporsional
 * terhadap nilai maksimum dan hasilnya ditandai `perkiraan`.
 * @param {Hasil} hasil
 * @param {string} formasi
 */
export function cekAmbang(hasil, formasi) {
  const aturan = FORMASI[formasi] ?? FORMASI.umum;
  const perkiraan = hasil.jumlah !== JUMLAH_SOAL;
  if (!aturan.ambang) return { lolos: null, perkiraan, rincian: [] };
  const maksPenuh = { TWK: 150, TIU: 175, TKP: 225, total: 550 };
  const rincian = Object.entries(aturan.ambang).map(([kunci, batas]) => {
    const n = kunci === 'total' ? hasil.total : hasil.subtes[kunci].nilai;
    const m = kunci === 'total' ? hasil.maks : hasil.subtes[kunci].maks;
    const ambang = perkiraan ? Math.ceil((batas * m) / maksPenuh[kunci]) : batas;
    return { kunci, nilai: n, maks: m, ambang, selisih: n - ambang, lolos: m > 0 && n >= ambang };
  });
  return { lolos: rincian.every((r) => r.lolos), perkiraan, rincian };
}

/** Selisih nilai total dengan target pribadi; null bila tanpa target atau bukan tes 110 soal. @param {Hasil} hasil @param {number|null} target */
export const selisihTarget = (hasil, target) => (target && hasil.jumlah === JUMLAH_SOAL ? hasil.total - target : null);
