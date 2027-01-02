# Deploy

## Cara biasa: Wrangler

```sh
npx wrangler login   # sekali saja, akun pemilik cuinc99.dev
npm run deploy       # menjalankan semua pemeriksaan, lalu menayangkan
```

Yang tayang selalu berasal dari `main` di GitHub. Gabungkan dan push dulu; `npm run deploy` berhenti bila branch-nya bukan `main`,
ada perubahan yang belum di-commit, atau `main` belum sama dengan GitHub.

`npx wrangler deploy --dry-run` memeriksa paket tanpa mengirim apa pun. `npx wrangler rollback` kembali ke versi sebelumnya.
Rilis pertama (24 Des 2026) dibuat lewat API; sejak 26 Des 2026 rilis memakai Wrangler, dan migrasi `v1` dilewati otomatis.
Di server tanpa peramban, login dengan `npx wrangler login --device`.

## Database laporan soal

Database D1 `lolosin-laporan` dibuat pada deploy 2 Januari 2027; id-nya ada di `wrangler.jsonc`. Baca isinya dengan
`npm run laporan`. Laporan dibatasi 6 per menit per alamat dan 100 per hari untuk semua pengunjung.

## Rilis 2 Januari 2027 (`perbaikan-rilis`)

Tayang sebagai versi `b32dfa9b-cadd-4b3b-9a43-8f7ec6a990bd`. Versi sebelumnya `388bcbdf-5f93-479d-8c98-ae7765027ea2`, bila perlu kembali.
Halaman statis `public/panduan/` disajikan Cloudflare tanpa akhiran `.html`, sesuai alamat di `public/sitemap.xml`. Daftarkan
sitemap itu di Google Search Console bila ingin lebih cepat ditemukan. Cloudflare menambahkan daftar bot AI yang ditolak di
atas `robots.txt`; mesin pencari tetap diizinkan.

## Catatan rilis pertama: lewat API

**Status: sudah tayang 24 Des 2026** di https://lolosin.cuinc99.dev, mengikuti langkah di bawah.
Tambahan yang ternyata wajib: akun harus punya subdomain workers.dev (dibuat `cuinc99`); alamat
workers.dev untuk `lolosin` tetap dimatikan. Deploy ulang: jangan kirim `migrations` lagi.
Catatan: zona menyisipkan skrip Cloudflare Web Analytics ke HTML; CSP memblokirnya.

Target: https://lolosin.cuinc99.dev, akun Cloudflare pribadi, zona cuinc99.dev. Nama Worker baru: `lolosin`.
Worker lain (`rancang-openbot`) dan record DNS yang ada tidak disentuh.

1. **Sesi unggah aset.** `POST /accounts/{id}/workers/scripts/lolosin/assets-upload-session` dengan
   `{manifest: {"/jalur": {hash, size}}}` untuk semua berkas di `public/` kecuali `_headers`.
   `hash` = 32 heksadesimal pertama dari SHA-256(base64 isi + ekstensi). Jawabannya `jwt` sementara dan `buckets`.
2. **Unggah.** `POST /accounts/{id}/workers/assets/upload?base64=true` (multipart, header `Authorization: Bearer <jwt sesi>`),
   satu bagian per berkas: nama = hash, isi = base64, **Content-Type per berkas** karena itulah yang dipakai saat disajikan:
   - `.html` `text/html; charset=utf-8`, `.css` `text/css; charset=utf-8`, `.js` `text/javascript; charset=utf-8`
   - `.webmanifest` `application/manifest+json`, `.svg` `image/svg+xml`, `.png` `image/png`
   - `.woff2` `font/woff2`, `.txt` `text/plain; charset=utf-8`

   Balasan terakhir (201) berisi **token penyelesaian** (berlaku 1 jam). Bila `buckets` kosong, `jwt` dari langkah 1 sudah menjadi token penyelesaian.
3. **Pasang Worker.** `PUT /accounts/{id}/workers/scripts/lolosin`, multipart `metadata` + `index.js`
   (`worker/index.js`, `application/javascript+module`). Metadata:
   - `main_module: "index.js"`, `compatibility_date: "2026-12-01"`
   - `assets.jwt: <token penyelesaian dari langkah 2>`
   - `assets.config`: `not_found_handling: "404-page"`, `run_worker_first: ["/api/*"]`, `_headers`: isi `public/_headers`
   - `bindings`:
     - `{type: "assets", name: "ASSETS"}`
     - `{type: "ai", name: "AI"}`
     - `{type: "ratelimit", name: "LAJU", namespace_id: "1001", simple: {limit: 6, period: 60}}`
     - `{type: "durable_object_namespace", name: "JATAH", class_name: "Jatah"}`
   - `migrations: {new_tag: "v1", new_sqlite_classes: ["Jatah"]}` (hanya pada pemasangan pertama)
   - `observability: {enabled: false}`
4. **Domain.** `PUT /accounts/{id}/workers/domains` `{hostname: "lolosin.cuinc99.dev", service: "lolosin", zone_id}`.
5. **Verifikasi live:** halaman dan 404, Content-Type dan header keamanan, `POST /api/analisa` dari asal yang sama
   (satu jawaban AI asli), tolak asal lain, peramban desktop dan lebar ponsel.

Yang diunggah hanya `public/` dan `worker/index.js`. Rollback: hapus custom domain lalu Worker `lolosin`.

`namespace_id` 1001 sudah dicek: Worker lain di akun ini tidak punya binding ratelimit.

## Pagar biaya

Paket akun (gratis atau berbayar) tidak bisa dibaca (403), jadi dianggap bisa berbayar:
paling banyak 100 analisis AI per hari (UTC) untuk semua pengunjung, dihitung satu Durable Object.
Tiap analisis mencoba paling banyak 3 model. Bila jatah habis atau penghitung gagal, AI tidak dipanggil
dan peramban memakai analisisnya sendiri.
