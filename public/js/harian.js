// Belajar hari ini: sepuluh soal dari yang pernah salah dan dari topik yang belum kuat. Logika murni tanpa DOM.
import { soalLatihan } from './bank.js';
import { cekAmbang } from './penilaian.js';
import { SUBTOPIK, URUTAN_SUBTOPIK } from './skd.js';
import { golongan, penguasaan } from './statistik.js';
import { siapDiulang } from './ulang.js';

export const JUMLAH_HARIAN = 10;
/** Sisanya selalu soal baru, supaya daftar ulangan yang panjang tidak menghabiskan latihan. */
const MAKS_ULANG = 5;
/** Topik yang belum pernah dicoba dianggap cukup: tidak dilupakan, tetapi kalah dari yang terbukti lemah. */
const PERSEN_BELUM = { TWK: 60, TIU: 60, TKP: 80 };

/** Topik yang belum kuat, dari yang paling banyak menyisakan poin di ujian. @param {DataPengguna} data @returns {string[]} */
export function topikBelumKuat(data) {
  const p = penguasaan(data);
  const terakhir = data.riwayat.at(-1);
  // Bagian yang belum mencapai nilai minimal didahulukan, sama seperti "Pelajari ini dulu" di halaman nilai.
  const kurang = new Set(terakhir ? cekAmbang(terakhir.hasil, terakhir.formasi).rincian.filter((r) => !r.lolos).map((r) => r.kunci) : []);
  return URUTAN_SUBTOPIK
    .map((s) => {
      const { subtes, jumlah } = SUBTOPIK[s];
      const persen = p[s]?.persen ?? PERSEN_BELUM[subtes];
      const g = golongan(s, persen);
      return { s, g, bobot: (100 - persen) * jumlah * (kurang.has(subtes) || kurang.has('total') ? 2 : 1) * (g === 'lemah' ? 1.3 : 1) };
    })
    .filter((x) => x.g !== 'kuat')
    .sort((a, b) => b.bobot - a.bobot)
    .map((x) => x.s);
}

/**
 * Isi latihan hari ini. `topik` kosong berarti semua topik sudah kuat dan soalnya campuran.
 * @param {DataPengguna} data @param {string} hari YYYY-MM-DD
 * @returns {{ ulang: string[], topik: { s: string, jumlah: number }[], baru: number }}
 */
export function rencanaHarian(data, hari) {
  const ulang = siapDiulang(data.ulang, hari).slice(0, MAKS_ULANG);
  const baru = JUMLAH_HARIAN - ulang.length;
  const topik = topikBelumKuat(data).slice(0, baru > MAKS_ULANG ? 3 : 2);
  return { ulang, baru, topik: topik.map((s, i) => ({ s, jumlah: Math.floor(baru / topik.length) + (i < baru % topik.length ? 1 : 0) })) };
}

/** @param {DataPengguna} data @param {string} hari @param {() => number} [rng] @returns {string[]} id soal */
export function soalHarian(data, hari, rng = Math.random) {
  const { ulang, topik, baru } = rencanaHarian(data, hari);
  const pilih = (subtopik, jumlah) => soalLatihan({ subtopik, jumlah, tampil: data.tampil, kecuali: ulang, rng });
  return [...ulang, ...(topik.length ? topik.flatMap((t) => pilih([t.s], t.jumlah)) : pilih(URUTAN_SUBTOPIK, baru))];
}

/** Banyaknya soal latihan yang dijawab pada satu hari. @param {DataPengguna} data @param {string} hari */
export const dijawabPada = (data, hari) =>
  data.latihan.filter((x) => x.t === hari).flatMap((x) => Object.values(x.s)).reduce((n, [jumlah]) => n + jumlah, 0);
