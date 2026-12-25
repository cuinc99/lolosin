// Tiga langkah sebelum ujian: data peserta, tata tertib, konfirmasi.
import { simpanan, pergi } from '../konteks.js';
import { JENIS_TES, mulaiTes, selesaikanTes, judulTes } from '../alur.js';
import { FORMASI, NILAI_MAKS, menitUjian } from '../skd.js';
import { targetSah } from '../simpanan.js';
import { URAIAN_AI } from '../ai.js';
import { h, pesan, tanya, tanggalSah, tulisTanggal } from '../util.js';
import { namaFormasi } from './bagian.js';

export const URAIAN_KETAT = '"Selesai Ujian" baru aktif setelah semua soal terjawab. Tanda ragu-ragu, kertas buram, lompat subtes, dan saringan nomor disembunyikan karena tidak ada di panduan CAT BKN.';
export const URAIAN_FOKUS = 'Selama ujian, Lolosin mengingatkan bila Anda berpindah tab atau aplikasi. Jumlahnya tampil di halaman nilai dan hanya tersimpan di peramban Anda.';

export function isianPeserta(profil, saatUbah = () => {}) {
  const netra = h('input', { type: 'checkbox', checked: profil.netra, onchange: () => { profil.netra = netra.checked; saatUbah(); } });
  const kotakNetra = h('div', { class: 'isian', hidden: profil.formasi !== 'disabilitas' },
    h('label', { class: 'centang' }, netra, h('span', {}, 'Saya penyandang disabilitas sensorik netra. ', h('span', { class: 'redup' }, 'Waktu ujian menjadi 130 menit sesuai KepmenPANRB 674/2026.'))));
  return [
    h('div', { class: 'isian' }, h('label', { for: 'nama' }, 'Nama panggilan (boleh dikosongkan)'),
      h('input', { type: 'text', id: 'nama', maxlength: '40', autocomplete: 'off', value: profil.nama, oninput: (e) => { profil.nama = e.target.value.trim(); saatUbah(); } })),
    h('div', { class: 'isian' }, h('label', { for: 'formasi' }, 'Jenis kebutuhan yang dilamar'),
      h('select', { id: 'formasi', onchange: (e) => { profil.formasi = e.target.value; kotakNetra.hidden = profil.formasi !== 'disabilitas'; saatUbah(); } },
        Object.entries(FORMASI).map(([k, f]) => h('option', { value: k, selected: profil.formasi === k }, f.nama)))),
    kotakNetra,
    h('div', { class: 'isian' }, h('label', { for: 'tanggal' }, 'Tanggal SKD Anda'),
      h('input', { type: 'date', id: 'tanggal', value: profil.tanggalSkd, onchange: (e) => { if (tanggalSah(e.target.value)) { profil.tanggalSkd = e.target.value; saatUbah(); } } }),
      h('p', { class: 'kecil redup' }, 'SKD berlangsung 2–21 Februari 2027. Isi tanggal sesi Anda setelah diumumkan instansi.')),
    h('div', { class: 'isian' }, h('label', { for: 'target' }, 'Target nilai total (boleh dikosongkan)'),
      h('input', { type: 'number', id: 'target', min: '1', max: String(NILAI_MAKS), step: '1', inputmode: 'numeric', value: String(profil.target ?? ''), onchange: ubahTarget }),
      h('p', { class: 'kecil redup' }, `Paling tinggi ${NILAI_MAKS}. Patokan yang baik adalah nilai terendah yang lanjut ke SKB pada jabatan incaran Anda, dari pengumuman instansi tahun sebelumnya.`)),
  ];
  function ubahTarget(e) {
    const isi = e.target.value.trim();
    // Peramban mengosongkan `value` bila isinya bukan angka, jadi periksa juga validitasnya.
    if (e.target.validity.badInput || (isi && !targetSah(Number(isi)))) {
      e.target.value = profil.target ?? '';
      pesan(`Target harus angka bulat dari 1 sampai ${NILAI_MAKS}.`);
      return;
    }
    profil.target = isi ? Number(isi) : null;
    saatUbah();
  }
}

export function tampilPersiapan(kunci) {
  if (!Object.hasOwn(JENIS_TES, kunci || '')) return pilihTes();
  const t = JENIS_TES[kunci];
  const lama = simpanan.bacaUjian();
  if (lama) return adaTesBerjalan(lama, kunci);

  const { profil, setelan } = simpanan.data;
  const wadah = h('div');
  const el = h('div', { class: 'halaman sempit' }, h('h1', {}, `Simulasi ${t.judul}`), wadah);
  const nama = ['Data peserta', 'Tata tertib', 'Konfirmasi'];
  const tampilkan = (i) => {
    wadah.replaceChildren(
      h('ol', { class: 'langkah' }, nama.map((n, k) => h('li', { 'aria-current': k === i ? 'step' : null }, `${k + 1}. ${n}`))),
      [data, tertib, konfirmasi][i]());
    if (!el.isConnected) return;
    scrollTo(0, 0);
    wadah.querySelector('h2, legend').focus({ preventScroll: true });
  };

  const data = () => h('div', {},
    h('h2', { tabindex: '-1' }, 'Data peserta'),
    h('p', { class: 'redup' }, 'Data ini disimpan di peramban Anda dan dipakai untuk menentukan ambang batas. Tidak ada yang dikirim ke server, kecuali Anda mencentang analisis AI di bawah.'),
    isianPeserta(profil, () => simpanan.simpan()),
    h('div', { class: 'isian' }, h('label', { class: 'centang' },
      h('input', { type: 'checkbox', checked: setelan.ketat, onchange: (e) => { setelan.ketat = e.target.checked; simpanan.simpan(); } }),
      h('span', {}, 'Mode ketat CAT. ', h('span', { class: 'redup' }, URAIAN_KETAT)))),
    h('div', { class: 'isian' }, h('label', { class: 'centang' },
      h('input', { type: 'checkbox', checked: setelan.fokus, onchange: (e) => { setelan.fokus = e.target.checked; simpanan.simpan(); } }),
      h('span', {}, 'Catat saat meninggalkan layar ujian. ', h('span', { class: 'redup' }, URAIAN_FOKUS)))),
    h('div', { class: 'isian' }, h('label', { class: 'centang' },
      h('input', { type: 'checkbox', checked: setelan.ai, onchange: (e) => { setelan.ai = e.target.checked; simpanan.simpan(); } }),
      h('span', {}, 'Minta analisis AI setelah tes. ', h('span', { class: 'redup' }, URAIAN_AI)))),
    h('div', { class: 'baris-tombol' }, h('button', { type: 'button', class: 'tombol tombol-utama', onclick: () => tampilkan(1) }, 'Lanjut ke tata tertib')));

  const tertib = () => h('div', {},
    h('h2', { tabindex: '-1' }, 'Tata tertib'),
    h('h3', {}, 'Di simulasi ini'),
    h('ul', {},
      h('li', {}, 'Waktu mulai dihitung saat Anda menekan "Mulai Ujian" dan tetap berjalan walau halaman ditutup.'),
      h('li', {}, 'Jawaban baru tersimpan setelah Anda menekan "Simpan dan Lanjutkan".'),
      h('li', {}, 'Klik nomor soal untuk kembali dan mengganti jawaban kapan saja sebelum selesai.'),
      h('li', {}, 'Jawaban salah tidak mengurangi nilai. Saat waktu habis, ujian ditutup dan dinilai otomatis.'),
      h('li', {}, 'Pintasan: ', h('kbd', {}, 'A'), '–', h('kbd', {}, 'E'), ' memilih, ', h('kbd', {}, 'Enter'), ' simpan, ', h('kbd', {}, 'L'), ' lewati, ', h('kbd', {}, 'R'), ' ragu, ', h('kbd', {}, '←'), ' ', h('kbd', {}, '→'), ' pindah soal.')),
    h('h3', {}, 'Di tes sebenarnya'),
    h('p', { class: 'redup' }, 'Ringkasan Peraturan BKN 5/2024. Instansi bisa menambah ketentuan.'),
    h('ul', {},
      h('li', {}, 'Hadir paling lambat 60 menit sebelum sesi. Pemberian PIN registrasi ditutup 5 menit sebelum jadwal; yang terlambat dinyatakan gugur.'),
      h('li', {}, 'Bawa identitas kependudukan yang sah dan kartu peserta ujian.'),
      h('li', {}, 'Pakaian rapi, sopan, dan bersepatu. Kaos, celana jin, dan sandal tidak diperkenankan.'),
      h('li', {}, 'Buku, catatan, kalkulator, gawai, kamera, jam tangan, dan alat tulis selain pensil kayu tidak boleh dibawa masuk.'),
      h('li', {}, 'Berbicara, bertukar barang, keluar tanpa izin, makan, minum, dan merokok dilarang. Kecurangan dan menyebarkan soal dikenai diskualifikasi.')),
    h('div', { class: 'baris-tombol' },
      h('button', { type: 'button', class: 'tombol tombol-utama', onclick: () => tampilkan(2) }, 'Saya sudah membaca, lanjutkan'),
      h('button', { type: 'button', class: 'tombol', onclick: () => tampilkan(0) }, 'Kembali')));

  const konfirmasi = () => {
    const menit = Math.round(menitUjian(profil.formasi, profil.netra) * t.skala);
    const baris = (isi) => h('dl', {}, isi.flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]));
    const tombol = h('button', { type: 'button', class: 'tombol tombol-utama', onclick: async () => {
      tombol.disabled = true;
      tombol.textContent = 'Menyiapkan soal…';
      try {
        if (await mulaiTes(kunci)) {
          pergi('ujian');
        } else {
          pesan('Ada ujian yang masih berjalan, mungkin dimulai di tab lain. Jawabannya tidak diubah.');
          pergi(`mulai/${kunci}`);
        }
      } catch {
        tombol.disabled = false;
        tombol.textContent = 'Mulai Ujian';
        pesan('Soal belum bisa dimuat. Periksa koneksi, lalu tekan "Mulai Ujian" lagi.');
      }
    } }, 'Mulai Ujian');
    return h('div', {},
      h('fieldset', { class: 'biodata' }, h('legend', { tabindex: '-1' }, 'Informasi Ujian'),
        baris([['Nama Tes', `Simulasi SKD, ${t.judul}`], ['Jumlah Soal', t.skala === 1 ? '110 (TWK 30, TIU 35, TKP 45)' : '22 (TWK 6, TIU 7, TKP 9)'], ['Batas Waktu', `${menit} menit`]])),
      h('fieldset', { class: 'biodata' }, h('legend', {}, 'Informasi Peserta'),
        baris([['Nama', profil.nama || 'Peserta'], ['Jenis Kebutuhan', namaFormasi(profil.formasi, profil.netra)], ['Tanggal SKD', tulisTanggal(profil.tanggalSkd)], ['Mode', setelan.ketat ? 'Ketat seperti CAT' : 'Biasa'], ['Analisis AI', setelan.ai ? 'Ya, angka hasil dikirim setelah tes' : 'Tidak']])),
      h('p', {}, 'Periksa data di atas. Waktu langsung berjalan setelah Anda menekan "Mulai Ujian".'),
      h('div', { class: 'baris-tombol' }, tombol, h('button', { type: 'button', class: 'tombol', onclick: () => tampilkan(0) }, 'Batal')));
  };
  tampilkan(0);
  return { el, judul: `Persiapan ${t.judul}` };
}

function pilihTes() {
  return {
    judul: 'Pilih tes',
    el: h('div', { class: 'halaman sempit' }, h('h1', {}, 'Pilih tes'),
      h('ul', { class: 'daftar-tes' }, Object.entries(JENIS_TES).map(([k, t]) => {
        const n = simpanan.data.riwayat.filter((r) => r.jenis === t.jenis && r.paket === t.paket).length;
        return h('li', {}, h('h3', {}, t.judul), h('span', { class: 'nilai-terbaik redup' }, n ? `Sudah ${n} kali` : 'Belum dikerjakan'), h('a', { class: 'tombol', href: `#/mulai/${k}`, 'aria-label': `Kerjakan ${t.judul}` }, 'Kerjakan'));
      }))),
  };
}

function adaTesBerjalan(lama, kunci) {
  return {
    judul: 'Ujian masih berjalan',
    el: h('div', { class: 'halaman sempit' }, h('h1', {}, 'Ujian masih berjalan'),
      h('p', {}, `${judulTes(lama)} belum selesai. Lanjutkan dulu, atau akhiri sekarang supaya jawaban yang tersimpan dinilai.`),
      h('div', { class: 'baris-tombol' },
        h('a', { class: 'tombol tombol-utama', href: '#/ujian' }, 'Lanjutkan ujian'),
        h('button', { type: 'button', class: 'tombol', onclick: async () => {
          const ya = await tanya({ judul: 'Akhiri ujian ini?', isi: h('p', {}, 'Soal yang belum dijawab bernilai 0. Hasilnya masuk ke Riwayat.'), ya: 'Akhiri dan nilai', tidak: 'Batal' });
          if (!ya) return;
          // Baca ulang: tab lain bisa sudah menambah jawaban, menutup ujian ini, atau memulai yang baru.
          const kini = simpanan.bacaUjian();
          if (kini?.id !== lama.id) {
            pesan('Ujian itu sudah ditutup atau diganti di tab lain. Tidak ada yang dinilai dari tab ini.');
            pergi(`mulai/${kunci}`);
            return;
          }
          const r = await selesaikanTes(kini);
          pergi(`hasil/${r.id}`);
        } }, 'Akhiri dan nilai'))),
  };
}
