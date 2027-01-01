import { simpanan } from '../konteks.js';
import { SEMUA_PAKET } from '../bank.js';
import { infoTes, judulTes } from '../alur.js';
import { JUMLAH_HARIAN, dijawabPada, rencanaHarian } from '../harian.js';
import { terbaikPerPaket } from '../statistik.js';
import { sisaMs, hitungJawaban } from '../ujian.js';
import { JADWAL, SUBTOPIK, menitUjian } from '../skd.js';
import { cekAmbang } from '../penilaian.js';
import { h, hariIni, selisihHari, tulisTanggal, tulisJam } from '../util.js';
import { barisPilihan } from './bagian.js';
import { petunjukIphone } from './cadangan.js';
import { HARI_TES } from './info.js';

/** Ajakan memasang aplikasi. Peramban bisa mengabari sesudah beranda tergambar. */
export const petunjukPasang = { acara: null, saatSiap: null };

/** Kartu persiapan muncul sejak sekian hari sebelum tes. */
const HARI_PERSIAPAN = 7;

/**
 * Tanggal bawaan adalah hari pertama SKD, bukan jadwal pengguna, jadi kalimatnya dibedakan.
 * @param {string} tanggal @param {string} kini
 */
function hitungMundur(tanggal, kini) {
  const n = selisihHari(kini, tanggal);
  const atur = (label) => h('a', { href: '#/pengaturan' }, label);
  if (tanggal === JADWAL.skdMulai) {
    if (n > 0) return [h('b', {}, `${n} hari lagi`), ` tes SKD dimulai, ${tulisTanggal(tanggal)}. `, atur('Isi tanggal tes Anda')];
    if (kini <= JADWAL.skdSelesai) return [h('b', {}, 'Tes SKD sedang berlangsung'), ` sampai ${tulisTanggal(JADWAL.skdSelesai)}. `, atur('Isi tanggal tes Anda')];
  }
  if (n > 0) return [h('b', {}, `${n} hari lagi`), ` menuju tes Anda, ${tulisTanggal(tanggal)}. `, atur('Ubah tanggal')];
  if (n === 0) return h('b', {}, 'Hari ini jadwal tes Anda. Semoga lancar!');
  return ['Tanggal tes yang tersimpan sudah lewat. ', atur('Ubah tanggal')];
}

/** @param {string} tanggal @param {string} kini */
function persiapanTes(tanggal, kini) {
  const akhir = tanggal === JADWAL.skdMulai ? JADWAL.skdSelesai : tanggal;
  if (selisihHari(kini, tanggal) > HARI_PERSIAPAN || kini > akhir) return null;
  return h('section', { class: 'kertas' }, h('h2', {}, 'Siapkan hari tes Anda'), h('ul', {}, HARI_TES.map((x) => h('li', {}, x))));
}

/** Sampul untuk orang yang sudah pernah berlatih: satu ketukan, tanpa memilih apa pun. */
function belajarHariIni(data, kini, mundur, paket, menit) {
  const { ulang, topik, baru } = rencanaHarian(data, kini);
  const dijawab = dijawabPada(data, kini);
  const sudah = dijawab >= JUMLAH_HARIAN;
  return h('section', { class: 'sampul' },
    h('p', { class: 'mundur' }, mundur),
    h('h1', {}, 'Belajar hari ini'),
    h('p', {}, sudah && `Anda sudah berlatih ${dijawab} soal hari ini. Masih kuat? `, `${JUMLAH_HARIAN} soal tanpa batas waktu, langsung dibahas:`),
    h('ul', {},
      ulang.length > 0 && h('li', {}, `${ulang.length} soal yang pernah salah`),
      topik.map((t) => h('li', {}, `${t.jumlah} soal ${SUBTOPIK[t.s].nama}`)),
      !topik.length && h('li', {}, `${baru} soal campuran semua topik`)),
    h('a', { class: 'tombol tombol-utama tombol-besar', href: '#/latihan/hari-ini' }, sudah ? `Belajar ${JUMLAH_HARIAN} soal lagi` : 'Mulai belajar'),
    h('p', { class: 'sampul-kecil' }, `Punya waktu ${menit} menit? `, h('a', { href: `#/mulai/paket-${paket}` }, `Mulai ujian Paket ${paket}`)));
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
  const kini = hariIni();
  const sesi = simpanan.bacaUjian();
  const terbaik = terbaikPerPaket(data);
  const paket = SEMUA_PAKET.find((p) => !terbaik.has(p)) ?? SEMUA_PAKET.at(-1);
  const pernah = data.riwayat.length > 0 || data.latihan.length > 0;
  const menit = menitUjian(data.profil.formasi, data.profil.netra);
  const mundur = hitungMundur(data.profil.tanggalSkd, kini);

  const utama = sesi
    ? h('section', { class: 'sampul' },
      h('h1', {}, `${judulTes(sesi)} belum selesai`),
      h('p', {}, `Sisa waktu ${tulisJam(sisaMs(sesi))}. Anda sudah menjawab ${hitungJawaban(sesi).dijawab} dari ${sesi.soal.length} soal. Waktu terus berjalan.`),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: '#/ujian' }, 'Lanjutkan ujian'))
    : pernah
      ? belajarHariIni(data, kini, mundur, paket, menit)
      : h('section', { class: 'sampul' },
        h('p', { class: 'mundur' }, mundur),
        h('h1', {}, 'Latihan tes CPNS seperti ujian aslinya'),
        h('p', {}, `${infoTes(`paket-${paket}`).jumlah} soal, ${menit} menit. Setelah selesai, nilai dan pembahasannya langsung keluar.`),
        h('a', { class: 'tombol tombol-utama tombol-besar', href: `#/mulai/paket-${paket}` }, `Mulai ujian Paket ${paket}`),
        h('p', { class: 'sampul-kecil' }, 'Baru pertama kali? ', h('a', { href: '#/mulai/kilat' }, 'Coba tes singkat, 22 soal')));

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
    !sesi && persiapanTes(data.profil.tanggalSkd, kini),
    petunjukIphone(pernah),
    h('nav', { class: 'pilihan', 'aria-label': 'Latihan' },
      barisPilihan({ rute: 'latihan', judul: 'Latihan per materi', uraian: 'Pilih sendiri topik yang mau dipelajari' }),
      pernah && !sesi && barisPilihan({ rute: 'mulai/kilat', judul: 'Tes singkat', uraian: '22 soal dalam 20 menit' })),
    lembarPaket(terbaik),
    pasang);
  return { el, judul: 'Beranda' };
}
