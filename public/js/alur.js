// Alur yang dipakai beberapa tampilan: memulai tes, menutup tes, dan meminta saran AI.
import { simpanan, TAB } from './konteks.js';
import { muatSoal, soalPaket, soalSingkat, SEMUA_PAKET } from './bank.js';
import { buatSesi, tutupSesi, sisaMs } from './ujian.js';
import { nilai } from './penilaian.js';
import { catatJawaban } from './ulang.js';
import { ringkasanUntukAi } from './analisa.js';
import { mintaAi } from './ai.js';
import { hariIni, idBaru, keTanggal } from './util.js';

const DETIK_TERBACA = 5;

/** @typedef {{ judul: string, jenis: JenisTes, paket: number|null, skala: number, jumlah: number }} InfoTes */

/** `kunci` seperti di alamat: "paket-7" atau "kilat". @param {string} kunci @returns {InfoTes|null} */
export function infoTes(kunci) {
  if (kunci === 'kilat') return { judul: 'Tes singkat', jenis: 'kilat', paket: null, skala: 0.2, jumlah: 22 };
  const paket = Number(/^paket-(\d{1,2})$/.exec(kunci || '')?.[1]);
  return SEMUA_PAKET.includes(paket) ? { judul: `Paket ${paket}`, jenis: 'paket', paket, skala: 1, jumlah: 110 } : null;
}
export const judulTes = (r) => (r.jenis === 'paket' ? `Paket ${r.paket}` : r.jenis === 'kilat' ? 'Tes singkat' : 'Paket acak');

/** @param {string} kunci */
export async function mulaiTes(kunci) {
  const t = infoTes(kunci);
  const soal = t.jenis === 'paket' ? soalPaket(t.paket) : soalSingkat({ skala: t.skala, tampil: simpanan.data.tampil });
  await muatSoal(soal); // isi soal harus sudah ada sebelum waktu berjalan
  // Tab lain bisa sudah memulai ujian sejak layar persiapan dibuka; sesinya tidak boleh ditimpa.
  if (simpanan.bacaUjian()) return null;
  const { profil } = simpanan.data;
  const sesi = buatSesi({ ...t, soal, formasi: profil.formasi, netra: profil.netra, nama: profil.nama });
  sesi.tab = TAB;
  simpanan.simpanUjian(sesi);
  return sesi;
}

/** Menilai dan menyimpan tes, lalu memperbarui daftar soal yang salah. @param {Sesi} sesi */
export async function selesaikanTes(sesi) {
  const peta = await muatSoal(sesi.soal);
  simpanan.muatUlang(); // tab lain bisa sudah menambah hasil
  const { data } = simpanan;
  const sudah = data.riwayat.find((r) => r.id === sesi.id);
  if (sudah) {
    simpanan.tutupUjian(sesi);
    return sudah;
  }
  const soal = sesi.soal.map((id) => peta.get(id));
  const riwayat = tutupSesi(sesi, nilai(soal, sesi.jawaban, sesi.detik));
  const tanggal = keTanggal(new Date(riwayat.selesai));
  soal.forEach((q, i) => {
    // Soal kosong yang tidak sempat dibaca tidak dianggap salah, supaya daftar ulangan tetap wajar.
    if (riwayat.jawaban[i] === null && riwayat.detik[i] < DETIK_TERBACA) return;
    catatJawaban(data.ulang, q, riwayat.jawaban[i], tanggal);
    data.tampil[q.id] = (data.tampil[q.id] || 0) + 1;
  });
  data.riwayat.push(riwayat);
  simpanan.tutupUjian(sesi);
  // Meminta peramban tidak membuang data ini saat memori perangkat menipis. Ditolak pun tidak apa-apa.
  globalThis.navigator?.storage?.persist?.().catch(() => {});
  return riwayat;
}

/** Bila waktu sudah habis ketika aplikasi tertutup, tes langsung ditutup dan dinilai. */
export async function periksaTesHabis() {
  const sesi = simpanan.bacaUjian();
  if (!sesi || sisaMs(sesi) > 0) return null;
  return selesaikanTes(sesi);
}

// ---- catatan per hasil tes: tulisan pengguna dan saran AI ----
export const catatanTes = (idTes) => simpanan.data.catatan.find((c) => c.percobaan === idTes);

/** Mengubah catatan satu tes, membuatnya bila belum ada. @param {Riwayat} r @param {Partial<Catatan>} isi @returns {boolean} tersimpan permanen */
export function ubahCatatan(r, isi) {
  let c = catatanTes(r.id);
  if (!c) {
    c = { id: idBaru(), percobaan: r.id, dibuat: Date.now(), judul: judulTes(r), ai: null, tulisan: '' };
    simpanan.data.catatan.push(c);
  }
  Object.assign(c, isi);
  return simpanan.simpan();
}

/** @type {Map<string, Promise<{ ai?: SaranAi, sebab?: string }>>} */
const berjalan = new Map();
/** Permintaan yang masih ditunggu, bila pengguna meninggalkan lalu kembali ke halaman nilai. */
export const saranBerjalan = (idTes) => berjalan.get(idTes);

/** Meminta saran AI untuk satu hasil tes. Dua ketukan hanya menjadi satu permintaan. */
export function mintaSaranAi(idTes) {
  if (!berjalan.has(idTes)) berjalan.set(idTes, ambilSaran(idTes).finally(() => berjalan.delete(idTes)));
  return berjalan.get(idTes);
}
/** @returns {Promise<{ ai?: SaranAi, sebab?: string }>} */
async function ambilSaran(idTes) {
  const r = simpanan.data.riwayat.find((x) => x.id === idTes);
  if (!r) return { sebab: 'gagal' };
  const lalu = simpanan.data.riwayat.filter((x) => x.selesai < r.selesai);
  const jawab = await mintaAi(ringkasanUntukAi(r, { hariIni: hariIni(), tanggalSkd: simpanan.data.profil.tanggalSkd, lalu }));
  if (!jawab.data) return { sebab: jawab.sebab || 'gagal' };
  const kini = simpanan.data.riwayat.find((x) => x.id === idTes); // data bisa berganti selama menunggu
  if (kini) ubahCatatan(kini, { ai: jawab.data });
  return { ai: jawab.data };
}
