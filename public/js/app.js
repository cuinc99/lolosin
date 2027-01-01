import { simpanan, gantiRute, terapkanSetelan } from './konteks.js';
import { KUNCI_SIMPANAN } from './simpanan.js';
import { periksaTesHabis } from './alur.js';
import { h, pesan } from './util.js';
import { buatJejak, masukkanLayar, pudarkan } from './gerak.js';
import { gambarKerangka, menuUtama, tandaiMenu } from './tampilan/kerangka.js';
import { layarMemuat } from './tampilan/memuat.js';
import { tampilBeranda, petunjukPasang } from './tampilan/beranda.js';
import { tampilPersiapan } from './tampilan/persiapan.js';
import { tampilUjian } from './tampilan/ujian.js';
import { tampilHasil } from './tampilan/hasil.js';
import { tampilPembahasan } from './tampilan/pembahasan.js';
import { tampilLatihan } from './tampilan/latihan.js';
import { tampilRiwayat } from './tampilan/riwayat.js';
import { tampilMateri } from './tampilan/materi.js';
import { tampilPengaturan } from './tampilan/pengaturan.js';
import { tampilInfo } from './tampilan/info.js';
import { tampilTentang } from './tampilan/tentang.js';
import { tampilMetodologi } from './tampilan/metodologi.js';
import { tampilPerubahan } from './tampilan/perubahan.js';
import { tampilPrivasi } from './tampilan/privasi.js';
import { tampilKetentuan } from './tampilan/ketentuan.js';
import { tampilKontak } from './tampilan/kontak.js';
import { tampilDukung } from './tampilan/dukung.js';

/** @type {Record<string, (...arg: string[]) => Tampilan | Promise<Tampilan>>} */
const RUTE = {
  '': tampilBeranda,
  mulai: tampilPersiapan,
  ujian: tampilUjian,
  hasil: tampilHasil,
  pembahasan: tampilPembahasan,
  latihan: tampilLatihan,
  riwayat: tampilRiwayat,
  materi: tampilMateri,
  pengaturan: tampilPengaturan,
  info: tampilInfo,
  tentang: tampilTentang,
  metodologi: tampilMetodologi,
  perubahan: () => tampilPerubahan(),
  privasi: tampilPrivasi,
  ketentuan: tampilKetentuan,
  kontak: tampilKontak,
  dukung: tampilDukung,
};
/** Alamat versi lama yang mungkin masih tersimpan sebagai penanda. */
const PINDAH = { catatan: 'riwayat' };
const kepala = document.getElementById('kepala');
const isi = document.getElementById('isi');
const kaki = document.getElementById('kaki');
/** @type {Tampilan} */
let kini = null; // tampilan yang sedang terlihat; null selama berpindah
let giliran = 0;
const arahKe = buatJejak();
/** Di bawah ini perpindahan terasa langsung; kerangka tunggu hanya akan berkedip. */
const BATAS_TUNGGU = 180;

const galat = () => ({
  judul: 'Terjadi masalah',
  el: h('div', { class: 'halaman' }, h('h1', {}, 'Halaman ini gagal dimuat'),
    h('p', { class: 'pengantar' }, 'Data Anda aman. Periksa sambungan internet, lalu coba lagi.'),
    h('div', { class: 'tumpuk' },
      h('button', { type: 'button', class: 'tombol tombol-utama tombol-besar', onclick: () => location.reload() }, 'Coba lagi'),
      h('a', { class: 'tombol tombol-besar', href: '#/' }, 'Ke beranda'))),
});

/** @returns {Promise<Tampilan>} */
async function susunLayar(bagian, arg) {
  try {
    return await RUTE[bagian](...arg);
  } catch (e) {
    console.error(e);
    return galat();
  }
}

/** @param {Tampilan} t @param {string} bagian @param {import('./gerak.js').Arah|null} arah null: ganti di tempat tanpa gerak */
function pasang(t, bagian, arah) {
  gambarKerangka(kepala, kaki, bagian, Boolean(t.polos));
  isi.replaceChildren(t.el);
  if (arah) masukkanLayar(isi, t.el, arah, Boolean(t.polos));
}

/** @param {boolean} [diTempat] pembukaan pertama atau penyegaran: tanpa gerak dan tanpa memindahkan fokus */
async function tampilkan(diTempat = false) {
  const nomor = ++giliran;
  const [bagian = '', ...arg] = location.hash.slice(2).split('/').map((x) => { try { return decodeURIComponent(x); } catch { return ''; } });
  if (!Object.hasOwn(RUTE, bagian)) {
    gantiRute(Object.hasOwn(PINDAH, bagian) ? PINDAH[bagian] : '');
    return;
  }
  const arah = arahKe(location.hash || '#/', menuUtama(bagian) && !arg.length);
  try { kini?.tutup?.(); } catch { /* tampilan lama tidak boleh menahan yang baru */ }
  kini = null;

  const lama = /** @type {HTMLElement} */ (isi.firstElementChild);
  let keluar;
  if (!diTempat) {
    tandaiMenu(kepala, bagian); // ketukan di menu langsung terlihat, juga bila isinya masih diambil
    if (lama) lama.inert = true; // layar yang sudah ditutup tidak boleh menerima ketukan lagi
    keluar = pudarkan(lama);
  }
  let menunggu = false;
  const jam = setTimeout(() => {
    if (nomor !== giliran) return;
    menunggu = true;
    isi.setAttribute('aria-busy', 'true');
    pasang(layarMemuat(bagian), bagian, 'isi');
    scrollTo(0, 0);
  }, BATAS_TUNGGU);
  const [baru] = await Promise.all([susunLayar(bagian, arg), keluar]);
  clearTimeout(jam);
  if (nomor !== giliran) { // pengguna sudah pindah lagi selama menunggu
    baru.tutup?.();
    return;
  }
  kini = baru;
  isi.removeAttribute('aria-busy');
  pasang(baru, bagian, menunggu ? 'isi' : diTempat ? null : arah);
  document.title = `${baru.judul || 'Latihan tes CPNS'} | Lolosin`;
  if (!baru.sesudah?.()) {
    scrollTo(0, 0);
    if (!diTempat) isi.focus({ preventScroll: true });
  }
  tawarkanVersi();
}

addEventListener('hashchange', () => tampilkan());
document.querySelector('.lompat').addEventListener('click', (e) => {
  e.preventDefault(); // tanda pagar dipakai untuk rute
  isi.focus();
});
addEventListener('storage', (e) => {
  // Sesi ujian ditulis di setiap jawaban; yang penting bagi layar lain hanya mulai dan selesainya.
  const ujianBerganti = e.key === KUNCI_SIMPANAN.ujian && (e.oldValue === null || e.newValue === null);
  if (e.key !== KUNCI_SIMPANAN.data && e.key !== null && !ujianBerganti) return;
  simpanan.muatUlang();
  terapkanSetelan();
  if (!giliran) return; // aplikasi belum selesai dibuka
  // Selama berpindah (`kini` kosong) layar barunya mungkin sudah disusun dari data lama.
  if (!kini || (!kini.polos && !kini.tahan?.())) tampilkan(true);
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', terapkanSetelan);
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  petunjukPasang.acara = e;
  petunjukPasang.saatSiap?.();
});
addEventListener('appinstalled', () => { petunjukPasang.acara = null; });

// ---- pekerja layanan: pakai luring, versi baru hanya dipasang atas persetujuan ----
/** @type {ServiceWorker} */
let versiBaru = null;
let ditawarkan = false;
function tawarkanVersi() {
  if (!versiBaru || ditawarkan || kini?.polos) return;
  ditawarkan = true;
  pesan('Ada versi baru Lolosin.', { label: 'Perbarui', jalan: () => {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    versiBaru.postMessage('pakai-versi-baru');
    pesan('Memperbarui Lolosin…', { menunggu: true });
  } });
}
async function daftarkanPekerja() {
  if (!('serviceWorker' in navigator)) return;
  // Di `npm run dev` cache luring akan menutupi perubahan kode. Tes luring memakai 127.0.0.1.
  if (location.hostname === 'localhost') return;
  const reg = await navigator.serviceWorker.register('/sw.js');
  const siap = (p) => {
    if (!p || !navigator.serviceWorker.controller) return; // pemasangan pertama tidak perlu ditawarkan
    versiBaru = p;
    ditawarkan = false;
    tawarkanVersi();
  };
  siap(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const p = reg.installing;
    p.addEventListener('statechange', () => { if (p.state === 'installed') siap(p); });
  });
}

terapkanSetelan();
try {
  const habis = await periksaTesHabis();
  if (habis) {
    pesan('Waktu ujian habis saat halaman tertutup. Jawaban yang tersimpan sudah dinilai.');
    gantiRute(`hasil/${habis.id}`);
  }
} catch (e) {
  console.error(e); // bank soal gagal dimuat; sesi tetap tersimpan dan dicoba lagi saat dibuka
}
await tampilkan(true);
daftarkanPekerja().catch(() => { /* tanpa pekerja layanan, aplikasi tetap jalan selama daring */ });
