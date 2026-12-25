// Keadaan bersama seluruh tampilan.
import { bukaSimpanan, gudangPeramban } from './simpanan.js';
import { pesan, idBaru } from './util.js';

const masalah = {
  penuh: 'Penyimpanan di perangkat ini penuh. Buka Pengaturan lalu simpan cadangan data Anda.',
  rusak: 'Sebagian data lama rusak dan tidak bisa dibaca. Lolosin memulai dengan data baru.',
  'tidak-ada': 'Perangkat ini tidak mengizinkan penyimpanan. Lolosin tetap jalan, tetapi nilai Anda hilang saat halaman ditutup.',
};
export const simpanan = bukaSimpanan(gudangPeramban(), (m) => queueMicrotask(() => pesan(masalah[m])));
export const TAB = idBaru();

export const pergi = (rute) => {
  if (location.hash === `#/${rute}`) dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = `#/${rute}`;
};
/** Mengganti alamat tanpa menambah riwayat peramban. */
export const gantiRute = (rute) => location.replace(`#/${rute}`);

export function terapkanSetelan() {
  const { tema, huruf } = simpanan.data.setelan;
  const gelap = tema === 'gelap' || (tema === 'sistem' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.tema = gelap ? 'gelap' : 'terang';
  document.documentElement.dataset.huruf = String(huruf);
}
