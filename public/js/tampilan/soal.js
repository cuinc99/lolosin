// Menampilkan satu soal: teks, gambar figural, dan opsi. Dipakai ujian, latihan, dan pembahasan.
import { LABEL_OPSI } from '../skd.js';
import { svgPokok, svgOpsi } from '../figural.js';
import { h, svg, paragraf } from '../util.js';
import { opsiTerbaik } from '../penilaian.js';
import { MAKS_BURAM } from '../ujian.js';

export function pokokSoal(soal) {
  return h('div', { class: 'soal-teks' },
    paragraf(soal.teks),
    soal.figural && h('div', { class: `figural figural-${soal.figural.bentuk}` },
      svg(svgPokok(soal.figural), { role: 'img', 'aria-label': 'Gambar soal. Deskripsi tiap pilihan tersedia pada opsi.' })));
}

/**
 * @param {object} p
 * @param {number|null} p.terpilih
 * @param {(i:number)=>void} [p.saatPilih]
 * @param {boolean} [p.buka] tampilkan kunci atau bobot
 */
export function opsiSoal(soal, { terpilih, saatPilih = undefined, buka = false, nama = 'opsi' }) {
  const terbaik = opsiTerbaik(soal);
  return h('fieldset', { class: `opsi${soal.figural ? ' opsi-gambar' : ''}`, disabled: buka },
    h('legend', { class: 'tersembunyi' }, 'Pilihan jawaban'),
    soal.opsi.map((teks, i) => {
      const milik = terpilih === i;
      let kelas = 'opsi-baris';
      let catatan = null;
      if (buka) {
        kelas += ' terkunci';
        if (i === terbaik) kelas += ' tepat';
        else if (milik) kelas += ' keliru';
        const bagian = [];
        if (soal.subtes === 'TKP') bagian.push(`${soal.bobot[i]} poin`);
        else if (i === terbaik) bagian.push('Kunci');
        if (milik) bagian.push('jawaban Anda');
        catatan = bagian.length ? h('span', { class: 'opsi-catatan' }, bagian.join(', ')) : null;
      }
      const radio = h('input', {
        type: 'radio', name: nama, value: String(i), checked: milik,
        'aria-label': soal.figural ? `${LABEL_OPSI[i]}. ${teks}` : null,
        onchange: () => saatPilih?.(i),
      });
      if (soal.figural) {
        return h('label', { class: kelas },
          h('span', { class: 'opsi-atas' }, radio, h('b', { 'aria-hidden': 'true' }, LABEL_OPSI[i])),
          svg(svgOpsi(soal.figural.opsi[i]), { 'aria-hidden': 'true' }), catatan);
      }
      return h('label', { class: kelas }, radio, h('b', {}, `${LABEL_OPSI[i]}.`), h('span', {}, teks), catatan);
    }));
}

/** Tempat mencoret untuk satu soal. Isinya dititipkan ke pemanggil lewat `saatIsi`. */
export function kertasBuram({ isi, buka, saatIsi, saatAlih, saatLepas = () => {} }) {
  const area = h('textarea', {
    'aria-label': 'Kertas buram', maxlength: String(MAKS_BURAM), spellcheck: 'false', autocomplete: 'off',
    oninput: () => saatIsi(area.value), onblur: saatLepas,
  });
  area.value = isi;
  const el = h('details', { class: 'buram', open: buka, ontoggle: () => saatAlih(el.open) },
    h('summary', {}, `Kertas buram${isi ? ' (ada coretan)' : ''}`), area);
  return el;
}

export const pembahasanSoal = (soal) =>
  h('div', { class: 'pembahasan' },
    h('h3', {}, 'Pembahasan'),
    paragraf(soal.pembahasan),
    soal.rujukan && h('p', { class: 'kecil redup' }, `Rujukan: ${soal.rujukan}`));

export function teksSalinan(soal) {
  const kunci = soal.subtes === 'TKP' ? `Bobot: ${soal.bobot.map((b, i) => `${LABEL_OPSI[i]}=${b}`).join(', ')}` : `Kunci: ${LABEL_OPSI[soal.kunci]}`;
  return [`Soal ${soal.id}`, soal.teks, ...soal.opsi.map((o, i) => `${LABEL_OPSI[i]}. ${o}`), kunci].join('\n');
}
