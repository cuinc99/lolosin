// Klien /api/lapor. Yang dikirim hanya nomor soal dan satu alasan dari daftar ini.
import { PEMILIK } from './pemilik.js';

/** @type {Record<string, string>} */
export const ALASAN = {
  kunci: 'Kunci jawabannya salah',
  kalimat: 'Kalimat soalnya membingungkan',
  bahasan: 'Penjelasannya tidak cocok',
  gambar: 'Gambarnya tidak jelas',
};

export const SEBAB_LAPOR = {
  luring: 'Laporan belum terkirim karena tidak ada internet. Coba lagi setelah tersambung.',
  laju: 'Terlalu banyak laporan dalam satu menit. Tunggu sebentar, lalu coba lagi.',
  gagal: 'Laporan belum bisa dikirim. Coba lagi nanti.',
};

/** Selalu selesai tanpa melempar. @param {string} soal @param {string} alasan @returns {Promise<'terkirim'|'luring'|'laju'|'gagal'>} */
export async function kirimLaporan(soal, alasan, { ambil = globalThis.fetch, daring = globalThis.navigator?.onLine, batasMs = 15000 } = {}) {
  if (daring === false) return 'luring';
  try {
    const res = await ambil('/api/lapor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ soal, alasan }),
      signal: AbortSignal.timeout(batasMs),
    });
    return res.ok ? 'terkirim' : res.status === 429 ? 'laju' : 'gagal';
  } catch {
    return 'gagal';
  }
}

/** Isi laporan bila dikirim lewat jalur lain: nomor soal dan alasannya saja. @param {string} soal @param {string} alasan */
export const teksLaporan = (soal, alasan) => `Laporan soal Lolosin\nNomor soal: ${soal}\nMasalah: ${ALASAN[alasan]}`;

/**
 * Jalan lain saat server tidak bisa dihubungi: email atau WhatsApp dengan isi yang sudah siap.
 * Null bila pemilik belum mengisi kontaknya.
 * @param {string} soal @param {string} alasan @returns {{ url: string, nama: string } | null}
 */
export function jalurLain(soal, alasan, { email, pesan } = PEMILIK) {
  const isi = encodeURIComponent(teksLaporan(soal, alasan));
  if (email) return { url: `mailto:${email}?subject=${encodeURIComponent(`Laporan soal ${soal}`)}&body=${isi}`, nama: 'email' };
  if (/^https:\/\/wa\.me\/\d+$/.test(pesan)) return { url: `${pesan}?text=${isi}`, nama: 'WhatsApp' };
  return null;
}
