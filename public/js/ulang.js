// Bank kesalahan dengan pengulangan berjarak (sistem kotak Leitner).
import { tambahHari } from './util.js';
import { perluUlang, poinSoal } from './penilaian.js';

export const JARAK = [1, 2, 4, 7, 12]; // hari menuju ulangan berikutnya per kotak

/**
 * Memperbarui bank kesalahan sesudah satu soal dijawab. Mengubah `ulang` langsung.
 * Salah: masuk atau kembali ke kotak 1. Benar: naik kotak. Lulus kotak 5: keluar dari bank.
 * Soal yang benar dan memang tidak ada di bank tidak dicatat.
 * @param {Record<string, Ulang>} ulang
 * @param {Soal} soal
 * @param {Jawaban} jawaban
 * @param {string} tanggal YYYY-MM-DD
 */
export function catatJawaban(ulang, soal, jawaban, tanggal) {
  const lama = ulang[soal.id];
  if (perluUlang(soal, jawaban)) {
    ulang[soal.id] = { kotak: 1, jatuh: tambahHari(tanggal, JARAK[0]), salah: (lama?.salah || 0) + 1 };
    return 'salah';
  }
  if (!lama) return 'benar';
  if (lama.jatuh > tanggal) return 'benar'; // belum waktunya, jangan loncat kotak
  if (poinSoal(soal, jawaban) < 5) { // TKP bernilai 4: tetap di kotak yang sama
    ulang[soal.id] = { ...lama, jatuh: tambahHari(tanggal, JARAK[lama.kotak - 1]) };
    return 'tetap';
  }
  if (lama.kotak >= JARAK.length) {
    delete ulang[soal.id];
    return 'lulus';
  }
  ulang[soal.id] = { ...lama, kotak: lama.kotak + 1, jatuh: tambahHari(tanggal, JARAK[lama.kotak]) };
  return 'naik';
}

/** Id soal yang jatuh tempo hari ini, yang paling sering salah lebih dulu. */
export const jatuhTempo = (ulang, tanggal) =>
  Object.keys(ulang)
    .filter((id) => ulang[id].jatuh <= tanggal)
    .sort((a, b) => ulang[b].salah - ulang[a].salah || ulang[a].jatuh.localeCompare(ulang[b].jatuh) || a.localeCompare(b));
