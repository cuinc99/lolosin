import { simpanan, terapkanSetelan, pergi } from '../konteks.js';
import { keBerkas, dariBerkas, gabung } from '../simpanan.js';
import { h, hariIni, pesan, tanya, unduh } from '../util.js';
import { URAIAN_AI } from '../ai.js';
import { isianPeserta, URAIAN_KETAT, URAIAN_FOKUS } from './persiapan.js';

const TEMA = { sistem: 'Ikut perangkat', terang: 'Terang', gelap: 'Gelap' };
const HURUF = { '-1': 'Kecil', 0: 'Biasa', 1: 'Besar', 2: 'Lebih besar', 3: 'Paling besar' };

export function tampilPengaturan() {
  const { profil, setelan } = simpanan.data;
  const simpan = () => {
    simpanan.simpan();
    terapkanSetelan();
  };
  const pilihan = (judul, nama, daftar, kini, saat) => h('fieldset', { class: 'pilihan' }, h('legend', {}, judul),
    daftar.map(([k, l]) => h('label', {}, h('input', { type: 'radio', name: nama, value: String(k), checked: String(k) === String(kini), onchange: () => { saat(k); simpan(); } }), l)));
  const sakelar = (kunci, judul, uraian) => h('div', { class: 'isian' }, h('label', { class: 'centang' },
    h('input', { type: 'checkbox', checked: setelan[kunci], onchange: (e) => { setelan[kunci] = e.target.checked; simpan(); } }),
    h('span', {}, `${judul} `, h('span', { class: 'redup' }, uraian))));

  const status = h('p', { class: 'redup', role: 'status' });
  const berkas = h('input', { type: 'file', id: 'berkas', accept: '.json,application/json', onchange: impor });

  function ekspor() {
    unduh(`lolosin-${hariIni()}.json`, keBerkas(simpanan.data));
    status.textContent = 'Berkas dibuat. Simpan di tempat yang aman; isinya nama panggilan, nilai, jawaban, dan catatan Anda.';
  }

  async function impor() {
    const f = berkas.files[0];
    berkas.value = '';
    if (!f) return;
    status.textContent = '';
    let hasil;
    try {
      hasil = dariBerkas(await f.text());
    } catch (e) {
      status.textContent = e.message;
      return;
    }
    const { data, dibuang } = hasil;
    const kini = simpanan.data;
    const kosong = !kini.riwayat.length && !kini.catatan.length && !kini.latihan.length;
    const uraian = [
      h('p', {}, `Berkas ini berisi ${data.riwayat.length} tes, ${data.catatan.length} catatan, dan ${Object.keys(data.ulang).length} soal di bank kesalahan.`),
      dibuang > 0 && h('p', {}, `${dibuang} bagian yang rusak dilewati.`),
    ];
    let baru = data;
    if (kosong) {
      if (!await tanya({ judul: 'Pakai data dari berkas?', isi: uraian, ya: 'Pakai data ini', tidak: 'Batal' })) return;
    } else {
      const cara = { nilai: 'gabung' };
      const opsi = pilihan('Data di peramban ini', 'cara-impor', [['gabung', 'Gabungkan'], ['ganti', 'Ganti seluruhnya']], 'gabung', (k) => { cara.nilai = k; });
      const ya = await tanya({ judul: 'Impor data', isi: [...uraian, opsi, h('p', { class: 'kecil redup' }, 'Menggabungkan tidak menggandakan tes yang sama. Mengganti menghapus data yang sekarang ada di peramban ini.')], ya: 'Impor', tidak: 'Batal' });
      if (!ya) return;
      if (cara.nilai === 'gabung') baru = gabung(kini, data);
    }
    if (!simpanan.ganti(baru) && simpanan.tetap) {
      simpanan.ganti(kini);
      status.textContent = 'Data tidak muat di penyimpanan peramban, jadi impor dibatalkan. Data lama Anda tidak berubah.';
      return;
    }
    terapkanSetelan();
    pergi('pengaturan');
    pesan('Data sudah diimpor.', { label: 'Urungkan', jalan: () => { simpanan.ganti(kini); terapkanSetelan(); pergi('pengaturan'); } });
  }

  async function hapusSemua() {
    const ya = await tanya({
      judul: 'Hapus semua data?', bahaya: true, ya: 'Hapus semua data', tidak: 'Batal',
      isi: h('p', {}, 'Riwayat, catatan, bank kesalahan, dan ujian yang sedang berjalan akan hilang dari peramban ini dan tidak bisa dikembalikan. Ekspor dulu bila masih diperlukan.'),
    });
    if (!ya) return;
    simpanan.kosongkan();
    terapkanSetelan();
    pergi('');
    pesan('Semua data sudah dihapus.');
  }

  const jaga = h('p', { class: 'redup' }, simpanan.tetap ? 'Data hanya ada di peramban ini. Menghapus data situs atau memakai mode penyamaran akan menghilangkannya.' : 'Peramban ini menolak penyimpanan, jadi data hilang saat tab ditutup.');
  const tombolJaga = h('button', { type: 'button', class: 'tombol', hidden: true, onclick: async () => {
    const ya = await navigator.storage.persist().catch(() => false);
    tombolJaga.hidden = ya;
    status.textContent = ya ? 'Peramban tidak akan menghapus data Lolosin secara otomatis.' : 'Peramban belum mengizinkan. Coba lagi setelah Lolosin dipasang di layar utama, atau rutin mengekspor data.';
  } }, 'Minta peramban menjaga data');
  if (simpanan.tetap && navigator.storage?.persisted) navigator.storage.persisted().then((ya) => { tombolJaga.hidden = ya; }, () => {});

  return {
    judul: 'Pengaturan',
    el: h('div', { class: 'halaman sempit' },
      h('h1', {}, 'Pengaturan'),
      h('section', {}, h('h2', {}, 'Data peserta'), isianPeserta(profil, simpan),
        h('p', { class: 'kecil redup' }, 'Perubahan jenis kebutuhan berlaku untuk tes berikutnya. Rencana harian yang sudah dibuat tidak ikut berubah.')),
      h('section', { class: 'bagian' }, h('h2', {}, 'Tampilan'),
        pilihan('Tema', 'tema', Object.entries(TEMA), setelan.tema, (k) => { setelan.tema = k; }),
        pilihan('Ukuran huruf', 'huruf', [-1, 0, 1, 2, 3].map((k) => [k, HURUF[k]]), setelan.huruf, (k) => { setelan.huruf = k; })),
      h('section', { class: 'bagian' }, h('h2', {}, 'Tes'),
        sakelar('ketat', 'Mode ketat CAT.', URAIAN_KETAT),
        sakelar('fokus', 'Catat saat meninggalkan layar ujian.', URAIAN_FOKUS),
        sakelar('ai', 'Minta analisis AI setelah tes.', `${URAIAN_AI} Bila dimatikan, analisis dihitung di peramban.`)),
      h('section', { class: 'bagian' }, h('h2', {}, 'Cadangan data'), jaga,
        h('div', { class: 'baris-tombol' }, h('button', { type: 'button', class: 'tombol tombol-utama', onclick: ekspor }, 'Ekspor data'), tombolJaga),
        h('div', { class: 'isian' }, h('label', { for: 'berkas' }, 'Impor dari berkas ekspor Lolosin'), berkas),
        status),
      h('section', { class: 'bagian' }, h('h2', {}, 'Hapus data'),
        h('p', {}, 'Menghapus semua yang disimpan Lolosin di peramban ini.'),
        h('button', { type: 'button', class: 'tombol tombol-bahaya', onclick: hapusSemua }, 'Hapus semua data'))),
  };
}
