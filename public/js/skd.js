// Aturan SKD CPNS 2026. Sumber: KepmenPANRB 674/2026 (lihat RISET.md).
import { PENGGANTI } from './pengganti.js';

// `awam` dan `uraian` dipakai di layar supaya singkatannya tidak perlu dihafal.
export const SUBTES = {
  TWK: { nama: 'Tes Wawasan Kebangsaan', awam: 'Wawasan Kebangsaan', uraian: 'Pancasila, UUD 1945, sejarah, bela negara, dan bahasa Indonesia', jumlah: 30, maks: 150 },
  TIU: { nama: 'Tes Intelegensia Umum', awam: 'Kemampuan Berpikir', uraian: 'Logika, hitungan, dan pola gambar', jumlah: 35, maks: 175 },
  TKP: { nama: 'Tes Karakteristik Pribadi', awam: 'Sikap Pribadi', uraian: 'Cara Anda bersikap saat bekerja dan melayani warga', jumlah: 45, maks: 225 },
};
/** @type {Subtes[]} */
export const URUTAN_SUBTES = ['TWK', 'TIU', 'TKP'];
export const JUMLAH_SOAL = 110;
export const NILAI_MAKS = 550;
export const JUMLAH_PAKET = 20;

// `jumlah` = pembagian soal per paket di Lolosin. Kepmen hanya menetapkan jumlah per subtes.
// Urutan dan jumlahnya menentukan nomor soal di setiap paket (lihat `subtopikId`), jadi jangan diubah.
export const SUBTOPIK = {
  nasionalisme: { subtes: 'TWK', nama: 'Nasionalisme', jumlah: 5 },
  integritas: { subtes: 'TWK', nama: 'Integritas', jumlah: 5 },
  'bela-negara': { subtes: 'TWK', nama: 'Bela negara', jumlah: 5 },
  konsensus: { subtes: 'TWK', nama: 'Pancasila, UUD 1945, NKRI, dan Bhinneka', jumlah: 9 },
  bahasa: { subtes: 'TWK', nama: 'Bahasa Indonesia', jumlah: 6 },
  silogisme: { subtes: 'TIU', nama: 'Silogisme (menarik simpulan)', jumlah: 4 },
  induktif: { subtes: 'TIU', nama: 'Penalaran induktif', jumlah: 4 },
  analitis: { subtes: 'TIU', nama: 'Analitis (menyusun urutan)', jumlah: 5 },
  berhitung: { subtes: 'TIU', nama: 'Berhitung', jumlah: 4 },
  deret: { subtes: 'TIU', nama: 'Deret angka', jumlah: 4 },
  perbandingan: { subtes: 'TIU', nama: 'Perbandingan data', jumlah: 4 },
  cerita: { subtes: 'TIU', nama: 'Soal cerita', jumlah: 4 },
  serial: { subtes: 'TIU', nama: 'Urutan gambar', jumlah: 2 },
  analogi: { subtes: 'TIU', nama: 'Hubungan gambar', jumlah: 2 },
  matriks: { subtes: 'TIU', nama: 'Matriks gambar', jumlah: 2 },
  pelayanan: { subtes: 'TKP', nama: 'Pelayanan publik', jumlah: 8 },
  jejaring: { subtes: 'TKP', nama: 'Jejaring kerja', jumlah: 8 },
  sosbud: { subtes: 'TKP', nama: 'Sosial budaya', jumlah: 7 },
  tik: { subtes: 'TKP', nama: 'Teknologi informasi', jumlah: 7 },
  profesionalisme: { subtes: 'TKP', nama: 'Profesionalisme', jumlah: 8 },
  antiradikal: { subtes: 'TKP', nama: 'Anti radikalisme', jumlah: 7 },
};
export const URUTAN_SUBTOPIK = Object.keys(SUBTOPIK);
export const subtopikDari = (subtes) => URUTAN_SUBTOPIK.filter((s) => SUBTOPIK[s].subtes === subtes);

// ---- nomor soal: "P12-TIU-07" ----
const dua = (n) => String(n).padStart(2, '0');
export const susunId = (paket, subtes, nomor) => `P${paket}-${subtes}-${dua(nomor)}`;
export function uraiId(id) {
  const [p, subtes, n] = id.split('-');
  return { paket: Number(p.slice(1)), subtes: /** @type {Subtes} */ (subtes), nomor: Number(n) };
}
/** Nomor ke-n suatu subtes selalu milik subtopik yang sama di semua paket. */
const NOMOR = Object.fromEntries(URUTAN_SUBTES.map((t) => [t, subtopikDari(t).flatMap((s) => Array(SUBTOPIK[s].jumlah).fill(s))]));
const diganti = (paket, subtes) => PENGGANTI[subtes][paket - 1] ?? [];
/** Soal pengganti mewarisi subtopik soal yang digantikannya. */
export function subtopikId(id) {
  const { paket, subtes, nomor } = uraiId(id);
  const { jumlah } = SUBTES[subtes];
  return NOMOR[subtes][(nomor <= jumlah ? nomor : diganti(paket, subtes)[nomor - jumlah - 1]) - 1];
}
/** Nomor soal yang dipakai sekarang, urut: soal lama, atau penggantinya di tempat yang sama. @param {number} paket @param {Subtes} subtes */
export const nomorAktif = (paket, subtes) => Array.from({ length: SUBTES[subtes].jumlah }, (_, i) => {
  const k = diganti(paket, subtes).indexOf(i + 1);
  return k < 0 ? i + 1 : SUBTES[subtes].jumlah + k + 1;
});
/** Jumlah soal di satu berkas: yang dipakai dan yang sudah digantikan. @param {number} paket @param {Subtes} subtes */
export const jumlahTersimpan = (paket, subtes) => SUBTES[subtes].jumlah + diganti(paket, subtes).length;
/** Benar hanya untuk id yang ada di bank, termasuk soal yang sudah digantikan. */
export const idSah = (id) => typeof id === 'string' && /^P([1-9]|1\d|20)-(TWK|TIU|TKP)-\d\d$/.test(id) && subtopikId(id) !== undefined;
export const nomorSubtopik = (s) => NOMOR[SUBTOPIK[s].subtes].flatMap((x, i) => (x === s ? [i + 1] : []));

// Lampiran II huruf B dan C. `null` berarti tidak ada angka tetap.
export const FORMASI = {
  umum: { nama: 'Umum', ambang: { TWK: 65, TIU: 80, TKP: 166 } },
  cumlaude: { nama: 'Lulusan terbaik (cum laude)', ambang: { TIU: 85, total: 311 } },
  diaspora: { nama: 'Diaspora', ambang: { TIU: 85, total: 311 } },
  disabilitas: { nama: 'Penyandang disabilitas', ambang: { TIU: 60, total: 286 } },
  papua: { nama: 'Putra/putri Papua', ambang: { TIU: 60, total: 286 } },
  olahragawan: { nama: 'Olahragawan berprestasi', ambang: null },
};

export const MENIT_UJIAN = 100;
export const MENIT_UJIAN_NETRA = 130;
export const menitUjian = (formasi, netra) =>
  formasi === 'disabilitas' && netra ? MENIT_UJIAN_NETRA : MENIT_UJIAN;

export const JADWAL = { skdMulai: '2027-02-02', skdSelesai: '2027-02-21' };

export const LABEL_OPSI = ['A', 'B', 'C', 'D', 'E'];
