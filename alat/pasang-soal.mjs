// Memasang soal pengganti: node alat/pasang-soal.mjs berkas.jsonl [berkas lain…]
// Tiap baris: soal tanpa `id`, dengan `ganti` = id soal yang digantikan. Soal lama tetap tersimpan.
// Jawaban terbaik ditaruh di huruf yang sama dengan soal lama, jadi sebaran kunci tiap paket tidak berubah.
// `urutTetap: true` mempertahankan urutan pilihan (untuk pilihan baku); kuncinya harus sudah sehuruf.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { JUMLAH_PAKET, SUBTES, URUTAN_SUBTES, nomorAktif, susunId, uraiId } from '../public/js/skd.js';
import { PENGGANTI } from '../public/js/pengganti.js';
import { bacaBank, tulisBank } from './bank-berkas.mjs';

/** Acak yang selalu sama untuk teks yang sama, supaya hasilnya bisa diulang. */
function pengacak(teks) {
  let h = 2166136261;
  for (const c of teks) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 2 ** 32;
  };
}

const terbaik = (q) => (q.bobot ? q.bobot.indexOf(5) : q.kunci);

function atur(baru, lama) {
  const { ganti, urutTetap, uraian, ...isi } = baru;
  const tujuan = terbaik(lama);
  const asal = terbaik(baru);
  let urutan = [0, 1, 2, 3, 4];
  if (urutTetap) {
    assert.equal(asal, tujuan, `${ganti}: urutan tetap, tetapi kuncinya tidak sehuruf dengan soal lama`);
  } else {
    const acak = pengacak(ganti);
    const sisa = urutan.filter((i) => i !== asal);
    for (let i = sisa.length - 1; i > 0; i--) {
      const j = Math.floor(acak() * (i + 1));
      [sisa[i], sisa[j]] = [sisa[j], sisa[i]];
    }
    sisa.splice(tujuan, 0, asal);
    urutan = sisa;
  }
  const { tingkat, teks, tabel, opsi, kunci, bobot, pembahasan, rujukan } = isi;
  return {
    tingkat, teks,
    ...(tabel && { tabel }),
    opsi: urutan.map((i) => opsi[i].trim()),
    ...(bobot ? { bobot: urutan.map((i) => bobot[i]) } : { kunci: urutan.indexOf(kunci) }),
    pembahasan,
    ...(rujukan && { rujukan }),
    uraian: { ...uraian, alasan: Object.fromEntries(urutan.map((i, baru) => [baru, uraian.alasan[i]])) },
  };
}

const masuk = process.argv.slice(2).flatMap((b) => readFileSync(b, 'utf8').trim().split('\n').map((x) => JSON.parse(x)));
assert.ok(masuk.length, 'Sebutkan berkas .jsonl yang akan dipasang.');
const bank = bacaBank();
const lama = new Map(bank.map((q) => [q.id, q]));
const daftar = structuredClone(PENGGANTI);
for (const s of URUTAN_SUBTES) for (let p = 0; p < JUMLAH_PAKET; p++) daftar[s][p] ??= [];

const urut = masuk.map((q) => ({ q, ...uraiId(q.ganti) })).sort((a, b) => a.paket - b.paket || a.nomor - b.nomor);
for (const { q, paket, subtes, nomor } of urut) {
  assert.ok(lama.has(q.ganti), `${q.ganti} tidak ada`);
  assert.ok(nomor <= SUBTES[subtes].jumlah, `${q.ganti} sudah soal pengganti. Sunting soal itu langsung.`);
  assert.ok(nomorAktif(paket, subtes).includes(nomor) && !daftar[subtes][paket - 1].includes(nomor), `${q.ganti} sudah digantikan`);
  daftar[subtes][paket - 1].push(nomor);
  const id = susunId(paket, subtes, SUBTES[subtes].jumlah + daftar[subtes][paket - 1].length);
  bank.push({ id, paket, subtes, subtopik: lama.get(q.ganti).subtopik, ...atur(q, lama.get(q.ganti)) });
}
tulisBank(bank);

const sumber = readFileSync('public/js/pengganti.js', 'utf8');
const isi = URUTAN_SUBTES.map((s) => `  ${s}: [\n${daftar[s].map((n) => `    [${n.join(', ')}],\n`).join('')}  ],\n`).join('');
writeFileSync('public/js/pengganti.js', sumber.replace(/export const PENGGANTI = \{[\s\S]*\};/, `export const PENGGANTI = {\n${isi}};`));
console.log(`${masuk.length} soal dipasang. Jalankan \`npm run hitung\`, \`npm run versi\`, lalu \`npm run cek\`.`);
