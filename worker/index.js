// Lolosin: file statis, POST /api/analisa (Workers AI), dan POST /api/lapor (D1). Tanpa impor, tanpa log isi permintaan.

const MODEL = [
  { id: '@cf/aisingapore/gemma-sea-lion-v4-27b-it', opsi: { max_tokens: 1400 } },
  { id: '@cf/google/gemma-4-26b-a4b-it', opsi: { max_completion_tokens: 2400, chat_template_kwargs: { enable_thinking: false } } },
  { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', opsi: { max_tokens: 1400 } },
];
const BATAS_BYTE = 4096;
const BATAS_MS = 20000; // per model
const LAJU = { jumlah: 6, jendela: 60000 };
const BATAS_HARIAN = 100; // analisis AI, dan terpisah laporan soal, per hari (UTC) untuk semua pengunjung: pagar biaya

const SUBTOPIK = {
  nasionalisme: 'TWK Nasionalisme', integritas: 'TWK Integritas', 'bela-negara': 'TWK Bela negara',
  konsensus: 'TWK Empat konsensus kebangsaan', bahasa: 'TWK Bahasa Indonesia',
  silogisme: 'TIU Silogisme', induktif: 'TIU Penalaran induktif', analitis: 'TIU Analitis',
  berhitung: 'TIU Berhitung', deret: 'TIU Deret angka', perbandingan: 'TIU Perbandingan kuantitatif',
  cerita: 'TIU Soal cerita', serial: 'TIU Serial gambar', analogi: 'TIU Analogi gambar', matriks: 'TIU Penalaran matriks',
  pelayanan: 'TKP Pelayanan publik', jejaring: 'TKP Jejaring kerja', sosbud: 'TKP Sosial budaya',
  tik: 'TKP Adaptasi terhadap TIK', profesionalisme: 'TKP Profesionalisme', antiradikal: 'TKP Anti radikalisme',
};
const FORMASI = ['umum', 'cumlaude', 'diaspora', 'disabilitas', 'papua', 'olahragawan'];

const HEADER = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000',
};

function denganHeader(res) {
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries(HEADER)) r.headers.set(k, v);
  return r;
}

const json = (isi, status = 200, tambahan = {}) =>
  denganHeader(new Response(JSON.stringify(isi), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...tambahan },
  }));
const gagal = (status, kode, tambahan) => json({ galat: kode }, status, tambahan);

// ---- validasi: hanya kunci yang dikenal, hanya angka dalam rentang dan nilai terdaftar ----
const int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const persis = (o, kunci) =>
  o !== null && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length === kunci.length && kunci.every((k) => Object.hasOwn(o, k));

export function sah(d) {
  if (!persis(d, ['v', 'formasi', 'hari', 'jumlah', 'total', 'ambang', 'subtopik', 'kosong', 'tergesa', 'menit', 'habis', 'lalu'])) return false;
  if (d.v !== 1 || !FORMASI.includes(d.formasi) || typeof d.habis !== 'boolean') return false;
  if (!int(d.hari, 0, 400) || !int(d.jumlah, 1, 110) || !int(d.total, 0, 550) || !int(d.menit, 0, 200)) return false;
  if (!int(d.kosong, 0, d.jumlah) || !int(d.tergesa, 0, d.jumlah)) return false;
  if (!Array.isArray(d.lalu) || d.lalu.length > 4 || !d.lalu.every((n) => int(n, 0, 550))) return false;
  if (!Array.isArray(d.ambang) || d.ambang.length > 3) return false;
  if (!d.ambang.every((a) => persis(a, ['k', 'nilai', 'batas']) && ['TWK', 'TIU', 'TKP', 'total'].includes(a.k) && int(a.nilai, 0, 550) && int(a.batas, 0, 550))) return false;
  if (!Array.isArray(d.subtopik) || !d.subtopik.length || d.subtopik.length > 21) return false;
  if (new Set(d.subtopik.map((x) => x?.s)).size !== d.subtopik.length) return false;
  return d.subtopik.every((x) => persis(x, ['s', 'jumlah', 'nilai', 'detik']) && Object.hasOwn(SUBTOPIK, x.s)
    && int(x.jumlah, 1, 45) && int(x.nilai, 0, x.jumlah * 5) && int(x.detik, 0, 600));
}

function susunPesan(d) {
  const baris = d.subtopik.map((x) => `${x.s} | ${SUBTOPIK[x.s]} | nilai ${x.nilai} dari ${x.jumlah * 5} | ${x.detik} detik per soal`);
  const ambang = d.ambang.map((a) => `${a.k}: ${a.nilai}, ambang ${a.batas} (${a.nilai >= a.batas ? 'tercapai' : `kurang ${a.batas - a.nilai}`})`);
  return [
    {
      role: 'system',
      content: `Anda pembimbing belajar SKD CPNS Indonesia. Tulis dalam bahasa Indonesia baku yang hangat, singkat, dan konkret. Sapa peserta dengan "Anda".
Aturan: pakai hanya angka yang diberikan; jangan mengarang angka, materi, atau aturan seleksi; jangan menjanjikan kelulusan; jangan memakai Markdown.
Penilaian: TWK dan TIU benar 5, salah atau kosong 0. TKP 1 sampai 5, kosong 0. Tidak ada nilai minus.
Balas HANYA satu objek JSON dengan bentuk:
{"ringkasan":"2-3 kalimat","kekuatan":["1-3 butir"],"kelemahan":["1-4 butir, jelaskan kemungkinan penyebabnya"],"waktu":"1-2 kalimat saran waktu","fokus":[{"s":"kode subtopik","saran":"cara berlatih yang spesifik, 1-2 kalimat"}]}
"fokus" berisi 3 sampai 6 subtopik, dari yang paling mendesak, memakai kode persis dari kolom pertama data.`,
    },
    {
      role: 'user',
      content: `Kebutuhan: ${d.formasi}. Hari menuju SKD: ${d.hari}.
Tes ${d.jumlah} soal, total nilai ${d.total}. Waktu terpakai ${d.menit} menit${d.habis ? ' (waktu habis)' : ''}. Kosong ${d.kosong} soal. Dijawab tergesa dan bernilai rendah ${d.tergesa} soal.
Ambang batas: ${ambang.join('; ') || 'tidak ada angka tetap'}.
Total tes setara sebelumnya: ${d.lalu.join(', ') || 'belum ada'}.
Per subtopik (kode | nama | nilai | waktu):
${baris.join('\n')}`,
    },
  ];
}

const rapi = (x, maks) =>
  typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim().slice(0, maks) : '';
const daftar = (x, n) => (Array.isArray(x) ? x.map((s) => rapi(s, 300)).filter(Boolean).slice(0, n) : []);

/** Mengambil dan menyaring JSON dari keluaran model. Mengembalikan null bila tidak layak pakai. */
export function bacaKeluaran(r, dikirim) {
  let isi = r?.response ?? r?.choices?.[0]?.message?.content;
  if (typeof isi === 'string') {
    const a = isi.indexOf('{');
    const b = isi.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { isi = JSON.parse(isi.slice(a, b + 1)); } catch { return null; }
  }
  if (!isi || typeof isi !== 'object') return null;
  const lihat = new Set();
  const fokus = (Array.isArray(isi.fokus) ? isi.fokus : [])
    .map((f) => ({ s: typeof f?.s === 'string' ? f.s : '', saran: rapi(f?.saran, 400) }))
    .filter((f) => dikirim.has(f.s) && f.saran && !lihat.has(f.s) && lihat.add(f.s))
    .slice(0, 6);
  const hasil = { ringkasan: rapi(isi.ringkasan, 900), kekuatan: daftar(isi.kekuatan, 3), kelemahan: daftar(isi.kelemahan, 4), waktu: rapi(isi.waktu, 500), fokus };
  return hasil.ringkasan.length >= 20 && fokus.length ? hasil : null;
}

// ---- pembatasan laju: binding LAJU bila ada, selalu ditambah hitungan per isolate ----
const catatan = new Map();
async function terlaluSering(env, ip, kini) {
  if (catatan.size > 5000) for (const [k, v] of catatan) if (v.sampai <= kini) catatan.delete(k);
  let c = catatan.get(ip);
  if (!c || c.sampai <= kini) catatan.set(ip, (c = { n: 0, sampai: kini + LAJU.jendela }));
  if (++c.n > LAJU.jumlah) return true;
  if (!env.LAJU) return false;
  try { return !(await env.LAJU.limit({ key: ip })).success; } catch { return false; }
}

// ---- jatah harian bersama: satu Durable Object, karena batas per alamat bisa dielakkan ----
export class Jatah {
  constructor(state) { this.state = state; }
  async fetch() {
    const hari = new Date().toISOString().slice(0, 10);
    const lama = await this.state.storage.get('jatah');
    const n = lama?.hari === hari ? lama.n : 0;
    if (n >= BATAS_HARIAN) return new Response(null, { status: 429 });
    await this.state.storage.put('jatah', { hari, n: n + 1 });
    return new Response(null, { status: 204 });
  }
}
/** Bila penghitungnya gagal, AI tidak dipanggil: peramban tetap punya analisisnya sendiri. */
async function jatahHabis(env, nama) {
  if (!env.JATAH) return false;
  try {
    return (await env.JATAH.get(env.JATAH.idFromName(nama)).fetch('https://jatah/')).status !== 204;
  } catch {
    return true;
  }
}

const batasWaktu = (janji, ms) => {
  let t;
  return Promise.race([janji, new Promise((_, tolak) => { t = setTimeout(() => tolak(new Error('waktu')), ms); })]).finally(() => clearTimeout(t));
};

/** Membaca badan permintaan dan berhenti begitu melewati batas. */
async function bacaBadan(req) {
  if (Number(req.headers.get('Content-Length')) > BATAS_BYTE) return null;
  if (!req.body) return '';
  const bagian = [];
  let n = 0;
  for await (const b of req.body) {
    if ((n += b.byteLength) > BATAS_BYTE) return null;
    bagian.push(b);
  }
  return new TextDecoder().decode(await new Blob(bagian).arrayBuffer());
}

/** Hanya POST JSON kecil dari situs sendiri. Hasilnya data yang lolos `periksa`, atau Response penolakan. */
async function terima(req, env, url, periksa) {
  if (req.method !== 'POST') return gagal(405, 'metode', { Allow: 'POST' });
  const situs = req.headers.get('Sec-Fetch-Site');
  if (req.headers.get('Origin') !== url.origin || (situs && situs !== 'same-origin')) return gagal(403, 'asal');
  if (!/^application\/json\b/i.test(req.headers.get('Content-Type') || '')) return gagal(415, 'tipe');
  // Tiap jalur dihitung sendiri: melaporkan soal tidak mengurangi jatah saran AI.
  if (await terlaluSering(env, `${url.pathname} ${req.headers.get('CF-Connecting-IP') || 'tanpa-ip'}`, Date.now())) return gagal(429, 'laju', { 'Retry-After': '60' });
  const badan = await bacaBadan(req);
  if (badan === null) return gagal(413, 'ukuran');
  let data;
  try { data = JSON.parse(badan); } catch { return gagal(400, 'json'); }
  return periksa(data) ? data : gagal(422, 'data');
}

// ---- laporan soal: hanya nomor soal dan alasan dari daftar, dijumlahkan. Tidak ada yang menunjuk ke pelapor ----
const ID_SOAL = /^P([1-9]|1\d|20)-(TWK-(0[1-9]|[12]\d|30)|TIU-(0[1-9]|[12]\d|3[0-5])|TKP-(0[1-9]|[1-3]\d|4[0-5]))$/;
export const sahLapor = (d) => persis(d, ['soal', 'alasan']) && typeof d.soal === 'string' && ID_SOAL.test(d.soal) && ['kunci', 'kalimat', 'bahasan', 'gambar'].includes(d.alasan);

async function lapor(req, env, url) {
  const data = await terima(req, env, url, sahLapor);
  if (data instanceof Response) return data;
  if (!env.LAPORAN) return gagal(503, 'laporan');
  if (await jatahHabis(env, 'lapor')) return gagal(503, 'jatah');
  await env.LAPORAN.batch([
    env.LAPORAN.prepare('CREATE TABLE IF NOT EXISTS laporan (soal TEXT, alasan TEXT, jumlah INTEGER, terakhir TEXT, PRIMARY KEY (soal, alasan))'),
    env.LAPORAN.prepare('INSERT INTO laporan VALUES (?, ?, 1, date()) ON CONFLICT DO UPDATE SET jumlah = jumlah + 1, terakhir = date()').bind(data.soal, data.alasan),
  ]);
  return json({ diterima: true });
}

async function analisa(req, env, url) {
  const data = await terima(req, env, url, sah);
  if (data instanceof Response) return data;
  if (!env.AI) return gagal(503, 'ai');
  if (await jatahHabis(env, 'harian')) return gagal(503, 'jatah');

  const messages = susunPesan(data);
  const dikirim = new Set(data.subtopik.map((x) => x.s));
  for (const { id, opsi } of MODEL) {
    try {
      const hasil = bacaKeluaran(await batasWaktu(env.AI.run(id, { messages, temperature: 0.4, ...opsi }), BATAS_MS), dikirim);
      if (hasil) return json({ model: id.split('/').at(-1), ...hasil });
    } catch { /* model gagal, kuota habis, atau lewat waktu: coba model berikutnya */ }
  }
  return gagal(503, 'ai');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const jalur = { '/api/analisa': analisa, '/api/lapor': lapor }[url.pathname];
    if (jalur) {
      try { return await jalur(req, env, url); } catch { return gagal(500, 'server'); }
    }
    if (url.pathname.startsWith('/api/')) return gagal(404, 'tidak-ada');
    return denganHeader(await env.ASSETS.fetch(req));
  },
};
