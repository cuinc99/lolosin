// Menggambar soal figural dari deskripsi bentuk. Tiap sel berukuran 64x64.
// f (isian): 0 kosong, 1 penuh, 2 abu-abu.

const bulat = (n) => Math.round(n * 100) / 100;
const isi = (f) =>
  f === 1 ? 'fill="currentColor"' : f === 2 ? 'fill="currentColor" fill-opacity="0.35"' : 'fill="none"';
const GARIS = 'stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const GARIS_TEBAL = GARIS.replace('stroke-width="2"', 'stroke-width="3"');

function poligon(titik, b, tambahan = '') {
  return `<polygon points="${titik.map(([x, y]) => `${bulat(x)},${bulat(y)}`).join(' ')}" ${isi(b.f)} ${GARIS}${tambahan}/>`;
}

function putar(b) {
  const t = [];
  if (b.x !== undefined) t.push(`translate(${b.x} ${b.y})`);
  if (b.r) t.push(`rotate(${b.r})`);
  if (b.m) t.push('scale(-1 1)');
  return t.length ? ` transform="${t.join(' ')}"` : '';
}

const BENTUK = {
  lingkar: (b) => `<circle cx="${b.x}" cy="${b.y}" r="${b.u}" ${isi(b.f)} ${GARIS}/>`,
  titik: (b) => `<circle cx="${b.x}" cy="${b.y}" r="${b.u ?? 3}" fill="currentColor"/>`,
  garis: (b) => `<line x1="${b.x1}" y1="${b.y1}" x2="${b.x2}" y2="${b.y2}" ${GARIS}/>`,
  segi: (b) => {
    const awal = -Math.PI / 2 + (b.n % 2 === 0 ? Math.PI / b.n : 0) + ((b.r || 0) * Math.PI) / 180;
    const titik = Array.from({ length: b.n }, (_, i) => {
      const a = awal + (i * 2 * Math.PI) / b.n;
      return [b.x + b.u * Math.cos(a), b.y + b.u * Math.sin(a)];
    });
    return poligon(titik, b);
  },
  bintang: (b) => {
    const titik = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const u = i % 2 ? b.u * 0.45 : b.u;
      return [b.x + u * Math.cos(a), b.y + u * Math.sin(a)];
    });
    return poligon(titik, b);
  },
  panah: (b) => {
    const u = b.u;
    return `<g${putar(b)}><line x1="0" y1="${u}" x2="0" y2="${-u * 0.4}" ${GARIS_TEBAL}/><polygon points="0,${-u} ${-u * 0.5},${-u * 0.3} ${u * 0.5},${-u * 0.3}" fill="currentColor"/></g>`;
  },
  bendera: (b) =>
    `<g${putar(b)}><line x1="-7" y1="19" x2="-7" y2="-19" ${GARIS}/>${poligon([[-7, -19], [12, -11], [-7, -3]], b)}</g>`,
  siku: (b) =>
    `<g${putar(b)}>${poligon([[-12, -18], [-2, -18], [-2, 8], [14, 8], [14, 18], [-12, 18]], b)}</g>`,
  paruh: (b) =>
    `<g${putar(b)}><circle r="${b.u}" fill="none" ${GARIS}/><path d="M0 ${-b.u}A${b.u} ${b.u} 0 0 1 0 ${b.u}Z" fill="currentColor"/></g>`,
};

function isiSel(sel, dx = 0, dy = 0) {
  const kotak = `<rect x="1" y="1" width="62" height="62" rx="3" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/>`;
  const dalam =
    sel === '?'
      ? '<text x="32" y="43" font-size="30" font-weight="700" text-anchor="middle" fill="currentColor" font-family="Arial, sans-serif">?</text>'
      : sel.map((b) => BENTUK[b.j](b)).join('');
  return `<g transform="translate(${dx} ${dy})">${kotak}${dalam}</g>`;
}

const bungkus = (lebar, tinggi, dalam) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lebar} ${tinggi}">${dalam}</svg>`;

const huruf = (x, y, t) =>
  `<text x="${x}" y="${y}" font-size="22" font-weight="700" text-anchor="middle" fill="currentColor" font-family="Arial, sans-serif">${t}</text>`;

/** SVG (teks) untuk pokok soal. */
export function svgPokok({ bentuk, sel }) {
  if (bentuk === 'matriks') {
    const isiMatriks = sel.map((s, i) => isiSel(s, (i % 3) * 68, Math.floor(i / 3) * 68)).join('');
    return bungkus(200, 200, isiMatriks);
  }
  if (bentuk === 'analogi') {
    const x = [0, 88, 184, 272];
    return bungkus(
      336,
      64,
      sel.map((s, i) => isiSel(s, x[i])).join('') + huruf(76, 40, ':') + huruf(168, 40, '=') + huruf(260, 40, ':'),
    );
  }
  return bungkus(sel.length * 70 - 6, 64, sel.map((s, i) => isiSel(s, i * 70)).join(''));
}

/** SVG (teks) untuk satu opsi. */
export const svgOpsi = (sel) => bungkus(64, 64, isiSel(sel));
