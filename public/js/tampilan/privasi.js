// Isinya harus sama dengan kenyataan di simpanan.js, ai.js, lapor.js, dan worker/index.js.
import { URAIAN_AI } from '../ai.js';
import { PEMILIK } from '../pemilik.js';
import { h } from '../util.js';
import { bagian, butir } from './bagian.js';

export function tampilPrivasi() {
  return {
    judul: 'Privasi',
    el: h('div', { class: 'halaman' },
      h('h1', {}, 'Privasi'),
      h('p', { class: 'pengantar' }, 'Singkatnya: data belajar Anda ada di perangkat Anda, bukan di server kami.'),
      bagian('Yang disimpan di perangkat Anda',
        'Nilai, jawaban, catatan, daftar soal yang perlu diulang, nama panggilan bila Anda mengisinya, jenis formasi, tanggal tes, dan pilihan tampilan. Semuanya ada di penyimpanan peramban dan tidak dikirim ke mana pun.'),
      bagian('Yang dikirim, dan hanya bila Anda menekan tombolnya',
        butir(
          [h('b', {}, 'Minta saran AI. '), URAIAN_AI],
          [h('b', {}, 'Laporkan soal ini. '), 'Yang dikirim hanya nomor soal dan alasan yang Anda pilih. Server menyimpan jumlah laporan per soal dan tanggal terakhirnya, tanpa menyimpan siapa yang melapor.'],
          [h('b', {}, 'Bagikan kartu nilai dan kirim cadangan. '), 'Berkasnya dibuat di perangkat Anda dan hanya sampai ke aplikasi yang Anda pilih. Berkas cadangan berisi semua data Anda, jadi kirimlah ke diri sendiri.'],
          ...(PEMILIK.email ? [[h('b', {}, 'Menulis email ke kami. '), 'Alamat email dan isi surat Anda sampai ke pembuat Lolosin, seperti surat biasa. Tidak ada yang terkirim sebelum Anda menekan kirim di aplikasi email.']] : []))),
      bagian('Yang tidak ada',
        'Tidak ada akun, iklan, atau pelacak. Lolosin tidak memasang kuki.'),
      bagian('Server dan alamat internet Anda',
        'Lolosin disajikan lewat Cloudflare. Seperti di semua situs, Cloudflare menerima alamat internet (IP) perangkat Anda supaya halaman bisa dikirim. Alamat itu juga dipakai sebentar untuk membatasi jumlah permintaan per menit. Peramban tertentu juga mengabari Cloudflare bila sambungan ke situs ini gagal. Kami tidak mencatat semua itu.'),
      bagian('Menghapus data',
        h('p', {}, 'Buka ', h('a', { href: '#/pengaturan' }, 'Pengaturan'), ', lalu tekan "Hapus semua data saya". Data di perangkat ini langsung hilang dan tidak bisa kami kembalikan, karena kami tidak punya salinannya.')),
      h('p', { class: 'kecil redup' }, 'Berlaku sejak 2 Januari 2027. Bila berubah, perubahannya ditulis di halaman ', h('a', { href: '#/perubahan' }, 'Perubahan'), '.')),
  };
}
