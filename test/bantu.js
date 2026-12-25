// Pembantu tes. Tidak berisi tes.
import { muatBank, soalPaket, soalAcak } from '../public/js/bank.js';
import { nilai, opsiTerbaik } from '../public/js/penilaian.js';
import { buatSesi, tutupSesi } from '../public/js/ujian.js';

export const { semua, peta } = await muatBank();
export { soalPaket, soalAcak, opsiTerbaik };

/** Pengacak berbenih supaya tes acak selalu sama. */
export function benih(n) {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MULAI = new Date(2026, 11, 24, 9, 0, 0).getTime(); // 24 Desember 2026, waktu setempat
export const DETIK_WAJAR = { TWK: 40, TIU: 70, TKP: 35 };
export const salahSatu = (q) => (opsiTerbaik(q) + 1) % 5;

/** Riwayat satu tes dengan jawaban dan waktu yang ditentukan per soal. */
export function buatRiwayat({ soal = soalPaket(semua, 1), jawab = opsiTerbaik, detik = (q) => DETIK_WAJAR[q.subtes], ragu = () => false, formasi = 'umum', jenis = 'paket', paket = 1, skala = 1, mulai = MULAI, lama = 90 } = {}) {
  const sesi = buatSesi({ jenis, paket, soal, formasi, skala, sekarang: mulai });
  sesi.jawaban = soal.map(jawab);
  sesi.detik = soal.map(detik);
  sesi.ragu = soal.map(ragu);
  return tutupSesi(sesi, nilai(soal, sesi.jawaban, sesi.detik), mulai + lama * 60000);
}

export class GudangTiruan {
  isi = new Map();
  penuh = false;
  getItem(k) { return this.isi.has(k) ? this.isi.get(k) : null; }
  setItem(k, v) {
    if (this.penuh) throw new Error('QuotaExceededError');
    this.isi.set(k, String(v));
  }
  removeItem(k) { this.isi.delete(k); }
}
