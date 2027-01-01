// Pembantu DOM dan tanggal. Semua teks masuk sebagai node teks, tidak pernah sebagai HTML.
import { munculkan, pudarkan } from './gerak.js';

/**
 * Membuat elemen. Atribut khusus: `class`, `gaya` (CSS), dan `on...` (pendengar acara).
 * @param {string} tag
 * @param {Record<string, any>} [atribut]
 * @param {...any} anak
 * @returns {any} elemen; `any` karena jenisnya bergantung pada `tag`
 */
export function h(tag, atribut, ...anak) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(atribut || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'gaya') for (const [p, n] of Object.entries(v)) el.style.setProperty(p, n);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && typeof v !== 'string' && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  tambah(el, anak);
  return el;
}

export function tambah(el, anak) {
  for (const a of anak.flat(Infinity)) {
    if (a === null || a === undefined || a === false) continue;
    el.append(a instanceof Node ? a : document.createTextNode(String(a)));
  }
  return el;
}

/** Mengubah teks SVG buatan sendiri menjadi elemen. Jangan dipakai untuk masukan luar. */
export function svg(teks, atribut = {}) {
  const el = document.importNode(new DOMParser().parseFromString(teks, 'image/svg+xml').documentElement, true);
  for (const [k, v] of Object.entries(atribut)) el.setAttribute(k, v);
  return el;
}

export const paragraf = (teks, kelas) =>
  String(teks).split(/\n{2,}/).map((p) => h('p', { class: kelas }, p.split('\n').flatMap((b, i) => (i ? [h('br'), b] : [b]))));

// ---- tanggal (selalu tanggal lokal, bentuk YYYY-MM-DD) ----
const dua = (n) => String(n).padStart(2, '0');
export const keTanggal = (d) => `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
export const hariIni = () => keTanggal(new Date());
const keUtc = (t) => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10));
export const selisihHari = (dari, sampai) => Math.round((keUtc(sampai) - keUtc(dari)) / 86400000);
export function tambahHari(t, n) {
  const d = new Date(keUtc(t) + n * 86400000);
  return `${d.getUTCFullYear()}-${dua(d.getUTCMonth() + 1)}-${dua(d.getUTCDate())}`;
}
export const tanggalSah = (t) =>
  typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(keUtc(t)) && tambahHari(t, 0) === t;

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const tulisTanggal = (t) => `${+t.slice(8, 10)} ${BULAN[+t.slice(5, 7) - 1]} ${t.slice(0, 4)}`;
export const tulisWaktu = (ms) => {
  const d = new Date(ms);
  return `${tulisTanggal(keTanggal(d))}, ${dua(d.getHours())}.${dua(d.getMinutes())}`;
};

export function tulisJam(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${dua(Math.floor(s / 3600))}:${dua(Math.floor((s % 3600) / 60))}:${dua(s % 60)}`;
}
export function tulisDurasi(detik) {
  const s = Math.round(detik);
  if (s < 60) return `${s} detik`;
  const m = Math.floor(s / 60);
  if (m < 60) return s % 60 && m < 10 ? `${m} menit ${s % 60} detik` : `${m} menit`;
  return `${Math.floor(m / 60)} jam ${m % 60} menit`;
}

export const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function acakUrut(larik, rng = Math.random) {
  const a = [...larik];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- pesan singkat dan dialog ----
let wadahPesan;
/**
 * Pesan tanpa tombol hilang sendiri. Pesan `menunggu` tetap ada sampai diganti pesan lain atau halaman dimuat ulang.
 * Hasilnya fungsi untuk menutupnya lebih awal, bila yang diminta pesan itu sudah dilakukan.
 * @param {string} teks @param {{ label?: string, jalan?: () => void, menunggu?: boolean }} [p]
 */
export function pesan(teks, { label, jalan, menunggu } = {}) {
  wadahPesan ??= document.body.appendChild(h('div', { class: 'pesan-wadah', role: 'status', 'aria-live': 'polite' }));
  const el = h('div', { class: 'pesan' }, h('span', {}, teks));
  if (label) el.append(h('button', { type: 'button', class: 'pesan-aksi', onclick: () => { el.remove(); jalan(); } }, label));
  wadahPesan.replaceChildren(el);
  munculkan(el, { dari: '0 12px' });
  const tutup = () => pudarkan(el, 160).then(() => el.remove());
  if (!label && !menunggu) setTimeout(tutup, 4500);
  return tutup;
}

let nomorDialog = 0;
/** Sama dengan lama transisi tutup `.dialog` di gaya.css. */
const LAMA_TUTUP = 160;
/**
 * Kerangka dialog. Hasilnya nilai tombol yang ditekan, atau '' bila ditutup dengan Esc.
 * @param {string} judul @param {any} isi
 * @param {{ nilai: string, teks: string, kelas?: string, awal?: boolean }[]} tombol `awal`: tombol yang langsung berfokus
 * @param {string} [kelas] kelas pembungkus tombol
 * @returns {Promise<string>}
 */
function dialog(judul, isi, tombol, kelas = 'dialog-tombol') {
  return new Promise((selesai) => {
    const id = `judul-dialog-${++nomorDialog}`; // dialog lama masih memudar saat yang berikutnya dibuka
    const d = h('dialog', { class: 'dialog', 'aria-labelledby': id },
      h('h2', { id }, judul),
      isi && h('div', { class: 'dialog-isi' }, isi),
      h('div', { class: kelas }, tombol.map((t) =>
        h('button', { type: 'button', class: `tombol ${t.kelas ?? ''}`.trim(), autofocus: Boolean(t.awal), onclick: () => d.close(t.nilai) }, t.teks))));
    d.addEventListener('close', () => {
      d.inert = true; // masih terlihat sebentar selama memudar, tetapi sudah bukan dialog bagi siapa pun
      d.setAttribute('aria-hidden', 'true');
      setTimeout(() => d.remove(), LAMA_TUTUP);
      selesai(d.returnValue);
    });
    document.body.append(d);
    d.showModal();
  });
}

/**
 * Satu ketukan memilih satu jawaban. Hasilnya kunci pilihannya, atau null bila batal.
 * @param {{ judul: string, isi?: any, pilihan: Record<string, string> }} p @returns {Promise<string|null>}
 */
export const pilihSatu = ({ judul, isi, pilihan }) =>
  dialog(judul, isi, [...Object.entries(pilihan).map(([nilai, teks]) => ({ nilai, teks })), { nilai: '', teks: 'Batal', kelas: 'tombol-batal', awal: true }], 'dialog-pilihan')
    .then((x) => x || null);

/**
 * Dialog dengan dua tombol. Hasilnya true (`ya`), false (`tidak`), atau null bila ditutup dengan Esc.
 * `bahaya` (menghapus) dan `tetap` (tidak bisa diulang) memulai fokus di tombol `tidak`, supaya Enter tidak langsung menjalankannya.
 * @param {{ judul: string, isi: any, ya: string, tidak?: string, bahaya?: boolean, tetap?: boolean }} p
 * @returns {Promise<boolean|null>}
 */
export const tanya = ({ judul, isi, ya, tidak, bahaya, tetap }) =>
  dialog(judul, isi, [
    { nilai: 'ya', teks: ya, kelas: bahaya ? 'tombol-bahaya' : 'tombol-utama' },
    ...(tidak ? [{ nilai: 'tidak', teks: tidak, awal: Boolean(bahaya || tetap) }] : []),
  ]).then((x) => (x ? x === 'ya' : null));

export function unduh(nama, isi, tipe = 'application/json') {
  const url = URL.createObjectURL(new Blob([isi], { type: tipe }));
  const a = h('a', { href: url, download: nama });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
