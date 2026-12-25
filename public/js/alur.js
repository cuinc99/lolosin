// Alur yang dipakai beberapa tampilan: memulai tes, menutup tes, dan meminta analisis.
import { simpanan, TAB } from './konteks.js';
import { muatBank, soalPaket, soalAcak } from './bank.js';
import { buatSesi, tutupSesi, sisaMs } from './ujian.js';
import { nilai } from './penilaian.js';
import { catatJawaban } from './ulang.js';
import { analisaAturan, gabungAi, ringkasanUntukAi } from './analisa.js';
import { mintaAi } from './ai.js';
import { hariIni, idBaru, keTanggal } from './util.js';

/** @type {Record<string, { judul: string, jenis: JenisTes, paket: number|null, skala: number }>} */
export const JENIS_TES = {
  'paket-1': { judul: 'Paket 1', jenis: 'paket', paket: 1, skala: 1 },
  'paket-2': { judul: 'Paket 2', jenis: 'paket', paket: 2, skala: 1 },
  'paket-3': { judul: 'Paket 3', jenis: 'paket', paket: 3, skala: 1 },
  acak: { judul: 'Paket acak', jenis: 'acak', paket: null, skala: 1 },
  kilat: { judul: 'Tes kilat', jenis: 'kilat', paket: null, skala: 0.2 },
};
export const judulTes = (r) => (r.jenis === 'paket' ? `Paket ${r.paket}` : r.jenis === 'kilat' ? 'Tes kilat' : 'Paket acak');

/** @param {string} kunci kunci JENIS_TES */
export async function mulaiTes(kunci) {
  const t = JENIS_TES[kunci];
  const { semua } = await muatBank();
  // Tab lain bisa sudah memulai ujian sejak layar konfirmasi dibuka; sesinya tidak boleh ditimpa.
  if (simpanan.bacaUjian()) return null;
  const { profil, setelan, tampil } = simpanan.data;
  const soal = t.jenis === 'paket' ? soalPaket(semua, t.paket) : soalAcak(semua, { skala: t.skala, tampil });
  const sesi = buatSesi({ ...t, soal, formasi: profil.formasi, netra: profil.netra, ketat: setelan.ketat, fokus: setelan.fokus, nama: profil.nama });
  sesi.tab = TAB;
  simpanan.simpanUjian(sesi);
  return sesi;
}

/** Menilai dan menyimpan tes, memperbarui bank kesalahan, lalu membuat Catatan Belajar. @param {Sesi} sesi */
export async function selesaikanTes(sesi) {
  const { peta } = await muatBank();
  simpanan.muatUlang(); // tab lain bisa sudah menambah hasil
  const { data } = simpanan;
  const sudah = data.riwayat.find((r) => r.id === sesi.id);
  if (sudah) {
    simpanan.hapusUjian();
    return sudah;
  }
  const soal = sesi.soal.map((id) => peta.get(id));
  const riwayat = tutupSesi(sesi, nilai(soal, sesi.jawaban, sesi.detik));
  const tanggal = keTanggal(new Date(riwayat.selesai));
  const lalu = [...data.riwayat];
  const analisa = analisaAturan({ riwayat, peta, lalu, hariIni: hariIni(), tanggalSkd: data.profil.tanggalSkd });
  soal.forEach((q, i) => {
    catatJawaban(data.ulang, q, riwayat.jawaban[i], tanggal);
    data.tampil[q.id] = (data.tampil[q.id] || 0) + 1;
  });
  data.riwayat.push(riwayat);
  const catatan = { id: idBaru(), percobaan: riwayat.id, dibuat: Date.now(), judul: judulTes(riwayat), analisa, centang: {}, tulisan: '' };
  data.catatan.push(catatan);
  simpanan.simpan();
  simpanan.hapusUjian();
  if (data.setelan.ai) mintaAnalisisAi(catatan.id);
  return riwayat;
}

/** Bila waktu sudah habis ketika aplikasi tertutup, tes langsung ditutup dan dinilai. */
export async function periksaTesHabis() {
  const sesi = simpanan.bacaUjian();
  if (!sesi || sisaMs(sesi) > 0) return null;
  return selesaikanTes(sesi);
}

// ---- analisis AI: keadaan sementara per catatan ----
const keadaan = new Map(); // id catatan -> 'minta' | sebab kegagalan
export const keadaanAi = (id) => keadaan.get(id);

export async function mintaAnalisisAi(id) {
  if (keadaan.get(id) === 'minta') return;
  const c = simpanan.data.catatan.find((x) => x.id === id);
  if (!c?.analisa) return;
  keadaan.set(id, 'minta');
  umumkan(id);
  const konteks = { hariIni: hariIni(), tanggalSkd: simpanan.data.profil.tanggalSkd };
  const lalu = simpanan.data.riwayat.filter((r) => r.id !== c.percobaan && r.selesai < c.dibuat);
  const jawab = await mintaAi(ringkasanUntukAi(c.analisa, { ...konteks, lalu }));
  const kini = simpanan.data.catatan.find((x) => x.id === id); // data bisa berganti selama menunggu
  if (jawab.data && kini?.analisa) {
    kini.analisa = gabungAi(kini.analisa, jawab.data, { ...konteks, susunUlang: Object.keys(kini.centang).length === 0 });
    simpanan.simpan();
    keadaan.delete(id);
  } else {
    keadaan.set(id, jawab.sebab || 'gagal');
  }
  umumkan(id);
}
const umumkan = (id) => dispatchEvent(new CustomEvent('lolosin:analisis', { detail: id }));
