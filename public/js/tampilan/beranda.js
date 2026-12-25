import { simpanan } from '../konteks.js';
import { muatBank } from '../bank.js';
import { JENIS_TES, judulTes } from '../alur.js';
import { jatuhTempo } from '../ulang.js';
import { subtopikTerlemah, hariBeruntun, paketSelesai } from '../statistik.js';
import { sisaMs, hitungJawaban } from '../ujian.js';
import { SUBTOPIK, NILAI_MAKS, menitUjian } from '../skd.js';
import { cekAmbang } from '../penilaian.js';
import { h, hariIni, selisihHari, tambahHari, keTanggal, tulisTanggal, tulisJam, tulisHari } from '../util.js';
import { petaSoal, daftarTugas, lencanaLolos, kalimatTarget } from './bagian.js';

/** Ajakan memasang aplikasi. Peramban bisa mengabari sesudah beranda tergambar. */
export const petunjukPasang = { acara: null, saatSiap: null };

export function hitungMundur(tanggal) {
  const n = selisihHari(hariIni(), tanggal);
  if (n > 0) return [h('strong', {}, String(n)), h('span', {}, `hari menuju SKD (${tulisTanggal(tanggal)}). `, h('a', { href: '#/pengaturan' }, 'Ubah tanggal'))];
  if (n === 0) return [h('span', {}, h('b', {}, 'Hari ini jadwal SKD Anda. '), 'Bawa identitas dan kartu peserta, lalu datang lebih awal.')];
  return [h('span', {}, 'Tanggal SKD yang tersimpan sudah lewat. ', h('a', { href: '#/pengaturan' }, 'Perbarui tanggal'))];
}

export async function tampilBeranda() {
  const { data } = simpanan;
  const sesi = simpanan.bacaUjian();
  const penuh = data.riwayat.filter((r) => r.jenis !== 'kilat');
  const terakhir = penuh.at(-1);
  const { peta } = terakhir ? await muatBank() : { peta: null };
  const ambang = terakhir && cekAmbang(terakhir.hasil, terakhir.formasi);
  const kini = hariIni();
  const tempo = jatuhTempo(data.ulang, kini).length;
  const lemah = subtopikTerlemah(data);
  const catatan = data.catatan.findLast((c) => c.analisa?.rencana.some((r) => r.tanggal === kini));
  const terbaru = data.catatan.findLast((c) => c.analisa);
  const idx = catatan ? catatan.analisa.rencana.findIndex((r) => r.tanggal === kini) : -1;
  const runtun = hariBeruntun(data, kini, { keTanggal, tambahHari });
  const selesai = paketSelesai(data);
  const berikut = [1, 2, 3].find((p) => !selesai.includes(p));
  const saran = berikut ? `paket-${berikut}` : 'acak';
  const menit = menitUjian(data.profil.formasi, data.profil.netra);

  const tes = (kunci) => {
    const t = JENIS_TES[kunci];
    const hasil = data.riwayat.filter((r) => r.jenis === t.jenis && r.paket === t.paket);
    const terbaik = hasil.reduce((a, r) => (!a || r.hasil.total > a.hasil.total ? r : a), null);
    const uraian = {
      paket: `110 soal, ${menit} menit`,
      acak: `110 soal campuran dari seluruh bank, ${menit} menit`,
      kilat: `22 soal dengan komposisi yang sama, ${Math.round(menit / 5)} menit`,
    }[t.jenis];
    return h('li', {},
      h('div', {}, h('h3', {}, t.judul), h('p', { class: 'redup' }, uraian)),
      h('div', { class: 'nilai-terbaik angka' }, terbaik
        ? [h('b', {}, String(terbaik.hasil.total)), h('span', { class: 'redup' }, ` dari ${terbaik.hasil.maks || NILAI_MAKS}, terbaik dari ${hasil.length} tes`)]
        : h('span', { class: 'redup' }, 'Belum dikerjakan')),
      h('a', { class: 'tombol', href: `#/mulai/${kunci}`, 'aria-label': `Kerjakan ${t.judul}` }, 'Kerjakan'));
  };

  const kotakPasang = h('div', { hidden: !petunjukPasang.acara }, h('h2', {}, 'Pasang di perangkat'),
    h('p', {}, 'Lolosin bisa dibuka dari layar utama dan dipakai luring.'),
    h('button', { type: 'button', class: 'tombol', onclick: async () => {
      kotakPasang.hidden = true;
      await petunjukPasang.acara?.prompt();
      petunjukPasang.acara = null;
    } }, 'Pasang Lolosin'));
  petunjukPasang.saatSiap = () => { kotakPasang.hidden = false; };

  const el = h('div', { class: 'halaman' },
    sesi && h('div', { class: 'berita' },
      h('p', {}, h('b', {}, `${judulTes(sesi)} masih berjalan. `), `Sisa waktu ${tulisJam(sisaMs(sesi))}, terjawab ${hitungJawaban(sesi).dijawab} dari ${sesi.soal.length} soal. Waktu tetap berjalan walau halaman ditutup.`),
      h('div', { class: 'baris-tombol' }, h('a', { class: 'tombol tombol-utama', href: '#/ujian' }, 'Lanjutkan ujian'))),
    h('section', { class: 'sampul' },
      h('div', {},
        h('h1', {}, 'Latihan SKD CPNS 2026 dengan alur seperti CAT'),
        h('p', { class: 'pengantar' }, '110 soal, pembahasan setiap soal, dan rencana belajar dari hasil tes Anda. Tanpa akun; hasil dan catatan disimpan di peramban ini. Analisis AI hanya jalan bila Anda memintanya.'),
        h('div', { class: 'baris-tombol' },
          h('a', { class: 'tombol tombol-utama', href: `#/mulai/${saran}` }, `Mulai simulasi ${JENIS_TES[saran].judul}`),
          h('a', { class: 'tombol', href: '#/mulai/kilat' }, 'Tes kilat 22 soal')),
        h('div', { class: 'mundur' }, hitungMundur(data.profil.tanggalSkd))),
      h('div', {},
        terakhir && h('p', {}, h('b', {}, `Tes terakhir: ${judulTes(terakhir)}, nilai ${terakhir.hasil.total}. `), lencanaLolos(ambang.lolos, ambang.perkiraan), ' ', kalimatTarget(terakhir.hasil, data.profil.target)),
        petaSoal(terakhir, peta, terakhir ? undefined : 'Satu kotak untuk satu soal. Sesudah tes pertama, peta ini menunjukkan soal yang benar dan yang perlu diulang.'))),
    h('section', { class: 'bagian' },
      h('h2', {}, 'Hari ini'),
      h('div', { class: 'hari-ini' },
        h('div', { class: 'panel' }, h('h3', {}, 'Ulangan'),
          tempo
            ? [h('p', {}, `${tempo} soal yang pernah salah perlu diulang hari ini.`), h('a', { class: 'tombol tombol-kecil', href: '#/latihan/ulang' }, 'Ulangi sekarang')]
            : h('p', { class: 'redup' }, Object.keys(data.ulang).length ? 'Tidak ada yang jatuh tempo. Soal di bank kesalahan akan muncul lagi sesuai jadwalnya.' : 'Soal yang Anda jawab salah akan masuk ke sini dan muncul lagi pada jarak hari tertentu.')),
        h('div', { class: 'panel' }, h('h3', {}, 'Rencana belajar'),
          idx >= 0
            ? [h('p', { class: 'redup' }, `${tulisHari(kini)}: ${catatan.analisa.rencana[idx].jenis}`), daftarTugas(catatan, catatan.analisa.rencana[idx], idx), h('p', { class: 'kecil' }, h('a', { href: `#/catatan/${catatan.id}` }, 'Buka catatan belajar'))]
            : terbaru
              ? h('p', { class: 'redup' }, terbaru.analisa.rencana[0]?.tanggal > kini ? `Rencana dari tes terakhir dimulai ${tulisHari(terbaru.analisa.rencana[0].tanggal)}. ` : 'Tidak ada tugas untuk hari ini. ', h('a', { href: `#/catatan/${terbaru.id}` }, 'Lihat rencananya'))
              : h('p', { class: 'redup' }, 'Rencana harian disusun otomatis sesudah Anda menyelesaikan satu tes.')),
        h('div', { class: 'panel' }, h('h3', {}, 'Paling perlu dilatih'),
          lemah.length
            ? h('ul', {}, lemah.map((x) => h('li', {}, h('a', { href: `#/latihan/fokus/${x.s}` }, SUBTOPIK[x.s].nama), h('span', { class: 'redup' }, ` ${x.persen}% dari nilai penuh`))))
            : h('p', { class: 'redup' }, 'Kerjakan tes atau latihan dulu supaya subtopik terlemah terlihat.'),
          runtun > 1 && h('p', { class: 'kecil redup' }, `Anda sudah berlatih ${runtun} hari berturut-turut.`)))),
    h('section', { class: 'bagian' }, h('h2', {}, 'Pilih tes'), h('ul', { class: 'daftar-tes' }, Object.keys(JENIS_TES).map(tes))),
    h('section', { class: 'bagian dua-kolom' },
      h('div', {}, h('h2', {}, 'Ambang batas 2026'),
        h('p', {}, 'Kebutuhan umum: TWK 65, TIU 80, dan TKP 166, ketiganya harus terpenuhi. Kebutuhan khusus memakai angka lain.'),
        h('p', {}, h('a', { href: '#/info' }, 'Lihat aturan, jadwal, dan sumber resminya'))),
      kotakPasang));
  return { el, judul: 'Beranda' };
}
