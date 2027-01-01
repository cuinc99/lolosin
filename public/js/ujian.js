// Keadaan satu sesi ujian. Fungsi murni, tanpa DOM, supaya mudah diuji.
import { idBaru } from './util.js';
import { menitUjian, uraiId, URUTAN_SUBTES } from './skd.js';

/**
 * @param {{ jenis: JenisTes, paket?: number|null, soal: string[], formasi: string, netra?: boolean, nama?: string, skala?: number, sekarang?: number }} p
 * @returns {Sesi}
 */
export function buatSesi({ jenis, paket = null, soal, formasi, netra = false, nama = '', skala = 1, sekarang = Date.now() }) {
  return {
    v: 1,
    id: idBaru(),
    jenis,
    paket,
    formasi,
    netra,
    nama,
    mulai: sekarang,
    durasi: Math.round(menitUjian(formasi, netra) * skala) * 60000,
    soal: [...soal],
    jawaban: Array(soal.length).fill(null),
    detik: Array(soal.length).fill(0),
    ragu: Array(soal.length).fill(false),
    aktif: 0,
    tab: '',
  };
}

/** Sisa waktu memakai jam dinding, jadi tetap berjalan walau tab ditutup. @param {Sesi} sesi */
export const sisaMs = (sesi, sekarang = Date.now()) =>
  Math.min(sesi.durasi, Math.max(0, sesi.mulai + sesi.durasi - sekarang));

/** @param {Sesi} sesi */
export const hitungJawaban = (sesi) => {
  const dijawab = sesi.jawaban.filter((j) => j !== null).length;
  return { dijawab, belum: sesi.jawaban.length - dijawab, ragu: sesi.ragu.filter(Boolean).length };
};

/** @param {Sesi} sesi */
export const kosongPerSubtes = (sesi) =>
  Object.fromEntries(URUTAN_SUBTES.map((s) => [s, sesi.soal.filter((id, i) => uraiId(id).subtes === s && sesi.jawaban[i] === null).length]));

/** Nomor (indeks) sesudah menyimpan: soal berikutnya; dari soal terakhir ke soal kosong pertama. @param {Sesi} sesi */
export function sesudahSimpan(sesi) {
  if (sesi.aktif < sesi.soal.length - 1) return sesi.aktif + 1;
  const kosong = sesi.jawaban.indexOf(null);
  return kosong === -1 ? sesi.aktif : kosong;
}

/** Nomor sesudah melewati: soal berikutnya, berputar ke awal dari soal terakhir. @param {Sesi} sesi */
export const sesudahLewat = (sesi) => (sesi.aktif + 1) % sesi.soal.length;

/** @param {Sesi} sesi */
export function catatWaktu(sesi, indeks, detik) {
  if (detik > 0 && indeks >= 0 && indeks < sesi.detik.length) {
    sesi.detik[indeks] = Math.round((sesi.detik[indeks] + detik) * 10) / 10;
  }
}

/**
 * Mengubah sesi menjadi catatan riwayat.
 * @param {Sesi} sesi
 * @param {Hasil} ringkas hasil penilaian
 * @returns {Riwayat}
 */
export function tutupSesi(sesi, ringkas, sekarang = Date.now()) {
  const akhir = sesi.mulai + sesi.durasi;
  return {
    id: sesi.id,
    jenis: sesi.jenis,
    paket: sesi.paket,
    formasi: sesi.formasi,
    netra: sesi.netra,
    mulai: sesi.mulai,
    selesai: Math.max(sesi.mulai, Math.min(sekarang, akhir)),
    durasi: sesi.durasi,
    habis: sekarang >= akhir,
    soal: sesi.soal,
    jawaban: sesi.jawaban,
    detik: sesi.detik.map((d) => Math.round(d)),
    hasil: ringkas,
  };
}
