import { simpanan } from '../konteks.js';
import { muatBank } from '../bank.js';
import { judulTes } from '../alur.js';
import { cekAmbang } from '../penilaian.js';
import { SUBTES, URUTAN_SUBTES } from '../skd.js';
import { h, tulisWaktu, tulisDurasi } from '../util.js';
import { petaSoal, lencanaLolos, isiCatatan, namaFormasi, kalimatTarget } from './bagian.js';

export const tidakDitemukan = (apa) => ({
  judul: 'Tidak ditemukan',
  el: h('div', { class: 'halaman sempit' }, h('h1', {}, `${apa} tidak ditemukan`),
    h('p', {}, 'Mungkin sudah dihapus, atau tersimpan di peramban lain.'), h('p', {}, h('a', { class: 'tombol', href: '#/riwayat' }, 'Buka riwayat'))),
});

export async function tampilHasil(id) {
  const { data } = simpanan;
  const r = data.riwayat.find((x) => x.id === id);
  if (!r) return tidakDitemukan('Hasil tes');
  const { peta } = await muatBank();
  const ambang = cekAmbang(r.hasil, r.formasi);
  const target = kalimatTarget(r.hasil, data.profil.target);
  const catatan = data.catatan.find((c) => c.percobaan === r.id);
  const isi = catatan && isiCatatan(catatan);
  const baris = (k, n, kelas) => h('tr', { class: kelas }, h('th', { scope: 'row' }, k), h('td', {}, n));
  const el = h('div', { class: 'halaman' },
    h('h1', {}, 'Nilai Anda'),
    h('div', { class: 'dua-kolom' },
      h('div', {},
        h('table', { class: 'tabel-cat' }, h('caption', {}, `Simulasi SKD, ${judulTes(r)}`),
          h('tbody', {},
            baris('Peserta', data.profil.nama || 'Peserta'),
            baris('Jenis kebutuhan', namaFormasi(r.formasi, r.netra)),
            baris('Selesai', `${tulisWaktu(r.selesai)}${r.habis ? ' (waktu habis)' : ''}`),
            URUTAN_SUBTES.map((s) => baris(s, [String(r.hasil.subtes[s].nilai), h('span', { class: 'redup' }, ` dari ${r.hasil.subtes[s].maks}`), h('span', { class: 'tersembunyi' }, ` ${SUBTES[s].nama}`)])),
            baris('Total nilai', `${r.hasil.total} dari ${r.hasil.maks}`, 'total'))),
        h('p', { gaya: { 'margin-top': '1rem' } }, lencanaLolos(ambang.lolos, ambang.perkiraan)),
        target && h('p', {}, target),
        h('p', { class: 'redup' }, `Waktu terpakai ${tulisDurasi((r.selesai - r.mulai) / 1000)}.`,
          r.pindah > 0 && ` Anda ${r.pindah} kali meninggalkan layar ujian. Di tes sebenarnya, catatan dan gawai tidak boleh dibawa masuk.`,
          r.pindah === 0 && ' Anda tidak pernah meninggalkan layar ujian.'),
        h('div', { class: 'baris-tombol' },
          h('a', { class: 'tombol tombol-utama', href: `#/pembahasan/${r.id}/salah` }, 'Pembahasan soal yang salah'),
          h('a', { class: 'tombol', href: `#/pembahasan/${r.id}/semua` }, 'Semua pembahasan'))),
      petaSoal(r, peta)),
    isi ? isi.el : h('p', { class: 'redup' }, 'Catatan belajar untuk tes ini sudah dihapus.'),
    catatan && h('p', { class: 'redup' }, 'Halaman ini tersimpan sebagai ', h('a', { href: `#/catatan/${catatan.id}` }, 'Catatan Belajar'), ' dan bisa dibuka lagi kapan saja.'));
  return { el, judul: 'Nilai', tutup: isi?.tutup };
}
