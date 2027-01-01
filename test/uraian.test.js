import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEMUA_PAKET, namaBerkas } from '../public/js/bank.js';
import { subtopikId, URUTAN_SUBTES } from '../public/js/skd.js';

const bank = SEMUA_PAKET.flatMap((p) => JSON.parse(readFileSync('public/soal/' + namaBerkas(p, 'TIU'), 'utf8')));
const HITUNGAN = ['berhitung', 'deret', 'perbandingan', 'cerita'];
const soal = bank.filter((q) => HITUNGAN.includes(subtopikId(q.id)));
const dekat = (a, b) => Math.abs(a - b) < 1e-9;

// Hanya hitung ekspresi angka. Tiap token harus habis dibaca, tanpa menjalankan kode dari bank.
function nilai(teks) {
  const sumber = teks.replace(/(\d+) (\d+\/\d+)/g, '($1+$2)')
    .replace(/\d+\/\d+/g, '($&)')
    .replace(/\.(?=\d{3}\b)/g, '').replaceAll(',', '.')
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (p) => '^' + [...p].map((c) => c === '⁻' ? '−' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''))
    .replaceAll(' ', '');
  const token = sumber.match(/\d+(?:\.\d+)?|./g);
  let i = 0;
  function faktor() {
    const t = token[i++];
    if (t === '−') return -faktor();
    let a;
    if (t === '(') {
      a = jumlah();
      assert.equal(token[i++], ')', teks);
    } else if (t === '√' || t === '∛') {
      const b = faktor();
      a = t === '√' ? Math.sqrt(b) : Math.cbrt(b);
    } else {
      a = Number(t);
    }
    if (token[i] === '^') {
      i++;
      a **= faktor();
    }
    if (token[i] === '%') {
      i++;
      a /= 100;
    }
    return a;
  }
  function kali() {
    let a = faktor();
    while (['×', ':', '/'].includes(token[i])) {
      const op = token[i++];
      const b = faktor();
      a = op === '×' ? a * b : a / b;
    }
    return a;
  }
  function jumlah() {
    let a = kali();
    while (['+', '−'].includes(token[i])) {
      const op = token[i++];
      const b = kali();
      a = op === '+' ? a + b : a - b;
    }
    return a;
  }
  const hasil = jumlah();
  assert.ok(i === token.length && Number.isFinite(hasil), teks);
  return hasil;
}

test('320 uraian hitungan lengkap dengan bentuknya', () => {
  assert.equal(soal.length, 320);
  for (const q of soal) {
    const topik = subtopikId(q.id);
    const { inti, langkah, jebakan, keliru, pola, banding } = q.uraian;
    const teks = (s) => typeof s === 'string' && s.trim().length > 0;
    assert.ok(teks(inti) && langkah.length >= 2 && langkah.length <= 5, q.id);
    for (const l of langkah) {
      assert.ok(teks(l.judul) && teks(l.jelas) && Array.isArray(l.hitung) && l.hitung.every(teks), q.id);
    }
    assert.ok(jebakan === undefined || teks(jebakan));
    for (const [i, alasan] of Object.entries(keliru ?? {})) {
      assert.ok(/^[0-4]$/.test(i) && Number(i) !== q.kunci && teks(alasan), q.id);
    }
    assert.equal(Boolean(pola), topik === 'deret');
    assert.equal(Boolean(banding), topik === 'perbandingan');
    if (banding) assert.ok(teks(banding.p) && teks(banding.q) && banding.nama.length === 2);
  }
});

test('setiap persamaan angka dihitung ulang', (t) => {
  let diperiksa = 0;
  let dilewati = 0;
  for (const q of soal) {
    for (const baris of q.uraian.langkah.flatMap((l) => l.hitung)) {
      if (!baris.includes('=')) {
        dilewati++;
        continue;
      }
      const [awal, ...lain] = baris.split('=').map(nilai);
      assert.ok(lain.every((x) => dekat(x, awal)), q.id + ' ' + baris);
      diperiksa++;
    }
  }
  t.diagnostic(diperiksa + ' baris diperiksa, ' + dilewati + ' dilewati');
});

const hasil = (l) => l.hitung.map((b) => nilai(b.split('=').at(-1)));

test('hasil akhir berhitung dan cerita sesuai pilihan, termasuk satuan waktu', () => {
  for (const q of soal.filter((q) => ['berhitung', 'cerita'].includes(subtopikId(q.id)))) {
    const akhir = hasil(q.uraian.langkah.at(-1));
    const jawaban = q.opsi[q.kunci];
    if (jawaban.startsWith('Pukul')) {
      const [jam, menit] = jawaban.slice(6).split('.').map(Number);
      assert.equal(akhir.at(-1), jam * 60 + menit, q.id);
    } else if (jawaban.includes('jam') && jawaban.includes('menit')) {
      const [jam, menit] = jawaban.match(/\d+/g).map(Number);
      assert.ok(dekat(akhir[0], jam + menit / 60) && akhir[1] === menit, q.id);
    } else {
      const angka = jawaban.replace(/^Rp/, '').replace(/ [A-Za-z].*$/, '');
      assert.ok(dekat(akhir.at(-1), nilai(angka)), q.id + ' ' + jawaban);
    }
  }
});

test('setiap lompatan deret dan jawaban dalam urutan posisi', (t) => {
  let jumlah = 0;
  for (const q of soal.filter((q) => q.uraian.pola)) {
    const { pola, langkah } = q.uraian;
    const awal = q.teks.split('\n')[0].split(', ');
    const kotak = pola.flatMap((b) => b.kotak).sort((a, b) => a.posisi - b.posisi);
    assert.deepEqual(kotak.map((k) => k.kosong ? '?' : k.nilai), awal.map((v) => v === '…' ? '?' : v), q.id);
    const isi = kotak.map((k) => nilai(k.nilai));
    const akhir = hasil(langkah.at(-1));
    const dicari = kotak.filter((k) => k.kosong).map((k) => nilai(k.nilai));
    assert.deepEqual(dicari, q.opsi[q.kunci].split(' dan ').map(nilai), q.id);
    assert.deepEqual(dicari, akhir.slice(-dicari.length), q.id);
    for (const baris of pola) {
      assert.equal(baris.lompatan.length + 1, baris.kotak.length);
      baris.lompatan.forEach((op, i) => {
        const j = baris.kotak[i + 1].posisi - 1;
        const dari = baris.kotak[i].nilai;
        if (op === 'awal') {
          assert.ok((j < 3 && q.id === 'P4-TIU-19') || (j === 1 && q.id === 'P3-TIU-20'));
          return;
        }
        const hitung = op === 'jumlah2' ? isi[j - 2] + isi[j - 1]
          : op === 'jumlah3' ? isi[j - 3] + isi[j - 2] + isi[j - 1]
            : nilai('(' + dari + ')' + op);
        assert.ok(dekat(hitung, isi[j]), q.id + ' ' + dari + ' ' + op);
        jumlah++;
      });
    }
  }
  t.diagnostic(jumlah + ' lompatan diperiksa');
});

test('nilai perbandingan mencapai hubungan pada kunci', () => {
  for (const q of soal.filter((q) => q.uraian.banding)) {
    const { banding: { p, q: kanan, nama }, langkah } = q.uraian;
    const kunci = q.opsi[q.kunci];
    const [x, y] = nama;
    assert.ok(kunci.includes(x) && kunci.includes(y), q.id);
    const angka = langkah.flatMap(hasil);
    const akhir = hasil(langkah.at(-1));
    if (p === '?') {
      assert.match(kunci, /tidak dapat ditentukan/);
      const contoh = {
        'P1-TIU-24': [[2, angka[0]], [8, akhir[0]]],
        'P3-TIU-24': [[angka[0], angka[1]], akhir],
        'P7-TIU-23': [[angka[1], 96], [akhir[0], 96]],
        'P7-TIU-24': [[angka[0], -1], [akhir[0], 0.5]],
        'P11-TIU-23': [[angka[0], 7], [akhir[0], 7]],
        'P12-TIU-25': [angka.slice(0, 2), [akhir[1], akhir[0]]],
        'P13-TIU-25': [angka.slice(0, 2), akhir],
        'P15-TIU-24': [[akhir[0], 50], [akhir[1], 50]],
      };
      const [[a, b], [c, d]] = contoh[q.id];
      assert.notEqual(Math.sign(a - b), Math.sign(c - d), q.id);
      continue;
    }
    // Untuk nilai yang bergantung pada variabel, gunakan contoh yang memenuhi syarat.
    const contoh = {
      'P3-TIU-23': [0, akhir.at(-1)],
      'P12-TIU-23': [angka[0], akhir.at(-1)],
      'P19-TIU-23': [angka[0] + 1, 0.5 + akhir.at(-1)],
      'P19-TIU-25': akhir,
    };
    const baca = (s) => nilai(s.replace(/ (bagian|jam per 240 km|harga awal)$/, ''));
    const [a, b] = contoh[q.id] ?? [baca(p), baca(kanan)];
    if (!contoh[q.id]) {
      for (const v of [a, b]) {
        assert.ok(angka.some((n) => dekat(n, v)) || q.teks.includes(v.toLocaleString('id-ID')), q.id + ' ' + v);
      }
    }
    const relasi = kunci.replaceAll(x, '(' + String(a).replace('-', '−').replace('.', ',') + ')')
      .replaceAll(y, '(' + String(b).replace('-', '−').replace('.', ',') + ')').replaceAll(/(\d)\(/g, '$1×(');
    const [kiri, kananUji] = relasi.split(/ [=<>] /).map(nilai);
    const cocok = kunci.includes('>') ? kiri > kananUji : kunci.includes('<') ? kiri < kananUji : dekat(kiri, kananUji);
    assert.ok(cocok, q.id + ' ' + kunci);
  }
});

test('semua 2.200 soal punya uraian; selain hitungan punya alasan untuk kelima pilihan', () => {
  const semua = SEMUA_PAKET.flatMap((p) => URUTAN_SUBTES.flatMap((s) =>
    JSON.parse(readFileSync('public/soal/' + namaBerkas(p, s), 'utf8'))));
  assert.equal(semua.length, 2200);
  const isi = (t, maks) => typeof t === 'string' && t.trim().length > 0 && t.length <= maks;
  const salah = [];
  for (const q of semua) {
    const u = q.uraian;
    const hitungan = HITUNGAN.includes(subtopikId(q.id));
    const sah = u && isi(u.inti, 160) && u.langkah.length >= 1 && u.langkah.length <= 6
      && u.langkah.every((l) => isi(l.judul, 60) && isi(l.jelas, 320) && Array.isArray(l.hitung) && l.hitung.every((b) => isi(b, 200)))
      && (hitungan || (Object.keys(u.alasan ?? {}).join() === '0,1,2,3,4' && Object.values(u.alasan).every((a) => isi(a, 260))
        // Huruf pilihan tidak disebut: alasan ditampilkan bersama hurufnya sendiri.
        && !/\b(opsi|pilihan|jawaban) [A-E]\b/.test(JSON.stringify(u))));
    if (!sah) salah.push(q.id);
  }
  assert.deepEqual(salah, []);
});
