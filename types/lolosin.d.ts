// Bentuk data inti Lolosin. Global: langsung dipakai di JSDoc, mis. `@param {Soal[]} soal`.
// Data yang dibaca dari peramban disaring di public/js/simpanan.js; samakan bila bentuknya berubah.

type Subtes = 'TWK' | 'TIU' | 'TKP';
type JenisTes = 'paket' | 'acak' | 'kilat';
/** Indeks opsi 0-4, atau null bila kosong. */
type Jawaban = number | null;

interface Soal {
  /** Mis. "P1-TWK-01". Jangan diubah sesudah rilis: riwayat pengguna menyimpannya. */
  id: string;
  paket: number;
  subtes: Subtes;
  subtopik: string;
  tingkat: string;
  teks: string;
  /** Lima opsi. Jangan diubah urutannya sesudah rilis. Kosong pada sebagian soal figural. */
  opsi?: string[];
  figural?: any;
  /** TWK dan TIU saja. */
  kunci?: number;
  /** TKP saja: poin 1-5 per opsi. */
  bobot?: number[];
  pembahasan: string;
}

/** Ujian yang sedang berjalan (kunci localStorage `lolosin:ujian`). */
interface Sesi {
  v: number;
  id: string;
  jenis: JenisTes;
  paket: number | null;
  formasi: string;
  netra: boolean;
  ketat: boolean;
  nama: string;
  nomor: string;
  mulai: number;
  /** Milidetik. */
  durasi: number;
  soal: string[];
  jawaban: Jawaban[];
  detik: number[];
  ragu: boolean[];
  buram: string[];
  /** Berapa kali layar ditinggalkan; null bila tidak dicatat. */
  pindah: number | null;
  aktif: number;
  tab: string;
}

interface Tally { jumlah: number; maks: number; nilai: number; benar: number; kosong: number; detik: number }
interface Hasil {
  subtes: Record<Subtes, Tally>;
  subtopik: Record<string, Tally>;
  total: number;
  maks: number;
  jumlah: number;
}

/** Tes yang sudah selesai. */
interface Riwayat {
  id: string;
  jenis: JenisTes;
  paket: number | null;
  formasi: string;
  netra: boolean;
  mulai: number;
  selesai: number;
  durasi: number;
  habis: boolean;
  soal: string[];
  jawaban: Jawaban[];
  detik: number[];
  /** Indeks soal yang ditandai ragu (berbeda dari Sesi.ragu). */
  ragu: number[];
  pindah: number | null;
  hasil: Hasil;
}

interface Catatan {
  id: string;
  percobaan: string | null;
  dibuat: number;
  judul: string;
  /** Keluaran analisaAturan atau gabungAi. */
  analisa: any;
  centang: Record<string, boolean>;
  tulisan: string;
}

interface Ulang { kotak: number; jatuh: string; salah: number }

/** Seluruh data pengguna (kunci localStorage `lolosin:data`). Tanggal berbentuk YYYY-MM-DD. */
interface DataPengguna {
  versi: number;
  profil: { nama: string; formasi: string; netra: boolean; tanggalSkd: string; target: number | null };
  setelan: { tema: string; huruf: number; ai: boolean; ketat: boolean; fokus: boolean };
  riwayat: Riwayat[];
  latihan: { t: string; s: Record<string, number[]> }[];
  ulang: Record<string, Ulang>;
  tampil: Record<string, number>;
  catatan: Catatan[];
}

/** Keluaran setiap fungsi tampilan di public/js/tampilan/. */
interface Tampilan {
  el: HTMLElement;
  judul?: string;
  /** Tanpa kerangka situs (layar ujian). */
  polos?: boolean;
  /** Dipanggil saat tampilan ditinggalkan. */
  tutup?: () => void;
  /** true: jangan digambar ulang ketika tab lain mengubah data. */
  tahan?: () => boolean;
  /** true: tampilan sudah mengatur gulir dan fokus sendiri. */
  sesudah?: () => boolean | void;
}
