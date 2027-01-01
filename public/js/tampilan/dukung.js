// Dukungan sukarela. Selama PEMILIK.donasi kosong, tidak ada tombol donasi dan halamannya mengatakan begitu.
import { PEMILIK } from '../pemilik.js';
import { h, pesan } from '../util.js';
import { bagian, butir, salin, tautanLuar } from './bagian.js';

const AJAKAN = `Latihan tes SKD CPNS gratis, tanpa akun, lengkap dengan pembahasan: https://${PEMILIK.situs}`;

async function ceritakan() {
  if (!navigator.share) {
    await salin(AJAKAN, 'Tautan Lolosin sudah disalin. Tempelkan di grup atau status Anda.');
    return;
  }
  try {
    await navigator.share({ text: AJAKAN });
  } catch (e) {
    if (e.name !== 'AbortError') pesan('Tidak bisa membuka daftar aplikasi di perangkat ini.');
  }
}

/** Ajakan kecil di halaman nilai, sesudah semua hal yang lebih penting bagi pengguna. */
export const bagianDukung = () => h('section', { class: 'bagian' }, h('h2', {}, 'Lolosin membantu Anda?'),
  h('p', {}, PEMILIK.donasi
    ? 'Lolosin gratis dan tanpa iklan. Bila berkenan, Anda bisa ikut menjaganya tetap hidup, mulai dari Rp5 ribu.'
    : 'Lolosin gratis dan tanpa iklan. Cara paling mudah membantu adalah menceritakannya kepada teman yang juga akan tes.'),
  h('p', {}, h('a', { href: '#/dukung' }, 'Lihat cara mendukung Lolosin')));

export function tampilDukung() {
  return {
    judul: 'Dukung Lolosin',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Dukung Lolosin'),
      h('p', { class: 'pengantar' }, 'Semua soal dan pembahasan tetap gratis, baik Anda mendukung maupun tidak.'),
      bagian('Ceritakan kepada teman',
        'Mungkin ada teman Anda yang juga akan tes dan belum punya tempat berlatih.',
        h('button', { type: 'button', class: `tombol tombol-besar${PEMILIK.donasi ? '' : ' tombol-utama'}`, onclick: ceritakan }, 'Ceritakan Lolosin')),
      bagian('Laporkan soal yang keliru',
        'Tombol "Laporkan soal ini" ada di bawah setiap pembahasan. Soal yang dibetulkan menolong semua peserta sesudah Anda.'),
      bagian('Donasi sukarela',
        PEMILIK.donasi
          ? [h('p', {}, 'Biasanya Rp5 ribu, Rp10 ribu, atau Rp20 ribu, sekali saja. Dipakai untuk biaya server, alamat situs, dan pemeriksaan soal.'),
            h('p', {}, h('a', { class: 'tombol tombol-utama tombol-besar', href: PEMILIK.donasi, target: '_blank', rel: 'noopener noreferrer' }, 'Beri donasi')),
            h('p', { class: 'kecil redup' }, 'Tombol ini membuka situs penyedia pembayaran. Lolosin tidak menerima data kartu atau rekening Anda.')]
          : h('p', {}, h('b', {}, 'Donasi belum dibuka. '), 'Saat ini Lolosin tidak punya rekening atau tautan donasi. Bila ada yang memintanya atas nama Lolosin, itu bukan dari kami.')),
      bagian('Yang tidak berubah',
        butir('Donasi tidak membuka soal khusus dan tidak menaikkan nilai.', 'Tidak ada ajakan donasi selama ujian berlangsung.')),
      PEMILIK.donasi && h('p', { class: 'kecil redup' }, 'Alamat resmi: ', tautanLuar(PEMILIK.donasi, PEMILIK.donasi))),
  };
}
