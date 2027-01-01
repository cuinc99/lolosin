// Latihan: satu soal, periksa, lalu jawaban benar dan pembahasannya langsung terlihat.
import { simpanan, pergi } from '../konteks.js';
import { muatSoal, soalLatihan } from '../bank.js';
import { catatJawaban, siapDiulang } from '../ulang.js';
import { catatLatihan, golongan, penguasaan } from '../statistik.js';
import { soalHarian } from '../harian.js';
import { hasilSoal, poinSoal, perluUlang } from '../penilaian.js';
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, subtopikDari } from '../skd.js';
import { h, hariIni, pesan, tulisTanggal } from '../util.js';
import { pokokSoal, opsiSoal, laporSoal } from './soal.js';
import { uraianSoal } from './uraian.js';
import { barisPilihan, kembaliKe } from './bagian.js';
import { gulirKe, munculkan } from '../gerak.js';

const JUMLAH = 10;
const TANDA = { kuat: ['Sudah kuat', 'tanda-ya'], cukup: ['Cukup', ''], lemah: ['Perlu latihan', 'tanda-tidak'] };

/** Satu atau dua soal belum cukup untuk menilai orang, jadi labelnya netral dulu. */
export const CUKUP_DATA = 3;

/** @param {string} s subtopik  @param {{ persen: number, jumlah: number }} [p] hasil `penguasaan`; kosong berarti belum dicoba */
export function tandaTopik(s, p) {
  if (p && p.jumlah < CUKUP_DATA) return h('span', { class: 'tanda tanda-sepi' }, 'Baru dicoba');
  const g = p && golongan(s, p.persen);
  const [label, kelas] = TANDA[g] ?? ['Belum dicoba', 'tanda-sepi'];
  return h('span', { class: `tanda ${kelas}`.trim() }, label);
}

export async function tampilLatihan(cara, arg) {
  if (cara === 'hari-ini') return sesiLatihan({ judul: 'Belajar hari ini', kembali: '', soal: await isiSoal(soalHarian(simpanan.data, hariIni())) });
  if (cara === 'ulang') {
    const id = siapDiulang(simpanan.data.ulang, hariIni());
    if (!id.length) return tidakAdaUlangan();
    return sesiLatihan({ judul: 'Ulangi soal yang salah', kembali: 'latihan', soal: await isiSoal(id.slice(0, JUMLAH)) });
  }
  if (cara === 'fokus') {
    const subtopik = Object.hasOwn(SUBTOPIK, arg || '') ? [arg] : Object.hasOwn(SUBTES, arg || '') ? subtopikDari(arg) : null;
    if (subtopik) {
      const satu = subtopik.length === 1;
      return sesiLatihan({
        judul: satu ? SUBTOPIK[arg].nama : `Latihan ${arg}`,
        kembali: satu ? `materi/${arg}` : `latihan/${arg}`,
        soal: await isiSoal(soalLatihan({ subtopik, jumlah: JUMLAH, tampil: simpanan.data.tampil })),
      });
    }
  }
  return Object.hasOwn(SUBTES, cara || '') ? daftarTopik(cara) : pemilih();
}
const isiSoal = async (id) => [...(await muatSoal(id)).values()];

function tidakAdaUlangan() {
  const berikut = Object.values(simpanan.data.ulang).map((u) => u.jatuh).sort()[0];
  return {
    judul: 'Ulangi soal yang salah',
    el: h('div', { class: 'halaman' }, kembaliKe('latihan', 'Latihan'), h('h1', {}, 'Tidak ada yang perlu diulang hari ini'),
      h('p', {}, berikut
        ? `Soal yang sudah Anda perbaiki akan muncul sekali lagi mulai ${tulisTanggal(berikut)}, untuk memastikan Anda masih ingat.`
        : 'Soal yang Anda jawab salah akan terkumpul di sini, supaya mudah diulang.'),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: '#/latihan' }, 'Pilih latihan lain')),
  };
}

function pemilih() {
  const siap = siapDiulang(simpanan.data.ulang, hariIni()).length;
  return {
    judul: 'Latihan',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Latihan'),
      h('p', { class: 'pengantar' }, 'Sepuluh soal tanpa batas waktu. Setiap jawaban langsung dibahas.'),
      h('div', { class: 'pilihan' }, URUTAN_SUBTES.map((s) => barisPilihan({ rute: `latihan/${s}`, judul: `${SUBTES[s].awam} (${s})`, uraian: SUBTES[s].uraian }))),
      siap > 0 && h('div', { class: 'pilihan' }, barisPilihan({ rute: 'latihan/ulang', judul: 'Ulangi soal yang salah', uraian: `${siap} soal siap diulang` }))),
  };
}

function daftarTopik(s) {
  const p = penguasaan(simpanan.data);
  return {
    judul: `Latihan ${s}`,
    el: h('div', { class: 'halaman' },
      kembaliKe('latihan', 'Latihan'),
      h('h1', {}, `${SUBTES[s].awam} (${s})`),
      h('p', { class: 'pengantar' }, `${SUBTES[s].uraian}.`),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: `#/latihan/fokus/${s}` }, `Mulai ${JUMLAH} soal campuran`),
      h('section', { class: 'bagian' }, h('h2', {}, 'Atau pilih satu topik'),
        h('p', { class: 'redup' }, 'Setiap topik berisi ringkasan materi dan latihan.'),
        h('div', { class: 'pilihan' }, subtopikDari(s).map((x) => barisPilihan({
          rute: `materi/${x}`, judul: SUBTOPIK[x].nama, sisi: tandaTopik(x, p[x]),
        }))))),
  };
}

/** @param {{ judul: string, kembali: string, soal: Soal[] }} p */
function sesiLatihan({ judul, kembali, soal }) {
  const titik = soal.map(() => h('span'));
  const kemajuan = h('div', { class: 'kemajuan', role: 'progressbar', 'aria-label': 'Kemajuan latihan', 'aria-valuemin': '0', 'aria-valuemax': String(soal.length) }, titik);
  const kartu = h('section', { class: 'kertas soal-kartu' });
  const aksi = h('div', { class: 'tumpuk' });
  const el = h('div', { class: 'halaman' }, kembaliKe(kembali, 'Berhenti latihan'), h('h1', { class: 'judul-kecil' }, judul), kemajuan, kartu, aksi);
  /** @type {{ q: Soal, j: number }[]} */
  const terjawab = [];
  let i = 0;
  let pilih = null;
  let terbuka = false;
  let tutupTeguran;
  let mulai = performance.now();

  function perbaruiKemajuan() {
    kemajuan.setAttribute('aria-valuenow', String(i + Number(terbuka)));
    titik.forEach((t, k) => { t.className = k < i || (k === i && terbuka) ? 'terisi' : k === i ? 'kini' : ''; });
  }

  function gambar(fokus = true) {
    perbaruiKemajuan();
    if (i >= soal.length) {
      ringkasan();
      return;
    }
    const q = soal[i];
    const judulSoal = h('h2', { tabindex: '-1' }, `Soal ${i + 1} dari ${soal.length}`);
    const status = h('div', { role: 'status', tabindex: '-1', class: 'putusan' },
      terbuka && putusan(q));
    const isi = [pokokSoal(q), opsiSoal(q, { terpilih: pilih, saatPilih: (x) => { pilih = x; tutupTeguran?.(); }, buka: terbuka, nama: `latih-${i}` })];
    const bahasan = terbuka ? [status, uraianSoal(q, pilih), h('p', { class: 'soal-kaki' }, laporSoal(q))] : [status];
    kartu.replaceChildren(
      h('div', { class: 'soal-kepala' }, judulSoal, SUBTOPIK[q.subtopik].nama !== judul && h('span', { class: 'redup kecil' }, `${q.subtes}, ${SUBTOPIK[q.subtopik].nama}`)),
      ...isi, ...bahasan);
    aksi.replaceChildren(...(terbuka
      ? [h('button', { type: 'button', class: 'tombol tombol-utama tombol-besar', onclick: lanjut }, i + 1 < soal.length ? 'Soal berikutnya' : 'Lihat hasil latihan')]
      : [h('button', { type: 'button', class: 'tombol tombol-utama tombol-besar', onclick: periksa }, 'Periksa jawaban'),
        h('button', { type: 'button', class: 'tombol tombol-besar', onclick: lanjut }, 'Lewati soal ini')]));
    if (!fokus || !el.isConnected) return;
    (terbuka ? status : judulSoal).focus({ preventScroll: true });
    if (terbuka) {
      bahasan.forEach((x, n) => munculkan(x, { tunda: n * 80 }));
      gulirKe(status);
    } else {
      munculkan(isi, { dari: '14px 0', lama: 180 });
      scrollTo(0, 0);
    }
  }
  function putusan(q) {
    if (hasilSoal(q, pilih) === 'benar') return h('p', { class: 'putusan-ya' }, q.subtes === 'TKP' ? 'Paling tepat, 5 poin.' : 'Benar.');
    if (perluUlang(q, pilih)) return h('p', { class: 'putusan-tidak' }, `${q.subtes === 'TKP' ? `Kurang tepat, ${poinSoal(q, pilih)} dari 5 poin.` : 'Belum tepat.'} Soal ini masuk daftar ulangan.`);
    return h('p', { class: 'putusan-ya' }, 'Hampir paling tepat, 4 dari 5 poin.');
  }
  function lanjut() {
    i += 1;
    pilih = null;
    terbuka = false;
    mulai = performance.now();
    gambar();
  }
  function periksa() {
    if (pilih === null) {
      tutupTeguran = pesan('Pilih dulu salah satu jawaban.');
      return;
    }
    const q = soal[i];
    const { data } = simpanan;
    catatJawaban(data.ulang, q, pilih, hariIni());
    catatLatihan(data, { subtopik: q.subtopik, nilai: poinSoal(q, pilih), detik: Math.min(600, (performance.now() - mulai) / 1000), tanggal: hariIni() });
    data.tampil[q.id] = (data.tampil[q.id] || 0) + 1;
    simpanan.simpan();
    terjawab.push({ q, j: pilih });
    terbuka = true;
    gambar();
  }

  function ringkasan() {
    const n = terjawab.length;
    const tepat = terjawab.filter((c) => !perluUlang(c.q, c.j)).length;
    const siap = siapDiulang(simpanan.data.ulang, hariIni()).length;
    el.replaceChildren(
      h('h1', { tabindex: '-1' }, 'Latihan selesai'),
      h('p', { class: 'pengantar' }, n === 0
        ? 'Belum ada soal yang dijawab.'
        : [h('b', {}, `${tepat} dari ${n} soal sudah tepat.`), tepat === n ? ' Bagus, pertahankan.' : ` ${n - tepat} soal masuk daftar ulangan.`]),
      h('div', { class: 'tumpuk' },
        h('button', { type: 'button', class: 'tombol tombol-utama tombol-besar', onclick: () => pergi(location.hash.slice(2)) }, `Latihan ${JUMLAH} soal lagi`),
        siap > 0 && !location.hash.endsWith('/ulang') && h('a', { class: 'tombol tombol-besar', href: '#/latihan/ulang' }, `Ulangi soal yang salah (${siap})`),
        h('a', { class: 'tombol tombol-besar', href: '#/' }, 'Selesai, ke beranda')));
    munculkan([...el.children], { dari: '0 10px' });
    scrollTo(0, 0);
    el.querySelector('h1').focus({ preventScroll: true });
  }

  function tombol(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || i >= soal.length || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    const idx = 'abcde'.includes(k) && k.length === 1 ? 'abcde'.indexOf(k) : /^[1-5]$/.test(k) ? Number(k) - 1 : -1;
    if (idx >= 0 && !terbuka) {
      const r = el.querySelectorAll('input[type="radio"]')[idx];
      r.checked = true;
      r.focus();
      pilih = idx;
      tutupTeguran?.();
    } else if (k === 'enter' && !e.target.closest?.('button, a, summary, .uraian')) {
      if (terbuka) lanjut();
      else periksa();
    } else return;
    e.preventDefault();
  }
  document.addEventListener('keydown', tombol);
  gambar(false);
  return { el, judul, tahan: () => true, tutup: () => { tutupTeguran?.(); document.removeEventListener('keydown', tombol); } };
}
