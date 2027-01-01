// Menampilkan satu soal: teks, gambar figural, dan opsi. Dipakai ujian, latihan, dan pembahasan.
import { LABEL_OPSI } from '../skd.js';
import { svgPokok, svgOpsi } from '../figural.js';
import { h, svg, paragraf } from '../util.js';
import { ikon } from '../ikon.js';
import { opsiTerbaik } from '../penilaian.js';
import { uraianSoal } from './uraian.js';

export function pokokSoal(soal) {
  return h('div', { class: 'soal-teks' },
    paragraf(soal.teks),
    soal.figural && h('div', { class: `figural figural-${soal.figural.bentuk}` },
      svg(svgPokok(soal.figural), { role: 'img', 'aria-label': 'Gambar soal. Uraian tiap pilihan tersedia pada opsi.' })));
}

/**
 * Pilihan jawaban sebagai bulatan lembar jawaban.
 * @param {Soal} soal
 * @param {object} p
 * @param {Jawaban} p.terpilih
 * @param {(i:number)=>void} [p.saatPilih]
 * @param {boolean} [p.buka] tampilkan kunci atau poin
 * @param {string} [p.nama] nama kelompok radio, harus unik di satu halaman
 */
export function opsiSoal(soal, { terpilih, saatPilih = undefined, buka = false, nama = 'opsi' }) {
  const terbaik = opsiTerbaik(soal);
  return h('fieldset', { class: `opsi${soal.figural ? ' opsi-gambar' : ''}`, disabled: buka },
    h('legend', { class: 'tersembunyi' }, 'Pilihan jawaban'),
    soal.opsi.map((teks, i) => {
      const milik = terpilih === i;
      let kelas = 'opsi-baris';
      let catatan = null;
      let lambang = null;
      if (buka) kelas += ' terbuka';
      if (buka) {
        if (i === terbaik) kelas += ' tepat';
        else if (milik) kelas += soal.subtes === 'TKP' && soal.bobot[i] === 4 ? ' hampir' : ' keliru';
        const bagian = [];
        if (milik) bagian.push('Jawaban Anda');
        if (soal.subtes === 'TKP') bagian.push(`${soal.bobot[i]} poin`);
        else if (i === terbaik) bagian.push('Jawaban benar');
        lambang = i === terbaik ? ikon('benar') : kelas.includes('keliru') ? ikon('salah') : null;
        catatan = bagian.length ? h('span', { class: 'opsi-catatan' }, soal.figural && lambang, bagian.join(', ')) : null;
      }
      const radio = h('input', {
        type: 'radio', name: nama, value: String(i), checked: milik,
        'aria-label': soal.figural ? `${LABEL_OPSI[i]}. ${teks}` : null,
        onchange: () => saatPilih?.(i),
      });
      const bulatan = h('span', { class: 'bulatan' }, radio, h('b', { 'aria-hidden': soal.figural ? 'true' : null }, LABEL_OPSI[i]));
      return h('label', { class: kelas }, bulatan,
        soal.figural ? svg(svgOpsi(soal.figural.opsi[i]), { 'aria-hidden': 'true' }) : h('span', { class: 'opsi-teks' }, teks, catatan),
        soal.figural ? catatan : lambang);
    }));
}

/** @param {Soal} soal @param {Jawaban} jawaban */
export const pembahasanSoal = (soal, jawaban) =>
  soal.uraian ? uraianSoal(soal, jawaban) : h('div', { class: 'pembahasan' },
    h('h3', {}, 'Pembahasan'),
    paragraf(soal.pembahasan),
    soal.rujukan && h('p', { class: 'kecil redup' }, `Rujukan: ${soal.rujukan}`));

export function teksSalinan(soal) {
  const kunci = soal.subtes === 'TKP' ? `Poin: ${soal.bobot.map((b, i) => `${LABEL_OPSI[i]}=${b}`).join(', ')}` : `Kunci: ${LABEL_OPSI[soal.kunci]}`;
  return [`Soal ${soal.id}`, soal.teks, ...soal.opsi.map((o, i) => `${LABEL_OPSI[i]}. ${o}`), kunci].join('\n');
}
