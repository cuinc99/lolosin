// Menjaga nilai pengguna: mengirim cadangan, mengingatkan sesudah ujian, dan petunjuk pasang di iPhone.
import { simpanan } from '../konteks.js';
import { belumDicadangkan, keBerkas } from '../simpanan.js';
import { h, hariIni, unduh } from '../util.js';
import { ikon } from '../ikon.js';

/** Sesudah cadangan pertama, pengingatnya baru muncul lagi setelah sebanyak ini nilai baru. */
const JEDA_INGATKAN = 3;

// Peramban hanya mau membagikan jenis berkas tertentu; .txt diterima, .json tidak.
const berkasTeks = (isi) => new File([isi], `lolosin-${hariIni()}.txt`, { type: 'text/plain' });
/** Benar bila perangkat bisa mengirim berkas ke aplikasi lain, misalnya WhatsApp. */
export const bisaKirim = () => {
  try { return Boolean(navigator.canShare?.({ files: [berkasTeks('x')] })); } catch { return false; }
};
const isiCadangan = (kini) => keBerkas({ ...simpanan.data, cadangan: kini });
const catat = (kini) => {
  simpanan.data.cadangan = kini;
  simpanan.simpan();
};

/** @returns {string} kalimat untuk pengguna */
export function unduhCadangan() {
  const kini = Date.now();
  unduh(`lolosin-${hariIni()}.json`, isiCadangan(kini));
  catat(kini);
  return 'Berkas cadangan tersimpan di folder unduhan. Kirim ke diri sendiri lewat WhatsApp atau email supaya aman.';
}

/** Membuka daftar aplikasi di perangkat. Bila tidak bisa, berkasnya diunduh. @returns {Promise<string>} kalimat untuk pengguna */
export async function kirimCadangan() {
  if (!bisaKirim()) return unduhCadangan();
  const kini = Date.now();
  try {
    await navigator.share({ files: [berkasTeks(isiCadangan(kini))] });
  } catch (e) {
    return e.name === 'AbortError' ? 'Cadangan belum jadi dikirim.' : unduhCadangan();
  }
  catat(kini);
  return 'Cadangan sudah dikirim. Simpan pesannya, jangan dihapus.';
}

export const tombolKirim = (status) => h('button', { type: 'button', class: 'tombol', onclick: async () => { status.textContent = await kirimCadangan(); } },
  bisaKirim() ? 'Kirim cadangan ke WhatsApp' : 'Simpan cadangan ke berkas');
export const CARA_KIRIM = 'Pilih WhatsApp, lalu kirim ke nomor Anda sendiri. Boleh juga lewat email.';

/** Ajakan di halaman nilai. Null bila nilainya sudah aman atau pengingatnya belum waktunya. */
export function ajakanCadangan() {
  const { data, tetap } = simpanan;
  const baru = belumDicadangkan(data);
  if (!tetap || baru < (data.cadangan ? JEDA_INGATKAN : 1)) return null;
  const status = h('p', { role: 'status', class: 'status-data' });
  return h('section', { class: 'kertas' }, h('h2', {}, 'Jaga nilai Anda'),
    h('p', {}, `${data.cadangan ? `${baru} nilai terbaru` : 'Nilai Anda'} hanya ada di perangkat ini. Kirim cadangannya supaya tidak hilang bila HP rusak atau diganti.`),
    tombolKirim(status),
    bisaKirim() && h('p', { class: 'kecil redup keterangan' }, CARA_KIRIM),
    status);
}

/** `true` dibuka dari layar utama iPhone, `false` di peramban iPhone, `undefined` bukan iPhone atau iPad. @returns {boolean|undefined} */
const layarUtamaIphone = () => /** @type {any} */ (navigator).standalone;

/**
 * Petunjuk memasang di iPhone dan iPad, yang tidak punya tombol pasang otomatis. Di Safari data situs bisa
 * terhapus setelah tujuh hari tidak dibuka, dan aplikasi di layar utama memakai penyimpanan sendiri yang mulai kosong.
 * @param {boolean} adaData
 */
export function petunjukIphone(adaData) {
  const letak = layarUtamaIphone();
  if (letak === undefined) return null;
  if (letak) {
    return adaData ? null : h('p', {}, 'Pernah memakai Lolosin di Safari? ', h('a', { href: '#/pengaturan' }, 'Ambil nilainya dari cadangan'));
  }
  const status = h('p', { role: 'status', class: 'status-data' });
  const langkah = (gambar, ...isi) => h('li', {}, h('span', { class: 'pasang-gambar' }, ikon(gambar)), h('div', {}, isi));
  return h('details', { class: 'lipat' }, h('summary', {}, 'Pasang di iPhone supaya nilai tidak hilang'),
    h('p', {}, 'iPhone bisa menghapus nilai Anda bila Lolosin lama tidak dibuka di Safari. Setelah dipasang di layar utama, nilainya lebih aman.'),
    h('ol', { class: 'pasang-langkah' },
      adaData && langkah('kirim', h('p', {}, 'Nilai yang sudah ada tidak ikut pindah sendiri. ', h('b', {}, 'Kirim cadangannya dulu.')), tombolKirim(status), status),
      langkah('bagikan', 'Buka halaman ini di Safari, lalu ketuk ', h('b', {}, 'Bagikan'), '. Bila tidak terlihat, ketuk dulu tombol titik tiga.'),
      langkah('tambah', 'Gulir ke bawah, lalu pilih ', h('b', {}, 'Tambah ke Layar Utama'), '.'),
      langkah('benar', 'Ketuk ', h('b', {}, 'Tambah'), '. Mulai sekarang, buka Lolosin dari layar utama.'),
      adaData && langkah('pengaturan', 'Di Lolosin yang baru, buka ', h('b', {}, 'Pengaturan'), ' dan tekan ', h('b', {}, 'Ambil dari berkas cadangan'), '.')));
}
