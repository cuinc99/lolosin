// Keadaan satu sesi ujian. Fungsi murni, tanpa DOM, supaya mudah diuji.
import { idBaru } from './util.js';
import { menitUjian, URUTAN_SUBTES } from './skd.js';

export const MAKS_BURAM = 2000; // huruf per soal di kertas buram

/** @returns {Sesi} */
export function buatSesi({ jenis, paket = null, soal, formasi, netra = false, ketat = false, fokus = false, nama = '', skala = 1, sekarang = Date.now() }) {
  const n = soal.length;
  return {
    v: 1,
    id: idBaru(),
    jenis,
    paket,
    formasi,
    netra,
    ketat,
    nama,
    nomor: String(sekarang).slice(-8),
    mulai: sekarang,
    durasi: Math.round(menitUjian(formasi, netra) * skala) * 60000,
    soal: soal.map((s) => s.id),
    jawaban: Array(n).fill(null),
    detik: Array(n).fill(0),
    ragu: Array(n).fill(false),
    buram: Array(n).fill(''),
    pindah: fokus ? 0 : null, // berapa kali layar ujian ditinggalkan; null bila tidak dicatat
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

const subtesId = (id) => id.slice(3, 6); // 'P1-TWK-01' -> 'TWK'

/** @param {Sesi} sesi */
export const kosongPerSubtes = (sesi) =>
  Object.fromEntries(URUTAN_SUBTES.map((s) => [s, sesi.soal.filter((id, i) => subtesId(id) === s && sesi.jawaban[i] === null).length]));

/** Indeks soal pertama dan terakhir tiap subtes, untuk lompat antarsubtes. @param {Sesi} sesi */
export const rentangSubtes = (sesi) => URUTAN_SUBTES.flatMap((s) => {
  const awal = sesi.soal.findIndex((id) => subtesId(id) === s);
  return awal === -1 ? [] : [{ s, awal, akhir: sesi.soal.findLastIndex((id) => subtesId(id) === s) }];
});

/** @type {Record<string, [string, (sesi: Sesi, i: number) => boolean]>} */
export const SARING_NOMOR = {
  semua: ['Semua', () => true],
  kosong: ['Kosong', (sesi, i) => sesi.jawaban[i] === null],
  ragu: ['Ragu', (sesi, i) => sesi.ragu[i]],
  terjawab: ['Terjawab', (sesi, i) => sesi.jawaban[i] !== null],
};

/** @param {Sesi} sesi */
export function catatPindah(sesi) {
  if (sesi.pindah !== null) sesi.pindah += 1;
}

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
 * Mengubah sesi menjadi catatan riwayat. Kertas buram tidak ikut disimpan.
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
    ragu: sesi.ragu.flatMap((r, i) => (r ? [i] : [])),
    pindah: sesi.pindah,
    hasil: ringkas,
  };
}
