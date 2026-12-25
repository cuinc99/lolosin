// Grafik garis kecil untuk nilai ujian, dengan garis nilai minimal.
import { h, svg } from './util.js';

const aman = (t) => String(t).replace(/[&<>"]/g, '');

/** @param {{ judul: string, nilai: number[], maks: number, ambang?: number, label: string[] }} p */
export function grafikGaris({ judul, nilai, maks, ambang, label }) {
  const L = 320, T = 160, kiri = 34, kanan = 36, atas = 18, bawah = 14;
  const semua = [...nilai, ...(ambang ? [ambang] : [])];
  const rendah = Math.max(0, Math.floor((Math.min(...semua) - maks * 0.06) / 10) * 10);
  const tinggi = Math.min(maks, Math.ceil((Math.max(...semua) + maks * 0.06) / 10) * 10);
  const y = (v) => +(atas + (1 - (v - rendah) / (tinggi - rendah || 1)) * (T - atas - bawah)).toFixed(1);
  const x = (i) => +(nilai.length === 1 ? (kiri + L - kanan) / 2 : kiri + 8 + (i / (nilai.length - 1)) * (L - kiri - kanan - 16)).toFixed(1);
  const teks = (px, py, t, extra = '') => `<text x="${px}" y="${py}" font-size="12" fill="currentColor" ${extra}>${aman(t)}</text>`;
  const isi = [
    teks(kiri - 6, atas + 4, tinggi, 'text-anchor="end" opacity="0.75"'),
    teks(kiri - 6, T - bawah + 4, rendah, 'text-anchor="end" opacity="0.75"'),
    `<line x1="${kiri}" x2="${L - kanan}" y1="${T - bawah}" y2="${T - bawah}" stroke="currentColor" stroke-opacity="0.3"/>`,
    ambang
      ? `<line x1="${kiri}" x2="${L - kanan}" y1="${y(ambang)}" y2="${y(ambang)}" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.5" stroke-dasharray="5 4"/>${teks(L - kanan + 5, y(ambang) + 4, ambang)}`
      : '',
    `<polyline class="grafik-garis" points="${nilai.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke-width="2.5" stroke-linejoin="round"/>`,
    ...nilai.map((v, i) => `<circle class="grafik-titik" cx="${x(i)}" cy="${y(v)}" r="4.5"><title>${aman(`${label[i]}: ${v}`)}</title></circle>`),
    teks(x(nilai.length - 1), y(nilai.at(-1)) - 10, nilai.at(-1), 'text-anchor="middle" font-weight="700"'),
  ];
  const arah = nilai.length > 1 ? `dari ${nilai[0]} ke ${nilai.at(-1)}` : String(nilai[0]);
  return h('figure', {}, h('figcaption', {}, judul),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${T}">${isi.join('')}</svg>`, { role: 'img', 'aria-label': `${judul}: ${arah}${ambang ? `, nilai minimal ${ambang}` : ''}` }));
}
