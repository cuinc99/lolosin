import { h, svg, paragraf } from '../util.js';
import { LABEL_OPSI } from '../skd.js';
import { svgOpsi } from '../figural.js';
import { opsiTerbaik } from '../penilaian.js';
import { gulirKe, munculkan } from '../gerak.js';

/** @param {Uraian['pola']} pola */
function gambarDeret(pola, selesai) {
  const nama = { jumlah2: 'Jumlah 2 angka', jumlah3: 'Jumlah 3 angka', awal: 'Awal', '²': 'Kuadrat' };
  return h('div', { class: 'uraian-pola' }, pola.map(({ kotak, lompatan }) =>
    h('div', { class: 'uraian-baris' },
      pola.length > 1 && h('b', {}, 'Posisi ' + kotak.map((k) => k.posisi).join(', ')),
      h('div', { class: 'uraian-angka' }, kotak.map((k, i) => {
        const op = lompatan[i - 1];
        const nilai = k.kosong && !selesai ? '?' : k.nilai;
        return h('span', { class: 'uraian-pasangan' },
          i > 0 && h('span', { class: 'uraian-lompat' },
            h('span', { class: 'tersembunyi' }, 'Lompatan '), nama[op] ?? op, ' →'),
          h('b', { class: k.kosong ? 'uraian-cari' : '' }, nilai));
      })))));
}

/** @param {Uraian['banding']} banding */
function gambarBanding(banding, bukaP, selesai) {
  const { nama, p, q } = banding;
  const nilai = (v, buka) => !buka ? '?' : v === '?' ? 'Belum pasti' : v;
  return h('div', { class: 'uraian-banding' },
    h('div', {}, h('b', {}, nama[0]), nilai(p, bukaP)),
    h('div', {}, h('b', {}, nama[1]), nilai(q, selesai)),
    selesai && p === '?' && h('p', {}, 'Hubungannya tidak dapat ditentukan.'));
}

/** @param {Soal} soal @param {Jawaban} jawaban */
function penutup(soal, jawaban) {
  const { kunci, opsi, uraian } = soal;
  const alasan = uraian.keliru?.[jawaban];
  return h('div', { class: 'uraian-akhir' },
    h('p', { class: 'putusan-ya' }, h('b', {}, 'Jawaban benar'), ' ', LABEL_OPSI[kunci], '. ', opsi[kunci]),
    jawaban != null && (jawaban === kunci
      ? h('p', { class: 'putusan-ya' }, 'Jawaban Anda benar.')
      : h('p', { class: 'putusan-tidak' }, 'Anda memilih ', LABEL_OPSI[jawaban], '. ', alasan)),
    uraian.jebakan && h('p', { class: 'uraian-hati' }, h('b', {}, 'Hati-hati'), ' ', uraian.jebakan));
}

/**
 * Alasan tiap pilihan: ketuk satu huruf, baca satu alasan.
 * @param {Soal} soal @param {Jawaban} jawaban
 */
function alasanPilihan(soal, jawaban) {
  const { opsi, bobot, figural, uraian } = soal;
  const terbaik = opsiTerbaik(soal);
  const panel = h('div', { class: 'uraian-alasan', 'aria-live': 'polite' });
  const status = (i) => [
    bobot ? `${bobot[i]} poin` : i === terbaik ? 'Jawaban benar' : 'Kurang tepat',
    i === jawaban && 'pilihan Anda',
  ].filter(Boolean).join(', ');
  const huruf = opsi.map((_, i) => h('button', {
    type: 'button',
    class: i === terbaik ? 'tepat' : i === jawaban ? 'milik' : '',
    'aria-label': `Pilihan ${LABEL_OPSI[i]}, ${status(i)}`,
    onclick: () => { pilih(i); munculkan([...panel.children], { dari: '0 4px', lama: 160 }); },
  }, h('b', {}, LABEL_OPSI[i]),
  h('small', {}, bobot ? `${bobot[i]} poin` : i === terbaik ? 'benar' : i === jawaban ? 'Anda' : '')));

  function pilih(i) {
    huruf.forEach((t, j) => t.setAttribute('aria-pressed', String(i === j)));
    panel.replaceChildren(
      h('p', { class: 'uraian-status' }, `${LABEL_OPSI[i]}. ${status(i)}`),
      figural
        ? h('div', { class: 'uraian-gambar' }, svg(svgOpsi(figural.opsi[i]), { role: 'img', 'aria-label': opsi[i] }))
        : h('p', { class: 'uraian-opsi' }, opsi[i]),
      h('p', {}, uraian.alasan[i]));
  }
  pilih(jawaban ?? terbaik);

  return h('section', {},
    h('h4', {}, bobot ? 'Kenapa poinnya segitu?' : 'Kenapa tiap pilihan?'),
    h('div', { class: 'uraian-huruf', role: 'group', 'aria-label': 'Pilih jawaban yang mau dijelaskan' }, huruf),
    panel,
    bobot && h('p', { class: 'kecil redup' }, 'Alasan poin adalah pertimbangan penyusun soal, bukan rumus resmi.'));
}

/** @param {Soal} soal @param {Jawaban} jawaban */
export function uraianSoal(soal, jawaban) {
  const { inti, langkah, banding, pola, alasan } = soal.uraian;
  const isi = h('div', { class: 'uraian-isi' });
  const petunjuk = h('p', { class: 'tersembunyi', role: 'status' });
  let terbuka = 0;

  function buka(n) {
    const pertama = terbuka;
    terbuka = n;
    gambar();
    const tujuan = n ? isi.querySelectorAll('h4')[pertama] : isi.querySelector('button');
    tujuan.focus({ preventScroll: true });
    // Hanya langkah yang baru dibuka yang bergerak; yang sudah dibaca diam di tempatnya.
    if (n) [...isi.querySelectorAll('.uraian-langkah, .uraian-akhir')].slice(pertama).forEach((x, i) => munculkan(x, { tunda: i * 60 }));
    gulirKe(tujuan);
  }

  function gambar() {
    const selesai = terbuka === langkah.length;
    const tombol = (teks, aksi) => h('button', { type: 'button', class: 'tombol', onclick: aksi }, teks);

    const isiLangkah = langkah.slice(0, terbuka).map(({ judul, jelas, hitung }, i) =>
      h('section', { class: 'uraian-langkah' },
        h('h4', { tabindex: '-1' }, `Langkah ${i + 1} dari ${langkah.length}`, h('span', {}, judul)),
        h('p', {}, jelas),
        hitung.map((baris) => h('div', { class: 'uraian-hitung' }, baris))));

    // Nilai pertama baru terlihat jika sudah ada di perhitungan yang dibuka.
    const bukaP = banding && langkah.slice(0, terbuka).some((l) =>
      l.hitung.some((b) => b.split(' = ').at(-1) === banding.p));
    const isiBaru = [
      terbuka && pola && gambarDeret(pola, selesai),
      terbuka && banding && gambarBanding(banding, bukaP, selesai),
      ...isiLangkah,
      selesai && !alasan && penutup(soal, jawaban),
      h('div', { class: 'uraian-tombol' },
        !selesai && tombol(`Lihat langkah ${terbuka + 1}`, () => buka(terbuka + 1)),
        !selesai && tombol('Tampilkan semua', () => buka(langkah.length)),
        terbuka > 0 && tombol('Ulangi', () => buka(0))),
    ];
    isi.replaceChildren(...isiBaru.filter(Boolean));
    petunjuk.textContent = selesai ? 'Semua langkah sudah terbuka.' : '';
  }
  gambar();
  return h('div', { class: 'pembahasan uraian' },
    h('h3', {}, 'Pembahasan'),
    h('p', { class: 'uraian-inti' }, inti),
    petunjuk,
    isi,
    alasan && alasanPilihan(soal, jawaban),
    h('details', { class: 'lipat-kecil uraian-lengkap' }, h('summary', {}, 'Baca penjelasan lengkap'), paragraf(soal.pembahasan)),
    soal.rujukan && h('p', { class: 'kecil redup' }, `Rujukan: ${soal.rujukan}`));
}
