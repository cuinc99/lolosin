// Audit sampel acak: soal TWK/TIU dijawab ulang dengan naskah rujukan atau hitungan, tanpa melihat kunci.
// Angkanya menjadi dasar batas bawah akurasi di laporan/akurasi.md.
//   node alat/audit-sampel.mjs siapkan <folder di luar proyek>   mengundi sampel dan menyalin soalnya tanpa kunci
//   node alat/audit-sampel.mjs catat <folder yang sama>          membandingkan jawabannya dengan kunci, lalu menulis laporan/audit-sampel.json
// Undiannya memakai benih tetap, jadi siapa pun bisa mengulanginya dan mendapat soal yang sama.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PENGGANTI } from '../public/js/pengganti.js';
import { SEMUA_PAKET, soalPaket } from '../public/js/bank.js';
import { SUBTES } from '../public/js/skd.js';
import { bacaBank, sidikSoal } from './bank-berkas.mjs';
import { gambarLembar, soalPolos } from './uji-buta/lembar.mjs';

const BENIH = 2027;
const PER_SUBTES = 100;
const PETA = 'laporan/audit-sampel-peta.json';
const HASIL = 'laporan/audit-sampel.json';
// Soal yang penulisnya sendiri kurang yakin, disebut dengan nomor soal lama yang digantikannya. Tidak dihitung dalam sampel acak.
const DIRAGUKAN = [[10, 18], [9, 18], [3, 21], [5, 21], [9, 21], [14, 21], [13, 20], [15, 22], [19, 18], [14, 16], [2, 26], [7, 28], [16, 27],
  [17, 30], [6, 28], [11, 10], [3, 6], [15, 7], [15, 6], [9, 9], [13, 5], [10, 12], [4, 5], [17, 14], [17, 13]];

const [perintah, folder] = process.argv.slice(2);
if (!['siapkan', 'catat'].includes(perintah) || !folder) throw new Error('Pakai: siapkan <folder> atau catat <folder>');
const bank = new Map(bacaBank().map((q) => [q.id, q]));
const H = 'ABCDE';

if (perintah === 'siapkan') {
  let benih = BENIH;
  const acak = () => { benih = (benih * 1664525 + 1013904223) % 4294967296; return benih / 4294967296; };
  const undi = (daftar, jumlah) => { const a = [...daftar]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, jumlah); };
  const aktif = SEMUA_PAKET.flatMap(soalPaket);
  const twk = undi(aktif.filter((id) => id.includes('TWK')), PER_SUBTES);
  const tiu = undi(aktif.filter((id) => id.includes('TIU')), PER_SUBTES);
  const khusus = DIRAGUKAN.map(([paket, lama]) => {
    const k = PENGGANTI.TWK[paket - 1].indexOf(lama);
    return k < 0 ? `P${paket}-TWK-${String(lama).padStart(2, '0')}` : `P${paket}-TWK-${SUBTES.TWK.jumlah + k + 1}`;
  }).filter((id) => !twk.includes(id));
  const berkas = { 'twk-a': twk.slice(0, PER_SUBTES / 2), 'twk-b': twk.slice(PER_SUBTES / 2), tiu, khusus };
  mkdirSync(`${folder}/jawab`, { recursive: true });
  for (const [nama, daftar] of Object.entries(berkas)) {
    const soal = daftar.map((id, i) => ({ n: i + 1, q: bank.get(id) }));
    writeFileSync(`${folder}/${nama}.txt`, `${soal.map(({ n, q }) => (q.figural ? `### ${n}\n(soal gambar, lihat folder ${nama}-gambar)` : soalPolos(n, q))).join('\n\n')}\n`);
    const gambar = soal.filter(({ q }) => q.figural);
    if (gambar.length) await gambarLembar(gambar, `${folder}/${nama}-gambar`);
    console.log(nama, soal.length, `gambar ${gambar.length}`);
  }
  writeFileSync(PETA, `{\n${Object.entries(berkas).map(([k, d]) => `${JSON.stringify(k)}: ${JSON.stringify(d.map((id) => [id, sidikSoal(bank.get(id))]))}`).join(',\n')}\n}\n`);
} else {
  const peta = JSON.parse(readFileSync(PETA, 'utf8'));
  const lama = existsSync(HASIL) ? JSON.parse(readFileSync(HASIL, 'utf8')) : { soal: [], khusus: [] };
  const putusanLama = new Map([...lama.soal, ...lama.khusus].filter((x) => x.catatan).map((x) => [x.id, x]));
  const susun = (nama) => {
    const jawab = new Map(readFileSync(`${folder}/jawab/${nama}.jsonl`, 'utf8').trim().split('\n').map((b) => JSON.parse(b)).map((j) => [j.n, j]));
    return peta[nama].map(([id, sidik], i) => {
      const j = jawab.get(i + 1);
      if (!j) throw new Error(`${nama} nomor ${i + 1} belum dijawab`);
      const cocok = H.indexOf(j.jawab) === bank.get(id).kunci;
      // Putusan yang sudah ditinjau tangan (punya `catatan`) tidak ditimpa.
      const ditinjau = putusanLama.get(id);
      return { id, sidik, jawab: j.jawab, yakin: j.yakin, putusan: ditinjau?.putusan ?? (cocok ? 'benar' : 'selisih'), dasar: j.dasar, ...(j.sumber && { sumber: j.sumber }), ...(j.masalah && { masalah: j.masalah }), ...(ditinjau && { catatan: ditinjau.catatan }) };
    });
  };
  const hasil = { tanggal: new Date().toISOString().slice(0, 10), benih: BENIH, soal: ['twk-a', 'twk-b', 'tiu'].flatMap(susun), khusus: susun('khusus') };
  const baris = (d) => d.map((x) => JSON.stringify(x)).join(',\n');
  writeFileSync(HASIL, `{"tanggal":${JSON.stringify(hasil.tanggal)},"benih":${BENIH},"soal":[\n${baris(hasil.soal)}\n],"khusus":[\n${baris(hasil.khusus)}\n]}\n`);
  for (const k of ['soal', 'khusus']) {
    const beda = hasil[k].filter((x) => x.putusan !== 'benar' || (x.masalah && !x.catatan));
    console.log(k, hasil[k].length, 'benar', hasil[k].filter((x) => x.putusan === 'benar').length);
    for (const x of beda) console.log(' ', x.id, x.putusan, `dijawab ${x.jawab}, kunci ${H[bank.get(x.id).kunci]}`, x.masalah ?? '', '|', x.dasar);
  }
}
