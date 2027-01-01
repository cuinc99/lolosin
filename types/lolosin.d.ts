// Bentuk data inti Lolosin. Global: langsung dipakai di JSDoc, mis. `@param {Soal[]} soal`.
// Data yang dibaca dari peramban disaring di public/js/simpanan.js; samakan bila bentuknya berubah.

type Subtes = 'TWK' | 'TIU' | 'TKP';
/** 'acak' hanya ada pada riwayat dari versi lama. */
type JenisTes = 'paket' | 'acak' | 'kilat';
/** Indeks opsi 0-4, atau null bila kosong. */
type Jawaban = number | null;

interface Uraian {
  inti: string;
  langkah: { judul: string; jelas: string; hitung: string[] }[];
  jebakan?: string;
  /** Alasan untuk kelima pilihan, menurut indeksnya. */
  alasan: Record<number, string>;
  /** Deret angka satu baris: kotak dan lompatannya. */
  pola?: {
    kotak: { posisi: number; nilai: string; kosong: boolean }[];
    lompatan: string[];
  }[];
  /** Perbandingan dua nilai. `p` berisi "?" bila hubungannya tidak dapat ditentukan. */
  banding?: { nama: [string, string]; p: string; q: string };
}

/** Di berkas public/soal/*.json, `paket`, `subtes`, dan `subtopik` tidak ditulis: ketiganya dibaca dari `id`. */
interface Soal {
  /** Mis. "P1-TWK-01". Jangan diubah sesudah rilis: riwayat pengguna menyimpannya. */
  id: string;
  paket: number;
  subtes: Subtes;
  subtopik: string;
  tingkat: string;
  teks: string;
  /** Deret berbentuk tabel: isi tiap baris, "?" untuk yang dicari. */
  tabel?: string[][];
  /** Lima opsi. Jangan diubah urutannya sesudah rilis. Pada soal figural berisi deskripsi gambarnya. */
  opsi: string[];
  figural?: any;
  /** TWK dan TIU saja. */
  kunci?: number;
  /** TKP saja: poin 1-5 per opsi. */
  bobot?: number[];
  pembahasan: string;
  uraian: Uraian;
  rujukan?: string;
}

/** Ujian yang sedang berjalan (kunci localStorage `lolosin:ujian`). */
interface Sesi {
  v: number;
  id: string;
  jenis: JenisTes;
  paket: number | null;
  formasi: string;
  netra: boolean;
  nama: string;
  mulai: number;
  /** Milidetik. */
  durasi: number;
  soal: string[];
  jawaban: Jawaban[];
  detik: number[];
  /** Tanda ragu-ragu per soal. Hanya selama ujian; tidak ikut ke riwayat. */
  ragu: boolean[];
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
  hasil: Hasil;
}

/** Keluaran /api/analisa sesudah disaring `saringAi`. */
interface SaranAi {
  model: string;
  ringkasan: string;
  kekuatan: string[];
  kelemahan: string[];
  waktu: string;
  fokus: { s: string; saran: string }[];
}

/** Tulisan pengguna dan saran AI untuk satu hasil tes. `percobaan` null: catatan bebas dari versi lama. */
interface Catatan {
  id: string;
  percobaan: string | null;
  dibuat: number;
  judul: string;
  ai: SaranAi | null;
  tulisan: string;
}

interface Ulang { kotak: number; jatuh: string; salah: number }

/** Seluruh data pengguna (kunci localStorage `lolosin:data`). Tanggal berbentuk YYYY-MM-DD. */
interface DataPengguna {
  versi: number;
  profil: { nama: string; formasi: string; netra: boolean; tanggalSkd: string };
  setelan: { tema: string; huruf: number };
  riwayat: Riwayat[];
  /** Per hari: subtopik -> [jumlah, nilai, nilai maksimum, detik]. */
  latihan: { t: string; s: Record<string, number[]> }[];
  ulang: Record<string, Ulang>;
  /** Berapa kali tiap soal pernah tampil. */
  tampil: Record<string, number>;
  catatan: Catatan[];
  /** Id soal yang sudah dilaporkan keliru dari perangkat ini. */
  lapor: string[];
  /** Kapan cadangan terakhir dibuat (milidetik); 0 berarti belum pernah. */
  cadangan: number;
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
