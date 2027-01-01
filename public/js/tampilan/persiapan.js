// Satu layar sebelum ujian: apa yang akan dikerjakan, aturan mainnya, lalu tombol mulai.
import { simpanan, pergi, gantiRute } from '../konteks.js';
import { infoTes, mulaiTes, selesaikanTes, judulTes } from '../alur.js';
import { menitUjian } from '../skd.js';
import { h, pesan, tanya } from '../util.js';
import { isianFormasi, kembaliKe, namaFormasi } from './bagian.js';
import { sibukkan } from './memuat.js';

export function tampilPersiapan(kunci) {
  const t = infoTes(kunci);
  if (!t) { // alamat lama atau salah ketik: pilihan paket ada di beranda
    gantiRute('');
    return { el: h('p', { class: 'memuat' }, 'Membuka beranda…') };
  }
  const lama = simpanan.bacaUjian();
  if (lama) return adaTesBerjalan(lama, kunci);

  const { profil } = simpanan.data;
  const menit = h('b');
  const formasi = h('span');
  const perbarui = () => {
    menit.textContent = `${Math.round(menitUjian(profil.formasi, profil.netra) * t.skala)} menit`;
    formasi.textContent = `Jenis formasi: ${namaFormasi(profil.formasi, profil.netra)}`;
  };
  perbarui();

  const tombol = h('button', { type: 'button', class: 'tombol tombol-utama tombol-besar', onclick: async () => {
    const pulihkan = sibukkan(tombol, 'Menyiapkan soal…');
    try {
      if (await mulaiTes(kunci)) {
        pergi('ujian');
      } else {
        pesan('Ada ujian yang masih berjalan. Jawabannya tidak diubah.');
        pergi(`mulai/${kunci}`);
      }
    } catch {
      pulihkan();
      pesan('Soal belum bisa dimuat. Periksa sambungan internet, lalu tekan "Mulai Ujian" lagi.');
    }
  } }, 'Mulai Ujian');

  return {
    judul: `Persiapan ${t.judul}`,
    el: h('div', { class: 'halaman' },
      kembaliKe('', 'Beranda'),
      h('h1', {}, t.judul),
      h('p', { class: 'pengantar' }, h('b', {}, `${t.jumlah} soal`), ' dalam ', menit, '. Siapkan kertas dan pensil untuk menghitung.'),
      h('section', { class: 'kertas' },
        h('h2', {}, 'Cara mengerjakan'),
        h('ol', { class: 'langkah' },
          h('li', {}, 'Ketuk bulatan A, B, C, D, atau E.'),
          h('li', {}, 'Tekan ', h('b', {}, 'Simpan dan Lanjutkan'), '. Jawaban baru tercatat setelah tombol ini ditekan.'),
          h('li', {}, 'Soal sulit? Tekan ', h('b', {}, 'Lewatkan Soal Ini'), ' dan kembali nanti lewat ', h('b', {}, 'Daftar soal'), '. Nomor merah berarti belum dijawab.'),
          h('li', {}, 'Isi semua soal. Jawaban salah tidak mengurangi nilai.')),
        h('p', { class: 'redup' }, 'Waktu terus berjalan walau halaman ditutup. Saat waktu habis, ujian dinilai otomatis.')),
      h('details', { class: 'lipat' }, h('summary', {}, formasi), isianFormasi(profil, () => { simpanan.simpan(); perbarui(); })),
      tombol),
  };
}

function adaTesBerjalan(lama, kunci) {
  return {
    judul: 'Ujian masih berjalan',
    el: h('div', { class: 'halaman' }, h('h1', {}, `${judulTes(lama)} belum selesai`),
      h('p', { class: 'pengantar' }, 'Lanjutkan dulu, atau akhiri sekarang supaya jawaban yang sudah disimpan dinilai.'),
      h('a', { class: 'tombol tombol-utama tombol-besar', href: '#/ujian' }, 'Lanjutkan ujian'),
      h('button', { type: 'button', class: 'tombol tombol-besar', onclick: async (e) => {
        const tombol = e.currentTarget;
        const ya = await tanya({ judul: 'Akhiri ujian ini?', isi: h('p', {}, 'Soal yang belum dijawab bernilai 0. Hasilnya masuk ke halaman Nilai.'), ya: 'Akhiri dan lihat nilai', tidak: 'Batal', tetap: true });
        if (!ya) return;
        // Baca ulang: tab lain bisa sudah menambah jawaban, menutup ujian ini, atau memulai yang baru.
        const kini = simpanan.bacaUjian();
        if (kini?.id !== lama.id) {
          pesan('Ujian itu sudah ditutup atau diganti di tab lain.');
          pergi(`mulai/${kunci}`);
          return;
        }
        const pulihkan = sibukkan(tombol, 'Menghitung nilai…');
        try {
          pergi(`hasil/${(await selesaikanTes(kini)).id}`);
        } catch {
          pulihkan();
          pesan('Nilai belum bisa dihitung. Periksa sambungan internet, lalu coba lagi. Jawaban Anda aman.');
        }
      } }, 'Akhiri dan lihat nilai')),
  };
}
