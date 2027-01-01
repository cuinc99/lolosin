// Memeriksa seluruh bank soal: node alat/validasi-bank.mjs [--rinci]
// Berhenti dengan kode 1 bila ada galat. Peringatan (panjang teks di luar kebiasaan) tidak menggagalkan.
import { LABEL_OPSI, SUBTES, SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK, idSah, jumlahTersimpan, nomorAktif, susunId, uraiId } from '../public/js/skd.js';
import { SEMUA_PAKET, soalPaket } from '../public/js/bank.js';
import { opsiTerbaik } from '../public/js/penilaian.js';
import { bacaBank } from './bank-berkas.mjs';
import { dekat, nilai, persamaanBenar } from './hitung.mjs';

const HITUNGAN = ['berhitung', 'deret', 'perbandingan', 'cerita'];
/** Tanda soal bersandar pada peraturan, tahun, tokoh, peristiwa, atau kaidah bahasa. */
const FAKTA = /\b(Pasal \d|(UU|PP) Nomor|UUD|Undang-Undang (Dasar|Nomor)|TAP MPR|Ketetapan MPR|Keputusan Presiden|Perpres|Peraturan (Presiden|Pemerintah|KPK)|BPUPKI?|PPKI|Dekrit|Piagam Jakarta|Sumpah Pemuda|Budi Utomo|1[5-9]\d\d)\b/;
const KAIDAH = /\b(EYD|KBBI)\b/;

const kata = (t) => t.trim().split(/\s+/).length;
const rapat = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const persentil = (urut, p) => urut[Math.min(urut.length - 1, Math.floor(p * urut.length))];

/** @param {Soal[]} bank seluruh isi berkas, termasuk soal yang sudah digantikan */
export function validasi(bank) {
  const galat = [];
  const ingat = [];
  const G = (id, isi) => galat.push(`${id}: ${isi}`);
  const peta = new Map();
  for (const q of bank) {
    if (peta.has(q.id)) G(q.id, 'id ganda');
    peta.set(q.id, q);
  }
  const aktif = SEMUA_PAKET.flatMap(soalPaket);

  // ---- susunan paket, dan letak jawaban terbaik ----
  for (const p of SEMUA_PAKET) for (const s of URUTAN_SUBTES) {
    const nama = `paket ${p} ${s}`;
    const isi = bank.filter((q) => q.paket === p && q.subtes === s).map((q) => q.id);
    const mau = Array.from({ length: jumlahTersimpan(p, s) }, (_, i) => susunId(p, s, i + 1));
    if (isi.join() !== mau.join()) G(nama, `id harus urut dari 1 sampai ${mau.length}, ditemukan ${isi.length} soal`);
    const dipakai = nomorAktif(p, s).map((n) => peta.get(susunId(p, s, n))).filter(Boolean);
    if (dipakai.length !== SUBTES[s].jumlah) G(nama, `harus ${SUBTES[s].jumlah} soal, ada ${dipakai.length}`);
    for (const t of URUTAN_SUBTOPIK.filter((x) => SUBTOPIK[x].subtes === s)) {
      const n = dipakai.filter((q) => q.subtopik === t).length;
      if (n !== SUBTOPIK[t].jumlah) G(nama, `${t} harus ${SUBTOPIK[t].jumlah} soal, ada ${n}`);
    }
    const letak = dipakai.map(opsiTerbaik);
    const sebaran = LABEL_OPSI.map((_, i) => letak.filter((k) => k === i).length);
    if (sebaran.some((n) => n !== SUBTES[s].jumlah / 5)) G(nama, `letak jawaban terbaik tidak rata: ${sebaran.join('/')}`);
    if (letak.some((k, i) => i > 1 && k === letak[i - 1] && k === letak[i - 2])) G(nama, 'letak jawaban terbaik sama tiga kali beruntun');
  }

  // ---- isi tiap soal ----
  const teks = new Map();
  const pokok = new Map();
  for (const q of bank) {
    const { id, opsi, kunci, bobot, uraian: u } = q;
    if (!idSah(id)) G(id, 'id tidak dikenal aplikasi');
    if (!Array.isArray(opsi) || opsi.length !== 5 || new Set(opsi.map((o) => o.trim())).size !== 5) {
      G(id, 'harus ada lima pilihan yang berbeda');
      continue;
    }
    if (!['mudah', 'sedang', 'sulit'].includes(q.tingkat)) G(id, 'tingkat');
    if (q.subtes === 'TKP') {
      if ([...(bobot ?? [])].sort().join() !== '1,2,3,4,5' || kunci !== undefined) G(id, 'poin harus 1 sampai 5, masing-masing sekali');
    } else if (!Number.isInteger(kunci) || kunci < 0 || kunci > 4 || bobot !== undefined) G(id, 'kunci');
    if (!(q.teks?.trim().length > 10) || !(q.pembahasan?.trim().length >= 80)) G(id, 'teks atau pembahasan terlalu pendek');
    const semua = JSON.stringify({ ...q, figural: 0 });
    if (/\bundefined\b|\bNaN\b|\[object |\[Link\]|https?:\/\/|<\/?[a-zA-Z]+>|\*\*/.test(semua)) G(id, 'ada sisa format atau tautan');
    if (/\b(opsi|pilihan|jawaban) [A-E]\b/i.test(`${q.pembahasan} ${JSON.stringify(u)}`)) G(id, 'penjelasan menyebut huruf pilihan');

    const isi = `${rapat(q.teks)}|${[...opsi].sort().join('|')}|${JSON.stringify(q.figural?.sel ?? q.tabel ?? '')}`;
    if (teks.has(isi)) G(id, `sama dengan ${teks.get(isi)}`);
    teks.set(isi, id);
    if (!q.figural && !q.tabel && q.teks.length > 90) {
      const t = rapat(q.teks);
      if (pokok.has(t)) G(id, `memakai pokok soal ${pokok.get(t)}`);
      pokok.set(t, id);
    }

    periksaUraian(q, G);
    const isiFakta = `${q.teks} ${opsi.join(' ')} ${q.pembahasan}`;
    if (q.subtes === 'TWK' && !q.rujukan && ((q.subtopik !== 'bahasa' && FAKTA.test(isiFakta)) || KAIDAH.test(isiFakta))) {
      G(id, 'menyebut peraturan, tahun, peristiwa, atau kaidah, tetapi belum punya rujukan');
    }
  }

  // ---- panjang teks dan pilihan, soal yang dipakai saja ----
  const ukuran = {};
  for (const s of URUTAN_SUBTES) {
    const isi = aktif.map((id) => peta.get(id)).filter((q) => q?.subtes === s);
    for (const [nama, ambil] of /** @type {[string, (q: Soal) => number][]} */ ([['teks', (q) => kata(q.teks)], ['pilihan', (q) => Math.max(...q.opsi.map(kata))]])) {
      const daftar = isi.filter((q) => nama === 'teks' || !q.figural);
      const urut = nama === 'teks' ? daftar.map(ambil).sort((a, b) => a - b) : daftar.flatMap((q) => q.opsi.map(kata)).sort((a, b) => a - b);
      const [q1, tengah, q3] = [0.25, 0.5, 0.75].map((p) => persentil(urut, p));
      const batas = Math.ceil(q3 + 1.5 * (q3 - q1));
      const jauh = daftar.filter((q) => ambil(q) > batas);
      ukuran[`${s} ${nama}`] = { median: tengah, p10: persentil(urut, 0.1), p90: persentil(urut, 0.9), maks: urut.at(-1), batas, jauh: jauh.length };
      for (const q of jauh) ingat.push(`${q.id}: ${nama} ${ambil(q)} kata, di atas batas wajar ${s} (${batas})`);
    }
  }
  return { galat, ingat, ukuran, aktif: aktif.length, tersimpan: bank.length };
}

/** Uraian lengkap, hitungannya benar, dan hasil akhirnya sama dengan kunci. */
function periksaUraian(q, G) {
  const { id, kunci, opsi, uraian: u } = q;
  const isi = (t, maks) => typeof t === 'string' && t.trim().length > 0 && t.length <= maks;
  if (!u || !isi(u.inti, 160) || !(u.langkah?.length >= 1 && u.langkah.length <= 6)
    || !u.langkah.every((l) => isi(l.judul, 60) && isi(l.jelas, 320) && Array.isArray(l.hitung) && l.hitung.every((b) => isi(b, 200)))) {
    G(id, 'uraian belum lengkap');
    return;
  }
  const alasan = Object.values(u.alasan ?? {});
  if (Object.keys(u.alasan ?? {}).join() !== '0,1,2,3,4' || !alasan.every((a) => isi(a, 260))) G(id, 'kelima pilihan harus punya alasan');
  if (q.subtes !== 'TKP') {
    if (/^(salah|keliru|kurang tepat)\b/i.test(u.alasan?.[kunci] ?? '')) G(id, 'alasan jawaban benar menyebutnya salah');
    alasan.forEach((a, i) => { if (i !== kunci && /^(benar|tepat)\b[.,]/i.test(a)) G(id, 'alasan pilihan salah menyebutnya benar'); });
  }
  const hitungan = HITUNGAN.includes(q.subtopik);
  for (const baris of u.langkah.flatMap((l) => l.hitung).filter((b) => b.includes('='))) {
    try {
      if (!persamaanBenar(baris)) G(id, `hitungan tidak sama: ${baris}`);
    } catch {
      // Di luar soal hitungan, baris ini boleh berisi kata, satuan, atau beberapa persamaan.
      if (hitungan) G(id, `hitungan tidak terbaca: ${baris}`);
    }
  }
  if (!hitungan) return;
  // Jawaban berupa satu angka harus muncul di hitungannya.
  const jawab = opsi[kunci].replace(/^Rp/, '').replace(/ [A-Za-z%°].*$/, '');
  if (!/^−?\d[\d.,]*(\/\d+)?$/.test(jawab)) return;
  const hasil = u.langkah.flatMap((l) => l.hitung).filter((b) => b.includes('=')).flatMap((b) => b.split('=').map(nilai));
  const disebut = u.langkah.some((l) => l.hitung.some((b) => b.split(/[^\d.,]+/).includes(jawab)));
  if (!disebut && !hasil.some((x) => dekat(x, nilai(jawab)))) G(id, `hitungan tidak memuat kunci ${opsi[kunci]}`);
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { galat, ingat, ukuran, aktif, tersimpan } = validasi(bacaBank());
  console.log(`Bank soal: ${aktif} dipakai, ${tersimpan - aktif} disimpan untuk riwayat. ${galat.length} galat, ${ingat.length} di luar panjang wajar.`);
  for (const [nama, u] of Object.entries(ukuran)) {
    console.log(`  ${nama.padEnd(12)} median ${String(u.median).padStart(2)} kata (10–90%: ${u.p10}–${u.p90}, terpanjang ${u.maks}; ${u.jauh} di atas ${u.batas})`);
  }
  if (process.argv.includes('--rinci')) for (const x of ingat) console.log(`  ingat  ${x}`);
  for (const x of galat) console.error(`  GALAT  ${x}`);
  process.exitCode = galat.length ? 1 : 0;
}
