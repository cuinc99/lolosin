// Grafik garis kecil: satu ukuran per gambar, dengan garis ambang.
import { h, svg } from './util.js';

const aman = (t) => String(t).replace(/[&<>"]/g, '');

/** @param {{ judul: string, nilai: number[], maks: number, ambang?: number, target?: number, label: string[] }} p */
export function grafikGaris({ judul, nilai, maks, ambang, target, label }) {
  const L = 320, T = 150, kiri = 34, kanan = 40, atas = 12, bawah = 20;
  const semua = [...nilai, ...(ambang ? [ambang] : []), ...(target ? [target] : [])];
  const rendah = Math.max(0, Math.floor((Math.min(...semua) - maks * 0.06) / 10) * 10);
  const tinggi = Math.min(maks, Math.ceil((Math.max(...semua) + maks * 0.06) / 10) * 10);
  const y = (v) => atas + (1 - (v - rendah) / (tinggi - rendah || 1)) * (T - atas - bawah);
  const x = (i) => (nilai.length === 1 ? (kiri + L - kanan) / 2 : kiri + (i / (nilai.length - 1)) * (L - kiri - kanan));
  const titik = nilai.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  const teks = (px, py, t, extra = '') => `<text x="${px}" y="${py}" font-size="11" fill="currentColor" font-family="Arial, sans-serif" ${extra}>${aman(t)}</text>`;
  // Angka target digeser bila terlalu dekat dengan angka ambang.
  const geser = ambang && target && Math.abs(y(target) - y(ambang)) < 12 ? (target >= ambang ? -9 : 9) : 0;
  const isi = [
    teks(kiri - 6, atas + 4, tinggi, 'text-anchor="end" opacity="0.75"'),
    teks(kiri - 6, T - bawah + 4, rendah, 'text-anchor="end" opacity="0.75"'),
    `<line x1="${kiri}" x2="${L - kanan}" y1="${T - bawah}" y2="${T - bawah}" stroke="currentColor" stroke-opacity="0.3"/>`,
    ambang
      ? `<line x1="${kiri}" x2="${L - kanan}" y1="${y(ambang)}" y2="${y(ambang)}" stroke="#d98a08" stroke-width="2" stroke-dasharray="5 4"/>${teks(L - kanan + 4, y(ambang) + 4, ambang, 'font-weight="700"')}`
      : '',
    target
      ? `<line x1="${kiri}" x2="${L - kanan}" y1="${y(target)}" y2="${y(target)}" stroke="currentColor" stroke-width="2" stroke-dasharray="1.5 4"/>${teks(L - kanan + 4, y(target) + 4 + geser, target, 'opacity="0.85"')}`
      : '',
    `<polyline points="${titik.join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/>`,
    ...nilai.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4" fill="currentColor"><title>${aman(`${label[i]}: ${v}`)}</title></circle>`),
    teks(x(nilai.length - 1), y(nilai.at(-1)) - 9, nilai.at(-1), 'text-anchor="middle" font-weight="700"'),
  ];
  const arah = nilai.length > 1 ? `dari ${nilai[0]} ke ${nilai.at(-1)}` : String(nilai[0]);
  return h('figure', {}, h('figcaption', {}, judul),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${T}">${isi.join('')}</svg>`, { role: 'img', 'aria-label': `${judul}: ${arah}${ambang ? `, ambang ${ambang}` : ''}${target ? `, target ${target}` : ''}` }));
}
