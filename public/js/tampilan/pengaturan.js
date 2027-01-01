import { simpanan, terapkanSetelan, pergi } from '../konteks.js';
import { dariBerkas, pakaiCadangan } from '../simpanan.js';
import { h, pesan, tanggalSah, tanya, tulisWaktu } from '../util.js';
import { isianFormasi } from './bagian.js';
import { CARA_KIRIM, bisaKirim, tombolKirim, unduhCadangan } from './cadangan.js';

const TEMA = [['sistem', 'Ikut perangkat'], ['terang', 'Terang'], ['gelap', 'Gelap']];
const HURUF = [[0, 'Biasa'], [1, 'Besar'], [2, 'Lebih besar'], [3, 'Paling besar']];

export function tampilPengaturan() {
  const { profil, setelan } = simpanan.data;
  const simpan = () => {
    // Tab lain bisa mengganti `simpanan.data` selagi layar ini terbuka.
    Object.assign(simpanan.data.profil, profil);
    Object.assign(simpanan.data.setelan, setelan);
    simpanan.simpan();
    terapkanSetelan();
  };
  const pilihan = (judul, nama, daftar, kini, saat) => h('fieldset', { class: 'isian' }, h('legend', {}, judul),
    h('div', { class: 'ruas-radio' }, daftar.map(([k, l]) => h('label', {}, h('input', { type: 'radio', name: nama, value: String(k), checked: k === kini, onchange: () => { saat(k); simpan(); } }), h('span', {}, l)))));

  const status = h('p', { role: 'status', class: 'status-data' });
  const berkas = h('input', { type: 'file', id: 'berkas', class: 'tersembunyi', accept: '.json,.txt,application/json,text/plain', onchange: pulihkan });

  async function pulihkan() {
    const f = berkas.files[0];
    berkas.value = '';
    if (!f) return;
    status.textContent = 'Membaca berkas…';
    let hasil;
    try {
      hasil = dariBerkas(await f.text());
    } catch (e) {
      status.textContent = e.message;
      return;
    }
    status.textContent = '';
    const { data, dibuang } = hasil;
    const ya = await tanya({
      judul: 'Ambil data dari cadangan ini?',
      isi: [h('p', {}, `Isinya ${data.riwayat.length} nilai tes dan ${data.catatan.length} catatan. Data itu ditambahkan ke yang sudah ada di sini; tidak ada yang dihapus.`),
        dibuang > 0 && h('p', {}, `${dibuang} bagian yang rusak dilewati.`)],
      ya: 'Ambil data', tidak: 'Batal',
    });
    if (!ya) return;
    const kini = simpanan.data;
    if (!simpanan.ganti(pakaiCadangan(kini, data)) && simpanan.tetap) {
      simpanan.ganti(kini);
      status.textContent = 'Penyimpanan di perangkat ini tidak cukup, jadi tidak ada yang diubah.';
      return;
    }
    terapkanSetelan();
    pergi('pengaturan');
    pesan('Data dari cadangan sudah masuk.', { label: 'Urungkan', jalan: () => { simpanan.ganti(kini); terapkanSetelan(); pergi('pengaturan'); } });
  }

  async function hapusSemua() {
    const ya = await tanya({
      judul: 'Hapus semua data?', bahaya: true, ya: 'Hapus semua', tidak: 'Batal',
      isi: h('p', {}, 'Semua nilai, catatan, daftar ulangan, dan ujian yang sedang berjalan akan hilang dan tidak bisa dikembalikan.'),
    });
    if (!ya) return;
    simpanan.kosongkan();
    terapkanSetelan();
    pergi('');
    pesan('Semua data sudah dihapus.');
  }

  const el = h('div', { class: 'halaman' },
    h('h1', {}, 'Pengaturan'),
    h('section', { class: 'bagian' }, h('h2', {}, 'Tes Anda'),
      isianFormasi(profil, simpan),
      h('div', { class: 'isian' }, h('label', { for: 'tanggal' }, 'Tanggal tes SKD Anda'),
        h('input', { type: 'date', id: 'tanggal', value: profil.tanggalSkd, onchange: (e) => { if (tanggalSah(e.target.value)) { profil.tanggalSkd = e.target.value; simpan(); } } }),
        h('p', { class: 'kecil redup' }, 'SKD berlangsung 2 sampai 21 Februari 2027. Tanggal pastinya diumumkan instansi yang Anda lamar.'))),
    h('section', { class: 'bagian' }, h('h2', {}, 'Tampilan'),
      pilihan('Ukuran huruf', 'huruf', HURUF, Math.max(0, setelan.huruf), (k) => { setelan.huruf = k; }),
      pilihan('Warna layar', 'tema', TEMA, setelan.tema, (k) => { setelan.tema = k; })),
    h('section', { class: 'bagian' }, h('h2', {}, 'Simpan cadangan'),
      h('p', {}, simpanan.tetap
        ? 'Nilai Anda hanya tersimpan di perangkat ini. Buat cadangan sebelum mengganti HP atau membersihkan data browser.'
        : 'Perangkat ini tidak mengizinkan penyimpanan, jadi nilai hilang saat halaman ditutup. Buat cadangan bila perlu.'),
      simpanan.data.cadangan > 0 && h('p', { class: 'kecil redup' }, `Cadangan terakhir: ${tulisWaktu(simpanan.data.cadangan)}.`),
      h('div', { class: 'tumpuk' },
        bisaKirim() && [tombolKirim(status), h('p', { class: 'kecil redup keterangan' }, CARA_KIRIM)],
        h('button', { type: 'button', class: 'tombol', onclick: () => { status.textContent = unduhCadangan(); } }, 'Simpan cadangan ke berkas'),
        h('button', { type: 'button', class: 'tombol', onclick: () => berkas.click() }, 'Ambil dari berkas cadangan')),
      h('label', { for: 'berkas', class: 'tersembunyi' }, 'Berkas cadangan Lolosin'), berkas, status),
    h('section', { class: 'bagian' }, h('h2', {}, 'Hapus data'),
      h('p', {}, h('button', { type: 'button', class: 'tombol-teks tombol-teks-bahaya', onclick: hapusSemua }, 'Hapus semua data saya'))));
  return {
    judul: 'Pengaturan',
    // Jangan menggambar ulang saat pengguna sedang mengisi sesuatu di sini.
    tahan: () => el.contains(document.activeElement) && document.activeElement.matches('input, select'),
    el,
  };
}
