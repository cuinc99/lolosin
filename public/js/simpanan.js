// Penyimpanan di peramban (localStorage). Semua data yang masuk, baik dari cache maupun
// dari berkas impor, disaring lewat `rapikan` sehingga data rusak tidak menjatuhkan aplikasi.
import { FORMASI, JADWAL, JUMLAH_PAKET, SUBTOPIK, URUTAN_SUBTES, uraiId } from './skd.js';
import { saringAi } from './ai.js';
import { tanggalSah, idBaru } from './util.js';

const KUNCI = 'lolosin:data';
const KUNCI_UJIAN = 'lolosin:ujian';
const KUNCI_RUSAK = 'lolosin:rusak';
const MAKS_RIWAYAT = 150;
const MAKS_LATIHAN = 300;
const MAKS_CATATAN = 60;
const MAKS_LAPOR = 500;
// Persis id yang ada di bank: paket 1-20, TWK 01-30, TIU 01-35, TKP 01-45.
export const POLA_ID = /^P([1-9]|1\d|20)-(TWK-(0[1-9]|[12]\d|30)|TIU-(0[1-9]|[12]\d|3[0-5])|TKP-(0[1-9]|[1-3]\d|4[0-5]))$/;

/** @returns {DataPengguna} */
export const dataBawaan = () => ({
  versi: 1,
  profil: { nama: '', formasi: 'umum', netra: false, tanggalSkd: JADWAL.skdMulai },
  setelan: { tema: 'sistem', huruf: 0 },
  riwayat: [],
  latihan: [],
  ulang: {},
  tampil: {},
  catatan: [],
  lapor: [],
  cadangan: 0,
});

// ---- penyaring kecil ----
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const lar = (x) => (Array.isArray(x) ? x : []);
const teks = (x, maks) => (typeof x === 'string' ? x.slice(0, maks) : '');
const angka = (x, min, maks, bawaan = min) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(maks, Math.max(min, x)) : bawaan);
const bulatSah = (x, min, maks) => Number.isInteger(x) && x >= min && x <= maks;
const idAman = (x) => (typeof x === 'string' && /^[a-z0-9-]{1,40}$/i.test(x) ? x : null);

const rapikanTally = (t) => {
  const o = obj(t);
  const hasil = {};
  for (const k of ['jumlah', 'maks', 'nilai', 'benar', 'kosong', 'detik']) hasil[k] = angka(o[k], 0, 1e6);
  return hasil;
};

function rapikanHasil(x) {
  const o = obj(x);
  const subtes = /** @type {Record<Subtes, Tally>} */ ({});
  for (const s of URUTAN_SUBTES) subtes[s] = rapikanTally(obj(o.subtes)[s]);
  const subtopik = {};
  for (const s of Object.keys(SUBTOPIK)) if (Object.hasOwn(obj(o.subtopik), s)) subtopik[s] = rapikanTally(o.subtopik[s]);
  return {
    subtes,
    subtopik,
    total: URUTAN_SUBTES.reduce((a, s) => a + subtes[s].nilai, 0),
    maks: URUTAN_SUBTES.reduce((a, s) => a + subtes[s].maks, 0),
    jumlah: URUTAN_SUBTES.reduce((a, s) => a + subtes[s].jumlah, 0),
  };
}

const jawabanSah = (j) => j === null || bulatSah(j, 0, 4);
const daftarSoalSah = (soal) => soal.length > 0 && soal.length <= 110 && new Set(soal).size === soal.length && soal.every((id) => typeof id === 'string' && POLA_ID.test(id));

/** @returns {Riwayat|null} */
function rapikanRiwayat(x) {
  const o = obj(x);
  const soal = lar(o.soal);
  const id = idAman(o.id);
  if (!id || !daftarSoalSah(soal) || !Number.isFinite(o.mulai) || !Number.isFinite(o.selesai)) return null;
  const jawaban = lar(o.jawaban);
  if (jawaban.length !== soal.length || !jawaban.every(jawabanSah)) return null;
  const hasil = rapikanHasil(o.hasil);
  if (!URUTAN_SUBTES.every((s) => hasil.subtes[s].jumlah === soal.filter((q) => uraiId(q).subtes === s).length)) return null;
  return {
    id,
    jenis: ['paket', 'acak', 'kilat'].includes(o.jenis) ? o.jenis : 'acak',
    paket: bulatSah(o.paket, 1, JUMLAH_PAKET) ? o.paket : null,
    formasi: Object.hasOwn(FORMASI, o.formasi) ? o.formasi : 'umum',
    netra: o.netra === true,
    mulai: o.mulai,
    selesai: o.selesai,
    durasi: angka(o.durasi, 0, 1e8),
    habis: o.habis === true,
    soal: [...soal],
    jawaban: [...jawaban],
    detik: soal.map((_, i) => angka(lar(o.detik)[i], 0, 1e5)),
    hasil,
  };
}

function rapikanLatihan(x) {
  const o = obj(x);
  const s = {};
  for (const [k, v] of Object.entries(obj(o.s))) {
    if (Object.hasOwn(SUBTOPIK, k) && Array.isArray(v) && v.length === 4) s[k] = v.map((n) => angka(n, 0, 1e6));
  }
  return tanggalSah(o.t) && Object.keys(s).length ? { t: o.t, s } : null;
}

/**
 * Catatan versi lama menyimpan analisis dan rencana harian. Yang dibawa hanya tulisan pengguna dan
 * saran AI; analisis kini dihitung ulang dari riwayat. @returns {Catatan|null}
 */
function rapikanCatatan(x) {
  const o = obj(x);
  const id = idAman(o.id);
  if (!id || !Number.isFinite(o.dibuat)) return null;
  const ai = saringAi(o.ai ?? obj(o.analisa).ai);
  return { id, percobaan: idAman(o.percobaan), dibuat: o.dibuat, judul: teks(o.judul, 120) || 'Catatan', ai, tulisan: teks(o.tulisan, 20000) };
}
const berisi = (c) => Boolean(c.tulisan.trim() || c.ai);

function rapikanUlang(x) {
  const hasil = {};
  for (const [id, v] of Object.entries(obj(x))) {
    const o = obj(v);
    if (POLA_ID.test(id) && bulatSah(o.kotak, 1, 5) && tanggalSah(o.jatuh)) {
      hasil[id] = { kotak: o.kotak, jatuh: o.jatuh, salah: angka(o.salah, 1, 999, 1) };
    }
  }
  return hasil;
}

const rapikanTampil = (x) =>
  Object.fromEntries(Object.entries(obj(x)).filter(([id, n]) => POLA_ID.test(id) && bulatSah(n, 1, 9999)));

/** Di atas batas, yang dibuang lebih dulu catatan tertua tanpa tulisan pengguna; yang terbaru selalu tinggal. */
function pangkasCatatan(catatan) {
  const lebih = catatan.length - MAKS_CATATAN;
  if (lebih <= 0) return catatan;
  const buang = new Set(catatan.slice(0, -1)
    .sort((a, b) => Number(Boolean(a.tulisan)) - Number(Boolean(b.tulisan)) || a.dibuat - b.dibuat)
    .slice(0, lebih));
  return catatan.filter((c) => !buang.has(c));
}

/** Menyaring data apa pun menjadi data yang sah. Bagian yang rusak dibuang dan dihitung. @returns {{ data: DataPengguna, dibuang: number }} */
export function rapikan(mentah) {
  const o = obj(mentah);
  const d = dataBawaan();
  let dibuang = 0;
  const saring = (x, f, maks) => {
    const asal = lar(x);
    const lihat = new Set();
    const bersih = asal.map(f).filter((v) => {
      if (!v || (v.id && lihat.has(v.id))) return false;
      if (v.id) lihat.add(v.id);
      return true;
    });
    dibuang += asal.length - bersih.length;
    return bersih.slice(-maks);
  };
  const p = obj(o.profil);
  d.profil.nama = teks(p.nama, 40).trim();
  if (Object.hasOwn(FORMASI, p.formasi)) d.profil.formasi = p.formasi;
  d.profil.netra = p.netra === true;
  if (tanggalSah(p.tanggalSkd)) d.profil.tanggalSkd = p.tanggalSkd;
  const s = obj(o.setelan);
  if (['sistem', 'terang', 'gelap'].includes(s.tema)) d.setelan.tema = s.tema;
  if (bulatSah(s.huruf, -1, 3)) d.setelan.huruf = s.huruf;
  d.riwayat = saring(o.riwayat, rapikanRiwayat, MAKS_RIWAYAT).sort((a, b) => a.selesai - b.selesai);
  d.latihan = saring(o.latihan, rapikanLatihan, MAKS_LATIHAN);
  d.catatan = pangkasCatatan(saring(o.catatan, rapikanCatatan, Infinity).filter(berisi).sort((a, b) => a.dibuat - b.dibuat));
  d.ulang = rapikanUlang(o.ulang);
  d.tampil = rapikanTampil(o.tampil);
  d.lapor = [...new Set(lar(o.lapor).filter((id) => typeof id === 'string' && POLA_ID.test(id)))].slice(-MAKS_LAPOR);
  d.cadangan = angka(o.cadangan, 0, 1e14);
  dibuang += Object.keys(obj(o.ulang)).length - Object.keys(d.ulang).length;
  return { data: d, dibuang };
}

/** @returns {Sesi|null} */
export function rapikanSesi(x) {
  const o = obj(x);
  const soal = lar(o.soal);
  const n = soal.length;
  if (o.v !== 1 || !idAman(o.id) || !daftarSoalSah(soal)) return null;
  if (!Number.isFinite(o.mulai) || !Number.isFinite(o.durasi) || o.durasi <= 0) return null;
  if (lar(o.jawaban).length !== n || !o.jawaban.every(jawabanSah)) return null;
  return {
    v: 1,
    id: o.id,
    jenis: ['paket', 'acak', 'kilat'].includes(o.jenis) ? o.jenis : 'acak',
    paket: bulatSah(o.paket, 1, JUMLAH_PAKET) ? o.paket : null,
    formasi: Object.hasOwn(FORMASI, o.formasi) ? o.formasi : 'umum',
    netra: o.netra === true,
    nama: teks(o.nama, 40),
    mulai: o.mulai,
    durasi: o.durasi,
    soal: [...soal],
    jawaban: [...o.jawaban],
    detik: soal.map((_, i) => angka(lar(o.detik)[i], 0, 1e5)),
    aktif: bulatSah(o.aktif, 0, n - 1) ? o.aktif : 0,
    tab: teks(o.tab, 40),
  };
}

// ---- impor dan ekspor ----
export const keBerkas = (data) => JSON.stringify({ aplikasi: 'lolosin', diekspor: new Date().toISOString(), data }, null, 1);

/** Membaca berkas ekspor. Melempar Error berbahasa Indonesia bila tidak bisa dipakai. */
export function dariBerkas(isi) {
  if (isi.length > 6e6) throw new Error('Berkas ini terlalu besar. Berkas cadangan Lolosin biasanya di bawah 5 MB.');
  let o;
  try {
    o = JSON.parse(isi);
  } catch {
    throw new Error('Berkas ini tidak bisa dibaca. Pilih berkas cadangan Lolosin yang namanya diawali "lolosin-".');
  }
  if (obj(o).aplikasi !== 'lolosin' || !o.data || typeof o.data !== 'object') {
    throw new Error('Berkas ini bukan cadangan Lolosin. Pilih berkas yang namanya diawali "lolosin-".');
  }
  return rapikan(o.data);
}

/** Menggabungkan dua data tanpa menggandakan. Profil dan setelan memakai milik `lama`. @param {DataPengguna} lama @param {DataPengguna} baru */
export function gabung(lama, baru) {
  const satukan = (a, b) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
  const latihan = new Set(lama.latihan.map((x) => JSON.stringify(x)));
  const ulang = { ...lama.ulang };
  for (const [id, v] of Object.entries(baru.ulang)) if (!ulang[id] || v.salah > ulang[id].salah) ulang[id] = v;
  const tampil = { ...lama.tampil };
  for (const [id, n] of Object.entries(baru.tampil)) tampil[id] = Math.max(tampil[id] || 0, n);
  return rapikan({
    ...lama,
    tampil,
    riwayat: satukan(lama.riwayat, baru.riwayat),
    catatan: satukan(lama.catatan, baru.catatan),
    latihan: [...lama.latihan, ...baru.latihan.filter((x) => !latihan.has(JSON.stringify(x)))].sort((a, b) => a.t.localeCompare(b.t)),
    ulang,
    lapor: [...lama.lapor, ...baru.lapor],
  }).data;
}

/** Isi cadangan ke perangkat ini. Perangkat yang masih kosong memakai cadangan seutuhnya, termasuk formasi dan tampilannya. @param {DataPengguna} lama @param {DataPengguna} baru */
export function pakaiCadangan(lama, baru) {
  const kosong = ![lama.riwayat, lama.catatan, lama.latihan, Object.keys(lama.ulang), Object.keys(lama.tampil)].some((x) => x.length);
  return kosong ? baru : gabung(lama, baru);
}

/** Banyaknya nilai tes yang belum masuk cadangan mana pun. @param {DataPengguna} data */
export const belumDicadangkan = (data) => data.riwayat.filter((r) => r.selesai > data.cadangan).length;

// ---- simpanan ----
/**
 * @param {Storage|null} gudang localStorage, atau tiruannya di tes
 * @param {(masalah: 'penuh'|'rusak'|'tidak-ada') => void} lapor
 */
export function bukaSimpanan(gudang, lapor = () => {}) {
  const memori = new Map(); // hanya berisi kunci yang gagal ditulis ke gudang
  const baca = (k) => {
    if (memori.has(k)) return memori.get(k);
    try {
      return gudang?.getItem(k) ?? null;
    } catch {
      return null;
    }
  };
  const tulis = (k, v) => {
    try {
      if (gudang) {
        gudang.setItem(k, v);
        memori.delete(k);
        return true;
      }
    } catch {
      lapor('penuh');
    }
    memori.set(k, v);
    return false;
  };
  const hapus = (k) => {
    memori.delete(k);
    try { gudang?.removeItem(k); } catch { /* peramban menolak */ }
  };
  const urai = (k) => {
    const mentah = baca(k);
    if (mentah === null) return undefined;
    try {
      return JSON.parse(mentah);
    } catch {
      tulis(KUNCI_RUSAK, mentah);
      lapor('rusak');
      return undefined;
    }
  };
  if (!gudang) lapor('tidak-ada');

  const s = {
    tetap: Boolean(gudang),
    data: rapikan(urai(KUNCI)).data,
    simpan: () => tulis(KUNCI, JSON.stringify(s.data)),
    muatUlang: () => { s.data = rapikan(urai(KUNCI)).data; },
    ganti: (data) => { s.data = data; return s.simpan(); },
    kosongkan: () => { hapus(KUNCI); hapus(KUNCI_UJIAN); hapus(KUNCI_RUSAK); s.data = dataBawaan(); },
    bacaUjian: () => { const x = urai(KUNCI_UJIAN); return x === undefined ? null : rapikanSesi(x); },
    /** @param {Sesi} sesi */
    simpanUjian: (sesi) => tulis(KUNCI_UJIAN, JSON.stringify(sesi)),
    hapusUjian: () => hapus(KUNCI_UJIAN),
    /** Menyimpan nilai, baru menghapus sesinya. Bila nilainya tidak muat, sesi dikembalikan supaya bisa dinilai lagi. @param {Sesi} sesi */
    tutupUjian: (sesi) => {
      const tersimpan = s.simpan();
      s.hapusUjian();
      // Tempat bekas sesi bisa jadi cukup untuk nilainya.
      if (!tersimpan && gudang && !s.simpan()) s.simpanUjian(sesi);
    },
  };
  return s;
}

/** localStorage bila benar-benar bisa ditulisi; null bila diblokir. */
export function gudangPeramban() {
  try {
    const uji = `lolosin:uji-${idBaru()}`;
    localStorage.setItem(uji, '1');
    localStorage.removeItem(uji);
    return localStorage;
  } catch {
    return null;
  }
}

export const KUNCI_SIMPANAN = { data: KUNCI, ujian: KUNCI_UJIAN };
