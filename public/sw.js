// Pekerja layanan: menyimpan seluruh aplikasi supaya bisa dipakai luring.
// Dua baris di bawah ditulis oleh `node alat/versi.mjs`. Jangan diubah dengan tangan.
const VERSI = '84157cc948a3';
const BERKAS = ["/css/gaya.css","/huruf/LISENSI-OFL.txt","/huruf/atkinson-next.woff2","/ikon/ikon-180.png","/ikon/ikon-192.png","/ikon/ikon-512.png","/ikon/ikon-penuh-512.png","/ikon/ikon.svg","/","/js/ai.js","/js/alur.js","/js/analisa.js","/js/app.js","/js/bank.js","/js/bank/p1-figural.js","/js/bank/p1-tiu.js","/js/bank/p1-tkp.js","/js/bank/p1-twk.js","/js/bank/p2-figural.js","/js/bank/p2-tiu.js","/js/bank/p2-tkp.js","/js/bank/p2-twk.js","/js/bank/p3-figural.js","/js/bank/p3-tiu.js","/js/bank/p3-tkp.js","/js/bank/p3-twk.js","/js/figural.js","/js/grafik.js","/js/konteks.js","/js/materi.js","/js/penilaian.js","/js/simpanan.js","/js/skd.js","/js/statistik.js","/js/tampilan/bagian.js","/js/tampilan/beranda.js","/js/tampilan/catatan.js","/js/tampilan/hasil.js","/js/tampilan/info.js","/js/tampilan/kerangka.js","/js/tampilan/latihan.js","/js/tampilan/materi.js","/js/tampilan/pembahasan.js","/js/tampilan/pengaturan.js","/js/tampilan/persiapan.js","/js/tampilan/riwayat.js","/js/tampilan/soal.js","/js/tampilan/ujian.js","/js/tema.js","/js/ujian.js","/js/ulang.js","/js/util.js","/manifest.webmanifest"];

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
