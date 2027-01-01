// Kartu nilai berupa gambar yang digambar di perangkat. Isinya hanya nilai: tanpa nama, formasi, dan tanggal.
// Angka nilai minimalnya juga tidak ditulis, karena dari angka itu jenis formasi pengguna bisa ditebak.
import { URUTAN_SUBTES, SUBTES } from '../skd.js';
import { PEMILIK } from '../pemilik.js';
import { judulTes } from '../alur.js';
import { h, pesan, tanya, unduh } from '../util.js';

const LEBAR = 1080;
const TINGGI = 1350;
const HURUF = '"Atkinson Next", "Segoe UI", system-ui, sans-serif';
const W = { biru: '#3247b0', kertas: '#ffffff', tinta: '#1d2130', redup: '#545b70', jalur: '#dfe4f3', pensil: '#262a38', kuning: '#ffc93c', hijau: '#146c3e', hijauMuda: '#dcf1e4', merah: '#b8322a', merahMuda: '#fbe3e0', biruMuda: '#e3e8fa' };

/** @param {boolean|null} lolos */
const putusan = (lolos, perkiraan) =>
  lolos === null ? 'Nilai latihan saya' : `${lolos ? 'Lolos' : 'Belum lolos'} nilai minimal${perkiraan ? ' (perkiraan)' : ''}`;

/** @param {Riwayat} r @param {{ lolos: boolean|null, perkiraan: boolean }} ambang @returns {HTMLCanvasElement} */
function gambarKartu(r, { lolos, perkiraan }) {
  const kanvas = h('canvas', { class: 'kartu-nilai', role: 'img' });
  kanvas.width = LEBAR;
  kanvas.height = TINGGI;
  kanvas.setAttribute('aria-label', `Kartu nilai ${judulTes(r)}: ${r.hasil.total} dari ${r.hasil.maks}. ${putusan(lolos, perkiraan)}.`);
  const c = kanvas.getContext('2d');
  const kotak = (x, y, l, t, rad, warna) => {
    c.fillStyle = warna;
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, l, t, rad);
    else c.rect(x, y, l, t);
    c.fill();
  };
  const tulis = (teks, x, y, ukuran, tebal, warna, rata = /** @type {CanvasTextAlign} */ ('left')) => {
    c.font = `${tebal} ${ukuran}px ${HURUF}`;
    c.fillStyle = warna;
    c.textAlign = rata;
    c.fillText(teks, x, y);
    return c.measureText(teks).width;
  };

  kotak(0, 0, LEBAR, TINGGI, 0, W.biru);
  tulis('Lolosin', 80, 138, 64, 750, W.kertas);
  tulis('Latihan SKD CPNS', LEBAR - 80, 134, 36, 600, W.kertas, 'right');
  kotak(60, 196, LEBAR - 120, 960, 40, W.kertas);
  // Garis hitam di tepi kiri: penanda baris pada lembar jawaban komputer, sama seperti di beranda.
  for (let i = 0; i < 12; i++) kotak(60, 272 + i * 70, 30, 16, 0, W.pensil);

  const x = 150;
  const kanan = LEBAR - 120;
  tulis(judulTes(r), x, 290, 44, 650, W.redup);
  const l = tulis(String(r.hasil.total), x, 470, 196, 750, W.tinta);
  tulis(`dari ${r.hasil.maks}`, x + l + 26, 470, 50, 500, W.redup);

  const teks = putusan(lolos, perkiraan);
  c.font = `700 40px ${HURUF}`;
  const [muda, tua] = lolos === null ? [W.biruMuda, W.biru] : lolos ? [W.hijauMuda, W.hijau] : [W.merahMuda, W.merah];
  kotak(x, 522, c.measureText(teks).width + 64, 82, 41, muda);
  tulis(teks, x + 32, 577, 40, 700, tua);

  URUTAN_SUBTES.forEach((s, i) => {
    const { nilai, maks } = r.hasil.subtes[s];
    const y = 716 + i * 148;
    const ls = tulis(s, x, y, 44, 750, W.tinta);
    tulis(SUBTES[s].awam, x + ls + 18, y, 36, 500, W.redup);
    const lm = tulis(` / ${maks}`, kanan, y, 36, 500, W.redup, 'right');
    tulis(String(nilai), kanan - lm, y, 48, 750, W.tinta, 'right');
    kotak(x, y + 26, kanan - x, 30, 15, W.jalur);
    if (nilai) kotak(x, y + 26, Math.max(30, (kanan - x) * (nilai / (maks || 1))), 30, 15, W.pensil);
  });

  kotak(60, 1190, LEBAR - 120, 76, 20, W.kuning);
  tulis(`Coba gratis di ${PEMILIK.situs}`, LEBAR / 2, 1242, 38, 700, '#1d1600', 'center');
  tulis('Simulasi latihan, bukan aplikasi resmi BKN.', LEBAR / 2, 1312, 30, 500, W.kertas, 'center');
  return kanvas;
}

/** Menunjukkan kartunya dulu, baru membagikan. @param {Riwayat} r @param {{ lolos: boolean|null, perkiraan: boolean }} ambang */
export async function bagikanKartu(r, ambang) {
  await Promise.all([500, 700, 750].map((t) => document.fonts.load(`${t} 40px "Atkinson Next"`))).catch(() => {});
  const kanvas = gambarKartu(r, ambang);
  const gumpal = /** @type {Blob|null} */ (await new Promise((siap) => { kanvas.toBlob(siap, 'image/png'); }));
  if (!gumpal) {
    pesan('Kartu nilai tidak bisa dibuat di perangkat ini.');
    return;
  }
  const nama = `lolosin-${r.jenis === 'paket' ? `paket-${r.paket}` : 'tes-singkat'}.png`;
  const berkas = new File([gumpal], nama, { type: 'image/png' });
  let bisa = false;
  try { bisa = Boolean(navigator.canShare?.({ files: [berkas] })); } catch { /* peramban lama */ }
  const ya = await tanya({
    judul: 'Kartu nilai Anda',
    isi: [kanvas, h('p', { class: 'kecil redup' }, 'Hanya berisi nilai. Nama, jenis formasi, dan jawaban Anda tidak ikut.')],
    ya: bisa ? 'Bagikan' : 'Simpan gambar',
    tidak: 'Tutup',
  });
  if (!ya) return;
  if (bisa) {
    try {
      await navigator.share({ files: [berkas] });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  unduh(nama, gumpal, 'image/png');
  pesan('Kartu nilai tersimpan di folder unduhan.');
}
