// Keadaan bersama seluruh tampilan.
import { bukaSimpanan, gudangPeramban } from './simpanan.js';
import { pesan, idBaru } from './util.js';

const masalah = {
  penuh: 'Penyimpanan peramban penuh. Ekspor data di Pengaturan, lalu hapus sebagian catatan.',
  rusak: 'Sebagian data tersimpan rusak dan tidak bisa dibaca. Lolosin memulai dengan data baru.',
  'tidak-ada': 'Peramban ini menolak penyimpanan. Lolosin tetap jalan, tetapi data hilang saat tab ditutup.',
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
