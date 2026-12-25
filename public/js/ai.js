// Klien /api/analisa. Keluaran disaring lagi di sini dan hanya dirender sebagai teks.
import { SUBTOPIK } from './skd.js';

const teks = (x, maks) => (typeof x === 'string' ? x.trim().slice(0, maks) : '');
const daftar = (x, n) => (Array.isArray(x) ? x.map((s) => teks(s, 300)).filter(Boolean).slice(0, n) : []);

/** @returns {SaranAi|null} */
export function saringAi(x) {
  if (!x || typeof x !== 'object') return null;
  const lihat = new Set();
  const fokus = (Array.isArray(x.fokus) ? x.fokus : [])
    .map((f) => ({ s: f?.s, saran: teks(f?.saran, 400) }))
    .filter((f) => typeof f.s === 'string' && Object.hasOwn(SUBTOPIK, f.s) && f.saran && !lihat.has(f.s) && lihat.add(f.s))
    .slice(0, 6);
  const hasil = {
    model: teks(x.model, 60),
    ringkasan: teks(x.ringkasan, 900),
    kekuatan: daftar(x.kekuatan, 3),
    kelemahan: daftar(x.kelemahan, 4),
    waktu: teks(x.waktu, 500),
    fokus,
  };
  return hasil.ringkasan && fokus.length ? hasil : null;
}

/** Selalu selesai tanpa melempar: { data } bila berhasil, { sebab } bila gagal. @returns {Promise<{ data?: SaranAi, sebab?: string }>} */
export async function mintaAi(ringkasan, { ambil = globalThis.fetch, daring = globalThis.navigator?.onLine, batasMs = 65000 } = {}) {
  if (daring === false) return { sebab: 'luring' };
  const kendali = new AbortController();
  const jam = setTimeout(() => kendali.abort(), batasMs);
  try {
    const res = await ambil('/api/analisa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ringkasan),
      signal: kendali.signal,
    });
    if (res.status === 429) return { sebab: 'laju' };
    if (!res.ok) return { sebab: 'gagal' };
    const data = saringAi(await res.json());
    return data ? { data } : { sebab: 'gagal' };
  } catch {
    return { sebab: 'gagal' };
  } finally {
    clearTimeout(jam);
  }
}

export const URAIAN_AI = 'Yang dikirim hanya angka: nilai dan waktu per topik, nilai tes sebelumnya, jenis formasi (termasuk bila disabilitas atau Papua), dan jumlah hari menuju SKD. Nama, jawaban, dan catatan Anda tidak dikirim. Diproses di server Lolosin dengan Cloudflare Workers AI.';

export const SEBAB = {
  luring: 'Anda sedang tidak terhubung ke internet. Sambungkan dulu, lalu coba lagi.',
  laju: 'Terlalu banyak permintaan dalam satu menit. Tunggu sebentar, lalu coba lagi.',
  gagal: 'Saran AI belum tersedia saat ini. Jatah hariannya mungkin habis, coba lagi besok. Daftar topik di atas tetap bisa dipakai.',
};
