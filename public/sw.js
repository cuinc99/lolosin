// Pekerja layanan: menyimpan seluruh aplikasi supaya bisa dipakai luring.
// Dua baris di bawah ditulis oleh `node alat/versi.mjs`. Jangan diubah dengan tangan.
const VERSI = 'cbc7fec55194';
const BERKAS = ["/css/gaya.css","/data/koreksi.json","/huruf/LISENSI-OFL.txt","/huruf/atkinson-next.woff2","/ikon/ikon-180.png","/ikon/ikon-192.png","/ikon/ikon-512.png","/ikon/ikon-penuh-512.png","/ikon/ikon.svg","/","/js/ai.js","/js/alur.js","/js/analisa.js","/js/app.js","/js/bank.js","/js/figural.js","/js/gerak.js","/js/grafik.js","/js/harian.js","/js/ikon.js","/js/konteks.js","/js/lapor.js","/js/materi.js","/js/mutu.js","/js/pemilik.js","/js/pengganti.js","/js/penilaian.js","/js/simpanan.js","/js/skd.js","/js/statistik.js","/js/tampilan/bagian.js","/js/tampilan/beranda.js","/js/tampilan/cadangan.js","/js/tampilan/dukung.js","/js/tampilan/hasil.js","/js/tampilan/info.js","/js/tampilan/kartu.js","/js/tampilan/kerangka.js","/js/tampilan/ketentuan.js","/js/tampilan/kontak.js","/js/tampilan/latihan.js","/js/tampilan/materi.js","/js/tampilan/memuat.js","/js/tampilan/metodologi.js","/js/tampilan/pembahasan.js","/js/tampilan/pengaturan.js","/js/tampilan/persiapan.js","/js/tampilan/perubahan.js","/js/tampilan/privasi.js","/js/tampilan/riwayat.js","/js/tampilan/soal.js","/js/tampilan/tentang.js","/js/tampilan/ujian.js","/js/tampilan/uraian.js","/js/tema.js","/js/ujian.js","/js/ulang.js","/js/util.js","/manifest.webmanifest","/soal/p01-tiu.json","/soal/p01-tkp.json","/soal/p01-twk.json","/soal/p02-tiu.json","/soal/p02-tkp.json","/soal/p02-twk.json","/soal/p03-tiu.json","/soal/p03-tkp.json","/soal/p03-twk.json","/soal/p04-tiu.json","/soal/p04-tkp.json","/soal/p04-twk.json","/soal/p05-tiu.json","/soal/p05-tkp.json","/soal/p05-twk.json","/soal/p06-tiu.json","/soal/p06-tkp.json","/soal/p06-twk.json","/soal/p07-tiu.json","/soal/p07-tkp.json","/soal/p07-twk.json","/soal/p08-tiu.json","/soal/p08-tkp.json","/soal/p08-twk.json","/soal/p09-tiu.json","/soal/p09-tkp.json","/soal/p09-twk.json","/soal/p10-tiu.json","/soal/p10-tkp.json","/soal/p10-twk.json","/soal/p11-tiu.json","/soal/p11-tkp.json","/soal/p11-twk.json","/soal/p12-tiu.json","/soal/p12-tkp.json","/soal/p12-twk.json","/soal/p13-tiu.json","/soal/p13-tkp.json","/soal/p13-twk.json","/soal/p14-tiu.json","/soal/p14-tkp.json","/soal/p14-twk.json","/soal/p15-tiu.json","/soal/p15-tkp.json","/soal/p15-twk.json","/soal/p16-tiu.json","/soal/p16-tkp.json","/soal/p16-twk.json","/soal/p17-tiu.json","/soal/p17-tkp.json","/soal/p17-twk.json","/soal/p18-tiu.json","/soal/p18-tkp.json","/soal/p18-twk.json","/soal/p19-tiu.json","/soal/p19-tkp.json","/soal/p19-twk.json","/soal/p20-tiu.json","/soal/p20-tkp.json","/soal/p20-twk.json"];

const NAMA = `lolosin-${VERSI}`;

self.addEventListener('install', (e) => {
  // `reload` melewati cache HTTP supaya semua berkas berasal dari rilis yang sama.
  e.waitUntil(caches.open(NAMA).then((c) => c.addAll(BERKAS.map((b) => new Request(b, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((semua) => Promise.all(semua.filter((n) => n.startsWith('lolosin-') && n !== NAMA).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => {
  if (e.data === 'pakai-versi-baru') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (!BERKAS.includes(url.pathname)) return; // termasuk halaman 404: biarkan peramban meminta ke jaringan
  e.respondWith(caches.open(NAMA).then((c) => c.match(url.pathname)).then((ada) => ada || fetch(e.request)));
});
