// Daftar soal yang pernah salah, dengan pengulangan berjarak yang sederhana.
import { tambahHari } from './util.js';
import { perluUlang } from './penilaian.js';

/** Hari sampai soal muncul lagi: baru salah = langsung, benar sekali = 3 hari, benar dua kali = 7 hari. Benar tiga kali: selesai. */
export const JARAK = [0, 3, 7];

/**
 * Memperbarui daftar sesudah satu soal dijawab. Mengubah `ulang` langsung.
 * Soal yang benar dan memang tidak ada di daftar tidak dicatat.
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
  if (!lama || lama.jatuh > tanggal) return 'benar'; // belum waktunya, jangan loncat kotak
  if (lama.kotak >= JARAK.length) {
    delete ulang[soal.id];
    return 'selesai';
  }
  ulang[soal.id] = { ...lama, kotak: lama.kotak + 1, jatuh: tambahHari(tanggal, JARAK[lama.kotak]) };
  return 'naik';
}

/** Id soal yang siap diulang pada tanggal itu, yang paling sering salah lebih dulu. */
export const siapDiulang = (ulang, tanggal) =>
  Object.keys(ulang)
    .filter((id) => ulang[id].jatuh <= tanggal)
    .sort((a, b) => ulang[b].salah - ulang[a].salah || ulang[a].jatuh.localeCompare(ulang[b].jatuh) || a.localeCompare(b));
