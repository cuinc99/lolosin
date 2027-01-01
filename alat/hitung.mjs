// Menghitung ekspresi angka di uraian soal, mis. "2 × (3 + 4) = 14". Tiap token harus habis dibaca.
// Tidak menjalankan kode apa pun dari bank soal. Dipakai validator dan tes unit.
import assert from 'node:assert/strict';

const PANGKAT = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** @param {string} teks tanda ribuan titik, desimal koma, × : / + −, pangkat kecil, √ ∛, dan % */
export function nilai(teks) {
  const sumber = teks.replace(/Rp/g, '')
    .replace(/(\d+) (\d+\/\d+)/g, '($1+$2)')
    .replace(/\d+\/\d+/g, '($&)')
    .replace(/\.(?=\d{3}\b)/g, '').replaceAll(',', '.')
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (p) => '^' + [...p].map((c) => (c === '⁻' ? '−' : PANGKAT.indexOf(c))).join(''))
    .replaceAll(' ', '');
  const token = sumber.match(/\d+(?:\.\d+)?|./g) ?? [];
  let i = 0;
  function faktor() {
    const t = token[i++];
    if (t === '−') return -faktor();
    let a;
    if (t === '(') {
      a = jumlah();
      assert.equal(token[i++], ')', teks);
    } else if (t === '√' || t === '∛') {
      const b = faktor();
      a = t === '√' ? Math.sqrt(b) : Math.cbrt(b);
    } else {
      a = Number(t);
    }
    if (token[i] === '^') {
      i++;
      a **= faktor();
    }
    if (token[i] === '%') {
      i++;
      a /= 100;
    }
    return a;
  }
  function kali() {
    let a = faktor();
    while (['×', ':', '/'].includes(token[i])) {
      const op = token[i++];
      const b = faktor();
      a = op === '×' ? a * b : a / b;
    }
    return a;
  }
  function jumlah() {
    let a = kali();
    while (['+', '−'].includes(token[i])) {
      const op = token[i++];
      const b = kali();
      a = op === '+' ? a + b : a - b;
    }
    return a;
  }
  const hasil = jumlah();
  assert.ok(i === token.length && Number.isFinite(hasil), teks);
  return hasil;
}

export const dekat = (a, b) => Math.abs(a - b) < 1e-9;
/** Benar bila semua sisi persamaan bernilai sama. Baris tanpa "=" tidak diperiksa. */
export const persamaanBenar = (baris) => {
  const [awal, ...lain] = baris.split('=').map(nilai);
  return lain.every((x) => dekat(x, awal));
};
