import { simpanan } from '../konteks.js';
import { judulTes } from '../alur.js';
import { cekAmbang } from '../penilaian.js';
import { grafikGaris } from '../grafik.js';
import { FORMASI, NILAI_MAKS } from '../skd.js';
import { h, tulisWaktu } from '../util.js';
import { barisPilihan, tandaLolos } from './bagian.js';
import { daftarCatatanLama } from './hasil.js';

const MAKS_GRAFIK = 12;

export function tampilRiwayat() {
  const wadah = h('div', { class: 'halaman' });
  const gambar = () => wadah.replaceChildren(...isi(gambar).filter(Boolean));
  gambar();
  return { el: wadah, judul: 'Nilai' };
}

function isi(ulangi) {
  const { data } = simpanan;
  if (!data.riwayat.length) {
    return [h('h1', {}, 'Nilai'),
      h('p', { class: 'pengantar' }, 'Belum ada nilai. Kerjakan satu ujian, lalu nilai dan pembahasannya muncul di sini.'),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: '#/mulai/kilat' }, 'Coba tes singkat, 22 soal'),
      daftarCatatanLama(ulangi)];
  }
  const penuh = data.riwayat.filter((r) => r.jenis !== 'kilat').slice(-MAKS_GRAFIK);
  const ambang = Object.values(FORMASI[data.profil.formasi].ambang || {});
  const minimal = ambang.length === 3 ? ambang.reduce((a, b) => a + b, 0) : FORMASI[data.profil.formasi].ambang?.total;
  return [
    h('h1', {}, 'Nilai'),
    penuh.length > 1 && h('section', { class: 'kertas' },
      grafikGaris({ judul: 'Perkembangan nilai ujian', nilai: penuh.map((r) => r.hasil.total), maks: NILAI_MAKS, ambang: minimal, label: penuh.map((r) => `${judulTes(r)}, ${tulisWaktu(r.selesai)}`) }),
      h('p', { class: 'kecil redup' }, `Dari yang lama ke yang terbaru.${minimal ? ` Garis putus-putus adalah jumlah nilai minimal, ${minimal}.` : ''}`)),
    h('div', { class: 'pilihan' }, [...data.riwayat].reverse().map((r) => {
      const a = cekAmbang(r.hasil, r.formasi);
      return barisPilihan({
        rute: `hasil/${r.id}`,
        judul: `${judulTes(r)}: ${r.hasil.total} dari ${r.hasil.maks}`,
        uraian: tulisWaktu(r.selesai),
        tanda: tandaLolos(a.lolos, a.perkiraan),
      });
    })),
    daftarCatatanLama(ulangi),
  ];
}
