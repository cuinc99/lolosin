// Catatan perubahan aplikasi dan koreksi soal. Koreksinya diambil dari /data/koreksi.json.
import { SUBTOPIK, subtopikId, uraiId } from '../skd.js';
import { h, tulisTanggal } from '../util.js';
import { bagian } from './bagian.js';

/**
 * Yang terbaru di atas. Tanggalnya tanggal tayang; isi dengan kalimat yang dimengerti pengguna.
 * @type {[kapan: string, isi: string[]][]}
 */
const RILIS = [
  ['Januari 2027', [
    '660 soal diganti dengan soal yang lebih pendek dan lebih mirip tes asli. Soal lama tetap terbaca di nilai Anda.',
    'Bentuk soal baru: tabel angka, suku ke-n, kecukupan data, dan perbandingan tiga data.',
    'Semua soal kini menjelaskan alasan untuk kelima pilihannya.',
    'Tanda ragu-ragu di layar ujian, dan kartu nilai yang bisa dibagikan.',
    'Halaman baru: cara soal diperiksa, privasi, ketentuan, kontak, dan dukungan.',
  ]],
  ['Desember 2026', [
    'Lolosin pertama kali tayang, lalu bertambah menjadi 20 paket dengan 2.200 soal.',
    'Pembahasan langkah demi langkah, Belajar hari ini, laporan soal, dan pengingat cadangan.',
  ]],
];
const BAGIAN = { teks: 'teks soal', opsi: 'pilihan', alasan: 'alasan', pembahasan: 'pembahasan', rujukan: 'rujukan', bobot: 'poin', kunci: 'kunci' };

/** @typedef {{ tanggal: string, id: string, bagian: string[], kunci: boolean, ket: string }} Koreksi */
/** @returns {Promise<Koreksi[]>} */
async function ambilKoreksi() {
  const res = await fetch('/data/koreksi.json');
  if (!res.ok) throw new Error(`koreksi: ${res.status}`);
  return res.json();
}

/** "P3-TWK-07" menjadi "Paket 3, TWK 7". */
const sebutSoal = (id) => {
  const { paket, subtes, nomor } = uraiId(id);
  return `Paket ${paket}, ${subtes} ${nomor}`;
};
const tulisTanggalKoreksi = (t) => (t.length === 10 ? tulisTanggal(t) : 'Desember 2026');

/** @param {Koreksi[]} [koreksi] */
export async function tampilPerubahan(koreksi = undefined) {
  const daftar = Array.isArray(koreksi) ? koreksi : await ambilKoreksi();
  const perTanggal = Map.groupBy ? Map.groupBy(daftar, (x) => x.tanggal) : daftar.reduce((m, x) => m.set(x.tanggal, [...(m.get(x.tanggal) ?? []), x]), new Map());
  const kunci = daftar.filter((x) => x.kunci).length;
  return {
    judul: 'Perubahan dan koreksi soal',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Perubahan dan koreksi soal'),
      h('p', { class: 'pengantar' }, 'Yang berubah di Lolosin, termasuk soal yang pernah keliru.'),
      RILIS.map(([kapan, isi]) => bagian(kapan, h('ul', {}, isi.map((x) => h('li', {}, x))))),
      bagian('Soal yang dibetulkan',
        `${daftar.length} soal pernah dibetulkan atau dipertegas. ${kunci ? `${kunci} di antaranya berubah kuncinya.` : 'Tidak ada yang berubah kuncinya, jadi nilai lama Anda tetap berlaku.'}`,
        [...perTanggal].sort(([a], [b]) => b.localeCompare(a)).map(([tanggal, isi]) =>
          h('details', { class: 'lipat' }, h('summary', {}, `${tulisTanggalKoreksi(tanggal)}, ${isi.length} soal`),
            h('ul', {}, isi.map((x) => h('li', {}, h('b', {}, sebutSoal(x.id)), ` (${SUBTOPIK[subtopikId(x.id)].nama}, ${x.bagian.map((b) => BAGIAN[b] ?? b).join(' dan ')}). `, x.ket))))))),
  };
}
