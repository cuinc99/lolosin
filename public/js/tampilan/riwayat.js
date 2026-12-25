import { simpanan } from '../konteks.js';
import { judulTes } from '../alur.js';
import { cekAmbang } from '../penilaian.js';
import { penguasaan, hariBeruntun } from '../statistik.js';
import { grafikGaris } from '../grafik.js';
import { FORMASI, NILAI_MAKS, SUBTES, SUBTOPIK, URUTAN_SUBTES, URUTAN_SUBTOPIK } from '../skd.js';
import { h, tanya, tulisWaktu, hariIni, keTanggal, tambahHari } from '../util.js';
import { lencanaLolos } from './bagian.js';

const MAKS_GRAFIK = 20;

export function tampilRiwayat() {
  const wadah = h('div', { class: 'halaman' });
  const gambar = () => wadah.replaceChildren(...isi(gambar).filter(Boolean));
  gambar();
  return { el: wadah, judul: 'Riwayat' };
}

function isi(ulangi) {
  const { data } = simpanan;
  const { target } = data.profil;
  const penuh = data.riwayat.filter((r) => r.jenis !== 'kilat').slice(-MAKS_GRAFIK);
  const kini = hariIni();
  const soalLatihan = data.latihan.reduce((a, l) => a + Object.values(l.s).reduce((b, x) => b + x[0], 0), 0);
  const ambang = FORMASI[data.profil.formasi].ambang || {};
  const label = penuh.map((r) => `${judulTes(r)}, ${tulisWaktu(r.selesai)}`);
  const p = penguasaan(data);

  const hapus = async (r) => {
    const ya = await tanya({ judul: 'Hapus hasil tes ini?', isi: h('p', {}, `${judulTes(r)}, nilai ${r.hasil.total}, ${tulisWaktu(r.selesai)}. Catatan Belajar dari tes ini tidak ikut terhapus.`), ya: 'Hapus hasil tes', tidak: 'Batal', bahaya: true });
    if (!ya) return;
    simpanan.data.riwayat = simpanan.data.riwayat.filter((x) => x.id !== r.id);
    simpanan.simpan();
    ulangi();
  };
  const baris = (r) => {
    const a = cekAmbang(r.hasil, r.formasi);
    return h('tr', {},
      h('td', {}, h('a', { href: `#/hasil/${r.id}` }, judulTes(r)), h('br'), h('span', { class: 'redup kecil' }, tulisWaktu(r.selesai))),
      URUTAN_SUBTES.map((s) => h('td', { class: 'angka' }, String(r.hasil.subtes[s].nilai))),
      h('td', { class: 'angka' }, h('b', {}, String(r.hasil.total)), h('span', { class: 'redup kecil' }, `/${r.hasil.maks}`)),
      h('td', {}, lencanaLolos(a.lolos, a.perkiraan)),
      h('td', {}, h('button', { type: 'button', class: 'tombol-teks', 'aria-label': `Hapus ${judulTes(r)} ${tulisWaktu(r.selesai)}`, onclick: () => hapus(r) }, 'Hapus')));
  };

  return [
    h('h1', {}, 'Riwayat dan perkembangan'),
    h('p', {}, `${data.riwayat.length} tes, ${soalLatihan} soal latihan, ${hariBeruntun(data, kini, { keTanggal, tambahHari })} hari berturut-turut berlatih.`),
    penuh.length > 0 && h('section', { class: 'bagian' }, h('h2', {}, 'Nilai simulasi penuh'),
      h('p', { class: 'redup' }, `Dari yang lama ke yang baru${penuh.length === MAKS_GRAFIK ? `, ${MAKS_GRAFIK} tes terakhir` : ''}. Garis putus-putus adalah ambang untuk jenis kebutuhan ${FORMASI[data.profil.formasi].nama}. ${target ? `Garis titik-titik pada grafik Total adalah target Anda, ${target}. ` : ''}Tes kilat tidak dihitung.`),
      h('div', { class: 'grafik' },
        grafikGaris({ judul: 'Total', nilai: penuh.map((r) => r.hasil.total), maks: NILAI_MAKS, ambang: ambang.total, target, label }),
        URUTAN_SUBTES.map((s) => grafikGaris({ judul: s, nilai: penuh.map((r) => r.hasil.subtes[s].nilai), maks: SUBTES[s].maks, ambang: ambang[s], label })))),
    Object.keys(p).length > 0 && h('section', { class: 'bagian' }, h('h2', {}, 'Penguasaan per subtopik'),
      h('p', { class: 'redup' }, 'Gabungan lima tes terakhir dan latihan pada 30 hari latihan terakhir.'),
      h('div', { class: 'gulir' }, h('table', { class: 'tabel-subtopik' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Subtopik'), h('th', { class: 'opsional' }, h('span', { class: 'tersembunyi' }, 'Grafik')), h('th', { class: 'angka' }, 'Nilai'), h('th', { class: 'angka' }, 'Soal'))),
        h('tbody', {}, URUTAN_SUBTOPIK.filter((s) => p[s]).map((s) => h('tr', {},
          h('td', {}, h('span', { class: 'redup' }, `${SUBTOPIK[s].subtes} `), h('a', { href: `#/latihan/fokus/${s}` }, SUBTOPIK[s].nama)),
          h('td', { class: 'opsional' }, h('div', { class: 'batang', 'aria-hidden': 'true' }, h('span', { gaya: { width: `${p[s].persen}%` } }))),
          h('td', { class: 'angka' }, `${p[s].persen}%`),
          h('td', { class: 'angka' }, String(p[s].jumlah)))))))),
    h('section', { class: 'bagian' }, h('h2', {}, 'Semua tes'),
      data.riwayat.length
        ? h('div', { class: 'gulir' }, h('table', {},
          h('thead', {}, h('tr', {}, h('th', {}, 'Tes'), URUTAN_SUBTES.map((s) => h('th', { class: 'angka' }, s)), h('th', { class: 'angka' }, 'Total'), h('th', {}, 'Ambang batas'), h('th', {}, h('span', { class: 'tersembunyi' }, 'Tindakan')))),
          h('tbody', {}, [...data.riwayat].reverse().map(baris))))
        : h('p', { class: 'redup' }, 'Belum ada tes. ', h('a', { href: '#/mulai' }, 'Pilih tes pertama Anda'), '.')),
  ];
}
