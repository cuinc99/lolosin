// Aturan SKD CPNS 2026. Sumber: KepmenPANRB 674/2026 (lihat RISET.md).

export const SUBTES = {
  TWK: { nama: 'Tes Wawasan Kebangsaan', jumlah: 30, maks: 150 },
  TIU: { nama: 'Tes Intelegensia Umum', jumlah: 35, maks: 175 },
  TKP: { nama: 'Tes Karakteristik Pribadi', jumlah: 45, maks: 225 },
};
export const URUTAN_SUBTES = ['TWK', 'TIU', 'TKP'];
export const JUMLAH_SOAL = 110;
export const NILAI_MAKS = 550;

// `jumlah` = pembagian soal per paket di Lolosin. Kepmen hanya menetapkan jumlah per subtes.
export const SUBTOPIK = {
  nasionalisme: { subtes: 'TWK', nama: 'Nasionalisme', jumlah: 5 },
  integritas: { subtes: 'TWK', nama: 'Integritas', jumlah: 5 },
  'bela-negara': { subtes: 'TWK', nama: 'Bela negara', jumlah: 5 },
  konsensus: { subtes: 'TWK', nama: 'Empat konsensus kebangsaan', jumlah: 9 },
  bahasa: { subtes: 'TWK', nama: 'Bahasa Indonesia', jumlah: 6 },
  silogisme: { subtes: 'TIU', nama: 'Silogisme', kelompok: 'Verbal', jumlah: 4 },
  induktif: { subtes: 'TIU', nama: 'Penalaran induktif', kelompok: 'Verbal', jumlah: 4 },
  analitis: { subtes: 'TIU', nama: 'Analitis', kelompok: 'Verbal', jumlah: 5 },
  berhitung: { subtes: 'TIU', nama: 'Berhitung', kelompok: 'Numerik', jumlah: 4 },
  deret: { subtes: 'TIU', nama: 'Deret angka', kelompok: 'Numerik', jumlah: 4 },
  perbandingan: { subtes: 'TIU', nama: 'Perbandingan kuantitatif', kelompok: 'Numerik', jumlah: 4 },
  cerita: { subtes: 'TIU', nama: 'Soal cerita', kelompok: 'Numerik', jumlah: 4 },
  serial: { subtes: 'TIU', nama: 'Serial gambar', kelompok: 'Figural', jumlah: 2 },
  analogi: { subtes: 'TIU', nama: 'Analogi gambar', kelompok: 'Figural', jumlah: 2 },
  matriks: { subtes: 'TIU', nama: 'Penalaran matriks', kelompok: 'Figural', jumlah: 2 },
  pelayanan: { subtes: 'TKP', nama: 'Pelayanan publik', jumlah: 8 },
  jejaring: { subtes: 'TKP', nama: 'Jejaring kerja', jumlah: 8 },
  sosbud: { subtes: 'TKP', nama: 'Sosial budaya', jumlah: 7 },
  tik: { subtes: 'TKP', nama: 'Adaptasi terhadap TIK', jumlah: 7 },
  profesionalisme: { subtes: 'TKP', nama: 'Profesionalisme', jumlah: 8 },
  antiradikal: { subtes: 'TKP', nama: 'Anti radikalisme', jumlah: 7 },
};
export const URUTAN_SUBTOPIK = Object.keys(SUBTOPIK);
export const subtopikDari = (subtes) => URUTAN_SUBTOPIK.filter((s) => SUBTOPIK[s].subtes === subtes);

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
/** Jatah waktu rata-rata satu soal: 54 detik, atau 70 detik untuk waktu ujian 130 menit. */
export const detikPerSoal = (formasi, netra) => Math.floor((menitUjian(formasi, netra) * 60) / JUMLAH_SOAL);

export const JADWAL = {
  skdMulai: '2027-02-02',
  skdSelesai: '2027-02-21',
  pengumuman: '1–7 Maret 2027',
};

export const LABEL_OPSI = ['A', 'B', 'C', 'D', 'E'];
