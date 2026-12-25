import { simpanan } from '../konteks.js';
import { SEMUA_PAKET } from '../bank.js';
import { infoTes, judulTes } from '../alur.js';
import { siapDiulang } from '../ulang.js';
import { terbaikPerPaket } from '../statistik.js';
import { sisaMs, hitungJawaban } from '../ujian.js';
import { menitUjian } from '../skd.js';
import { cekAmbang } from '../penilaian.js';
import { h, hariIni, selisihHari, tulisTanggal, tulisJam } from '../util.js';
import { barisPilihan } from './bagian.js';

/** Ajakan memasang aplikasi. Peramban bisa mengabari sesudah beranda tergambar. */
export const petunjukPasang = { acara: null, saatSiap: null };

function hitungMundur(tanggal) {
  const n = selisihHari(hariIni(), tanggal);
  const ubah = (label) => h('a', { href: '#/pengaturan' }, label);
  if (n > 0) return [h('b', {}, `${n} hari lagi`), ` menuju tes, ${tulisTanggal(tanggal)}. `, ubah('Ubah tanggal')];
  if (n === 0) return [h('b', {}, 'Hari ini jadwal tes Anda.'), ' Bawa KTP dan kartu peserta, lalu berangkat lebih awal.'];
  return ['Tanggal tes yang tersimpan sudah lewat. ', ubah('Ubah tanggal')];
}

/** Dua puluh paket sebagai lembar jawaban: bulatan yang terisi penuh sudah dikerjakan. */
function lembarPaket(terbaik) {
  const selesai = terbaik.size;
  return h('section', { class: 'lembar' },
    h('h2', {}, 'Pilih paket ujian'),
    h('p', { class: 'redup' }, selesai
      ? `${selesai} dari ${SEMUA_PAKET.length} paket sudah dikerjakan. Angka di bawah bulatan adalah nilai terbaik Anda.`
      : 'Soal di setiap paket berbeda. Bulatan terisi penuh setelah paketnya dikerjakan.'),
    h('ol', { class: 'lembar-isi' }, SEMUA_PAKET.map((p) => {
      const r = terbaik.get(p);
      const lolos = r && cekAmbang(r.hasil, r.formasi).lolos;
      return h('li', {}, h('a', {
        href: `#/mulai/paket-${p}`, class: r ? 'terisi' : null,
        'aria-label': `Paket ${p}, ${r ? `nilai terbaik ${r.hasil.total}${lolos ? ', lolos' : ''}` : 'belum dikerjakan'}`,
      }, h('span', { class: 'bulat' }, String(p)), h('small', {}, r ? String(r.hasil.total) : '')));
    })));
}

export function tampilBeranda() {
  const { data } = simpanan;
  const sesi = simpanan.bacaUjian();
  const terbaik = terbaikPerPaket(data);
  const siap = siapDiulang(data.ulang, hariIni()).length;
  const berikut = SEMUA_PAKET.find((p) => !terbaik.has(p)) ?? SEMUA_PAKET.at(-1);
  const kunci = `paket-${berikut}`;
  const pemula = !terbaik.size;
  const { judul, jumlah } = infoTes(kunci);

  const utama = sesi
    ? h('section', { class: 'sampul' },
      h('h1', {}, `${judulTes(sesi)} belum selesai`),
      h('p', {}, `Sisa waktu ${tulisJam(sisaMs(sesi))}. Anda sudah menjawab ${hitungJawaban(sesi).dijawab} dari ${sesi.soal.length} soal. Waktu terus berjalan.`),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: '#/ujian' }, 'Lanjutkan ujian'))
    : h('section', { class: 'sampul' },
      h('p', { class: 'mundur' }, hitungMundur(data.profil.tanggalSkd)),
      h('h1', {}, pemula ? 'Latihan tes CPNS seperti ujian aslinya' : `Lanjut ke ${judul}`),
      h('p', {}, `${jumlah} soal, ${menitUjian(data.profil.formasi, data.profil.netra)} menit. Setelah selesai, nilai dan pembahasannya langsung keluar.`),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: `#/mulai/${kunci}` }, `Mulai ujian ${judul}`),
      h('p', { class: 'sampul-kecil' }, pemula ? 'Baru pertama kali? ' : 'Waktunya sedikit? ', h('a', { href: '#/mulai/kilat' }, 'Coba tes singkat, 22 soal')));

  const pasang = h('p', { class: 'pasang', hidden: !petunjukPasang.acara },
    h('button', { type: 'button', class: 'tombol', onclick: async () => {
      pasang.hidden = true;
      await petunjukPasang.acara?.prompt();
      petunjukPasang.acara = null;
    } }, 'Pasang Lolosin di layar utama'),
    h('span', { class: 'kecil redup' }, 'Bisa dibuka seperti aplikasi biasa, juga tanpa internet.'));
  petunjukPasang.saatSiap = () => { pasang.hidden = false; };

  const el = h('div', { class: 'halaman beranda' },
    utama,
    h('nav', { class: 'pilihan', 'aria-label': 'Latihan' },
      siap > 0 && barisPilihan({ rute: 'latihan/ulang', judul: 'Ulangi soal yang salah', uraian: `${siap} soal siap diulang` }),
      barisPilihan({ rute: 'latihan', judul: 'Latihan per materi', uraian: '10 soal, jawabannya langsung dibahas' })),
    lembarPaket(terbaik),
    pasang);
  return { el, judul: 'Beranda' };
}
