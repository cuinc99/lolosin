// Siapa pembuatnya, mengapa gratis, dan pintu ke halaman kepercayaan lain.
import { PEMILIK } from '../pemilik.js';
import { JUMLAH_BANK } from '../bank.js';
import { h } from '../util.js';
import { bagian, barisPilihan, butir } from './bagian.js';

export function tampilTentang() {
  return {
    judul: 'Tentang Lolosin',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Tentang Lolosin'),
      h('p', { class: 'pengantar' }, 'Lolosin adalah tempat berlatih tes SKD CPNS: gratis, tanpa akun, dan tanpa iklan.'),
      bagian('Siapa yang membuat?',
        `Lolosin dibuat dan dirawat oleh ${PEMILIK.nama}, pengembang perorangan. Lolosin bukan aplikasi resmi BKN, bukan milik instansi pemerintah, dan bukan lembaga bimbingan belajar.`),
      bagian('Yang kami pegang',
        butir(
          `${JUMLAH_BANK.toLocaleString('id-ID')} soal dan semua pembahasannya tetap gratis.`,
          'Nilai dan jawaban Anda tetap di perangkat Anda.',
          'Soal yang keliru dicatat terbuka sesudah dibetulkan, tidak diam-diam.',
          'Tidak ada janji lulus. Kelulusan hanya ditentukan oleh tes resmi, dan tidak ada pihak yang bisa menjaminnya.')),
      h('nav', { class: 'pilihan', 'aria-label': 'Halaman lain tentang Lolosin' },
        barisPilihan({ rute: 'metodologi', judul: 'Cara soal dibuat dan diperiksa', uraian: 'Termasuk yang belum diperiksa' }),
        barisPilihan({ rute: 'perubahan', judul: 'Perubahan dan koreksi soal' }),
        barisPilihan({ rute: 'privasi', judul: 'Privasi', uraian: 'Apa yang disimpan dan apa yang dikirim' }),
        barisPilihan({ rute: 'ketentuan', judul: 'Ketentuan pemakaian' }),
        barisPilihan({ rute: 'kontak', judul: 'Kontak dan laporan soal' }),
        barisPilihan({ rute: 'dukung', judul: 'Dukung Lolosin' }))),
  };
}
