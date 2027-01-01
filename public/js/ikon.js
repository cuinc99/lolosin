// Ikon garis 24x24 buatan sendiri. Warnanya mengikuti teks di sekitarnya.
import { svg } from './util.js';

const GAMBAR = {
  beranda: '<path d="M4 11.5 12 4.5l8 7"/><path d="M6.5 10v9.5h11V10"/><path d="M10 19.5v-5h4v5"/>',
  latihan: '<path d="m5 19 .9-4L16.2 4.700a1.600 1.600 0 0 1 2.300 0l.8.8a1.600 1.600 0 0 1 0 2.300L9 18.100z"/><path d="m14 7 3 3"/>',
  nilai: '<path d="M5 19.500V12"/><path d="M12 19.500V5"/><path d="M19 19.500V9"/>',
  pengaturan: '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.8-3.900 3.800-5.800 7.500-5.800s6.700 1.900 7.500 5.800"/>',
  panah: '<path d="m9 5.500 6.500 6.500L9 18.500"/>',
  kembali: '<path d="M15 5.500 8.500 12l6.500 6.500"/>',
  benar: '<path d="m5 12.500 4.700 4.700L19 7.500"/>',
  salah: '<path d="m6.500 6.500 11 11"/><path d="m17.500 6.500-11 11"/>',
  ulang: '<path d="M5 12a7 7 0 1 0 2.300-5.200"/><path d="M4.700 4.500 7.300 7l-2.600 2.600"/>',
  bagikan: '<path d="M12 14.500V3.500"/><path d="M8.300 7 12 3.300 15.700 7"/><path d="M8.500 10H6v10.500h12V10h-2.500"/>',
  tambah: '<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M12 8.300v7.400"/><path d="M8.300 12h7.400"/>',
  kirim: '<path d="M20.500 3.500 10.300 13.700"/><path d="m20.500 3.500-6.300 17-3.900-6.800-6.800-3.900z"/>',
};

/** @param {keyof typeof GAMBAR} nama */
export const ikon = (nama) =>
  svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${GAMBAR[nama]}</svg>`, { class: 'ikon', 'aria-hidden': 'true' });
