// Potongan yang dipakai beberapa halaman.
import { SUBTES, FORMASI, menitUjian } from '../skd.js';
import { h, pesan } from '../util.js';
import { ikon } from '../ikon.js';

export const kembaliKe = (rute, label) => h('p', { class: 'kembali' }, h('a', { href: `#/${rute}` }, ikon('kembali'), label));

/** Baris besar yang bisa diketuk: judul, keterangan, dan panah. */
export const barisPilihan = ({ rute, judul, uraian = undefined, tanda = undefined, sisi = undefined }) =>
  h('a', { class: 'pilihan-baris', href: `#/${rute}` },
    h('span', { class: 'pilihan-isi' }, h('b', {}, judul), uraian && h('span', { class: 'redup' }, uraian), tanda),
    sisi, ikon('panah'));

/** @param {boolean|null} lolos */
export const tandaLolos = (lolos, perkiraan = false) =>
  lolos === null
    ? h('span', { class: 'tanda' }, 'Tanpa nilai minimal tetap')
    : h('span', { class: `tanda ${lolos ? 'tanda-ya' : 'tanda-tidak'}` }, ikon(lolos ? 'benar' : 'salah'), `${lolos ? 'Lolos' : 'Belum lolos'}${perkiraan ? ' (perkiraan)' : ''}`);

/** Batang nilai per subtes dengan garis nilai minimal. */
export function batangNilai(hasil, ambang) {
  const batas = Object.fromEntries(ambang.rincian.map((r) => [r.kunci, r]));
  const baris = (kunci, judul, nilai, maks) => {
    const r = batas[kunci];
    const kurang = r && !r.lolos;
    return h('li', { class: `batang${r ? (kurang ? ' kurang' : ' cukup') : ''}` },
      h('div', { class: 'batang-judul' }, h('b', {}, judul), h('span', {}, h('b', { class: 'batang-angka' }, String(nilai)), ` dari ${maks}`)),
      h('div', { class: 'batang-jalur', 'aria-hidden': 'true' },
        h('span', { class: 'batang-isi', gaya: { width: `${(nilai / (maks || 1)) * 100}%` } }),
        r && h('span', { class: 'batang-batas', gaya: { left: `${Math.min(100, (r.ambang / r.maks) * 100)}%` } })),
      r && h('p', { class: 'batang-ket' }, ikon(kurang ? 'salah' : 'benar'),
        kurang ? `Nilai minimal ${r.ambang}, kurang ${-r.selisih} poin` : `Nilai minimal ${r.ambang}, sudah tercapai`));
  };
  return h('ul', { class: 'daftar-batang' },
    Object.entries(SUBTES).map(([s, t]) => baris(s, `${s}, ${t.awam}`, hasil.subtes[s].nilai, hasil.subtes[s].maks)),
    batas.total && baris('total', 'Jumlah semua', hasil.total, hasil.maks));
}

export const namaFormasi = (f, netra) => `${FORMASI[f].nama}${f === 'disabilitas' && netra ? ' (sensorik netra)' : ''}`;

/** Isian jenis formasi; menentukan nilai minimal dan lama ujian. */
export function isianFormasi(profil, saatUbah) {
  const netra = h('input', { type: 'checkbox', checked: profil.netra, onchange: () => { profil.netra = netra.checked; saatUbah(); } });
  const kotakNetra = h('label', { class: 'centang', hidden: profil.formasi !== 'disabilitas' }, netra,
    h('span', {}, `Saya penyandang disabilitas sensorik netra. Waktu ujian menjadi ${menitUjian('disabilitas', true)} menit.`));
  return h('div', { class: 'isian' }, h('label', { for: 'formasi' }, 'Jenis formasi yang Anda lamar'),
    h('select', { id: 'formasi', onchange: (e) => { profil.formasi = e.target.value; kotakNetra.hidden = profil.formasi !== 'disabilitas'; saatUbah(); } },
      Object.entries(FORMASI).map(([k, f]) => h('option', { value: k, selected: profil.formasi === k }, f.nama))),
    h('p', { class: 'kecil redup' }, 'Bila tidak yakin, pilih Umum.'),
    kotakNetra);
}

export const tidakDitemukan = (apa) => ({
  judul: 'Tidak ditemukan',
  el: h('div', { class: 'halaman' }, h('h1', {}, `${apa} tidak ditemukan`),
    h('p', {}, 'Mungkin sudah dihapus, atau dikerjakan di HP atau komputer lain.'),
    h('p', {}, h('a', { class: 'tombol', href: '#/riwayat' }, 'Lihat semua nilai'))),
});

export async function salin(teks, berhasil) {
  try {
    await navigator.clipboard.writeText(teks);
    pesan(berhasil);
  } catch {
    pesan('Tidak bisa menyalin di perangkat ini.');
  }
}

/** Bagian berisi bacaan: satu judul, lalu paragraf atau daftar. */
export const bagian = (judul, ...isi) => h('section', { class: 'bagian' }, h('h2', {}, judul), isi.map((x) => (typeof x === 'string' ? h('p', {}, x) : x)));
export const butir = (...isi) => h('ul', {}, isi.map((x) => h('li', {}, x)));
export const tautanLuar = (url, teks) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, teks);
