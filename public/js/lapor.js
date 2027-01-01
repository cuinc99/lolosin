// Klien /api/lapor. Yang dikirim hanya nomor soal dan satu alasan dari daftar ini.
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
