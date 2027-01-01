// Tanda menunggu: bulatan lembar jawaban yang dihitamkan bergantian, dan kerangka layar yang soalnya belum datang.
import { h } from '../util.js';

/** Selalu didampingi tulisan, karena gerak bisa dimatikan di perangkat. */
export const tandaTunggu = () => h('span', { class: 'tunggu', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));

/** Baris abu-abu di tempat tulisan nanti muncul. @param {number[]} lebar persen tiap baris */
export const barisRangka = (...lebar) =>
  h('div', { class: 'rangka', 'aria-hidden': 'true' }, lebar.map((n) => h('span', { gaya: { width: `${n}%` } })));

/**
 * Menandai tombol sedang bekerja. Panggil fungsi yang dikembalikan untuk memulihkannya bila gagal.
 * @param {HTMLButtonElement} tombol @param {string} teks
 */
export function sibukkan(tombol, teks) {
  const semula = [...tombol.childNodes];
  const berfokus = document.activeElement === tombol;
  tombol.disabled = true;
  tombol.setAttribute('aria-busy', 'true');
  tombol.replaceChildren(tandaTunggu(), teks);
  return () => {
    tombol.disabled = false;
    tombol.removeAttribute('aria-busy');
    tombol.replaceChildren(...semula);
    if (berfokus) tombol.focus({ preventScroll: true });
  };
}

const rangkaSoal = () => h('div', { class: 'kertas', 'aria-hidden': 'true' },
  barisRangka(38, 100, 94, 62),
  h('div', { class: 'opsi' }, [70, 52, 81, 60, 74].map((n) => h('div', { class: 'opsi-baris rangka-opsi' }, h('span', { class: 'bulatan' }), barisRangka(n)))));
const rangkaNilai = () => [
  h('div', { class: 'vonis vonis-netral', 'aria-hidden': 'true' }, barisRangka(55, 80, 30, 92)),
  h('div', { class: 'kertas', 'aria-hidden': 'true' }, barisRangka(45, 100, 60, 100, 60, 100)),
];

/** Pengganti sementara bila isi layar belum datang dari jaringan. @param {string} bagian @returns {Tampilan} */
export function layarMemuat(bagian) {
  const nilai = bagian === 'hasil';
  return {
    polos: bagian === 'ujian',
    el: h('div', { class: 'halaman' },
      h('p', { class: 'memuat-status', role: 'status' }, tandaTunggu(), nilai ? 'Menyiapkan nilai…' : bagian === 'pembahasan' ? 'Menyiapkan pembahasan…' : 'Menyiapkan soal…'),
      nilai ? rangkaNilai() : rangkaSoal()),
  };
}
