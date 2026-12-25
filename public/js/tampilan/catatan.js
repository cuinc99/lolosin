import { simpanan, pergi } from '../konteks.js';
import { h, tanya, tulisWaktu, idBaru } from '../util.js';
import { isiCatatan, lencanaLolos } from './bagian.js';
import { tidakDitemukan } from './hasil.js';

export function tampilCatatan(id) {
  return id ? satuCatatan(id) : daftar();
}

function daftar() {
  const semua = [...simpanan.data.catatan].reverse();
  const baris = (c) => {
    const tugas = c.analisa ? c.analisa.rencana.reduce((a, r) => a + r.tugas.length, 0) : 0;
    return h('li', {}, h('a', { href: `#/catatan/${c.id}` },
      h('span', {}, h('b', {}, c.judul), h('br'), h('span', { class: 'redup kecil' }, tulisWaktu(c.dibuat),
        c.tulisan && ` · ${c.tulisan.split('\n')[0].slice(0, 60)}`)),
      h('span', { class: 'angka' }, c.analisa
        ? [lencanaLolos(c.analisa.lolos, c.analisa.perkiraan), h('br'), h('span', { class: 'redup kecil' }, `${Object.keys(c.centang).length} dari ${tugas} tugas`)]
        : h('span', { class: 'lencana' }, 'Catatan bebas'))));
  };
  const tulisBaru = () => {
    const c = { id: idBaru(), percobaan: null, dibuat: Date.now(), judul: 'Catatan bebas', analisa: null, centang: {}, tulisan: '' };
    simpanan.data.catatan.push(c);
    simpanan.simpan();
    pergi(`catatan/${c.id}`);
  };
  return {
    judul: 'Catatan Belajar',
    el: h('div', { class: 'halaman sempit' }, h('h1', {}, 'Catatan Belajar'),
      h('p', {}, 'Setiap tes menghasilkan satu catatan: analisis nilai, pembagian waktu, dan rencana harian yang bisa dicentang.'),
      semua.length
        ? h('ul', { class: 'daftar-materi' }, semua.map(baris))
        : h('p', { class: 'redup' }, 'Belum ada catatan. ', h('a', { href: '#/mulai/kilat' }, 'Kerjakan tes kilat'), ' untuk membuat yang pertama.'),
      h('div', { class: 'baris-tombol' }, h('button', { type: 'button', class: 'tombol', onclick: tulisBaru }, 'Tulis catatan bebas'))),
  };
}

function satuCatatan(id) {
  const c = simpanan.data.catatan.find((x) => x.id === id);
  if (!c) return tidakDitemukan('Catatan');
  const isi = isiCatatan(c);
  const adaHasil = simpanan.data.riwayat.some((r) => r.id === c.percobaan);
  const hapus = async () => {
    const ya = await tanya({ judul: 'Hapus catatan ini?', isi: h('p', {}, 'Rencana, centang, dan tulisan Anda di catatan ini akan hilang. Nilai tes tetap ada di Riwayat.'), ya: 'Hapus catatan', tidak: 'Batal', bahaya: true });
    if (!ya) return;
    simpanan.data.catatan = simpanan.data.catatan.filter((x) => x.id !== id);
    simpanan.simpan();
    pergi('catatan');
  };
  const judul = h('input', { type: 'text', id: 'judul-catatan', maxlength: '120', value: c.judul, onchange: (e) => {
    const asli = simpanan.data.catatan.find((x) => x.id === id);
    if (!asli) return;
    asli.judul = e.target.value.trim() || 'Catatan';
    simpanan.simpan();
  } });
  return {
    judul: c.judul,
    tutup: isi.tutup,
    el: h('div', { class: 'halaman' },
      h('p', {}, h('a', { href: '#/catatan' }, 'Semua catatan')),
      h('h1', {}, c.analisa ? `Catatan Belajar: ${c.judul}` : 'Catatan bebas'),
      h('p', { class: 'redup' }, tulisWaktu(c.dibuat), adaHasil && [' · ', h('a', { href: `#/hasil/${c.percobaan}` }, 'Lihat nilai'), ' · ', h('a', { href: `#/pembahasan/${c.percobaan}/salah` }, 'Pembahasan soal yang salah')]),
      h('div', { class: 'isian' }, h('label', { for: 'judul-catatan' }, 'Judul'), judul),
      isi.el,
      h('div', { class: 'baris-tombol' },
        c.analisa && h('button', { type: 'button', class: 'tombol', onclick: () => print() }, 'Cetak'),
        h('button', { type: 'button', class: 'tombol tombol-bahaya', onclick: hapus }, 'Hapus catatan'))),
  };
}
