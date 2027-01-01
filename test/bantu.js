// Pembantu tes. Tidak berisi tes.
import { readFile } from 'node:fs/promises';
import { SEMUA_PAKET, aturPengambil, muatSoal, namaBerkas, soalPaket } from '../public/js/bank.js';
import { URUTAN_SUBTES, subtopikId, uraiId } from '../public/js/skd.js';
import { nilai, opsiTerbaik } from '../public/js/penilaian.js';
import { buatSesi, tutupSesi } from '../public/js/ujian.js';

export const bacaBerkas = async (nama) => JSON.parse(await readFile(new URL(`../public/soal/${nama}`, import.meta.url), 'utf8'));
aturPengambil(bacaBerkas);

export const peta = await muatSoal(SEMUA_PAKET.flatMap(soalPaket));
export const semua = [...peta.values()];
/** Semua soal di berkas, termasuk yang sudah digantikan dan hanya disimpan untuk riwayat. */
export const tersimpan = (await Promise.all(SEMUA_PAKET.flatMap((p) => URUTAN_SUBTES.map((s) => bacaBerkas(namaBerkas(p, s))))))
  .flat().map((q) => ({ ...q, subtes: uraiId(q.id).subtes, subtopik: subtopikId(q.id) }));
/** Isi soal satu paket, urut nomor. */
export const isiPaket = (p) => soalPaket(p).map((id) => peta.get(id));
export const isi = (id) => id.map((x) => peta.get(x));
export { opsiTerbaik };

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
export function buatRiwayat({ soal = isiPaket(1), jawab = opsiTerbaik, detik = (q) => DETIK_WAJAR[q.subtes], formasi = 'umum', jenis = 'paket', paket = 1, skala = 1, mulai = MULAI, lama = 90 } = {}) {
  const sesi = buatSesi({ jenis, paket, soal: soal.map((q) => q.id), formasi, skala, sekarang: mulai });
  sesi.jawaban = soal.map(jawab);
  sesi.detik = soal.map(detik);
  return tutupSesi(sesi, nilai(soal, sesi.jawaban, sesi.detik), mulai + lama * 60000);
}

export class GudangTiruan {
  isi = new Map();
  penuh = false;
  batas = Infinity; // jumlah huruf yang muat
  getItem(k) { return this.isi.has(k) ? this.isi.get(k) : null; }
  setItem(k, v) {
    const lain = [...this.isi].reduce((n, [a, b]) => n + (a === k ? 0 : a.length + b.length), 0);
    if (this.penuh || lain + k.length + String(v).length > this.batas) throw new Error('QuotaExceededError');
    this.isi.set(k, String(v));
  }
  removeItem(k) { this.isi.delete(k); }
}
