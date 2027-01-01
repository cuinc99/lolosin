import test from 'node:test';
import assert from 'node:assert/strict';
import { validasi } from '../alat/validasi-bank.mjs';
import { bacaBank } from '../alat/bank-berkas.mjs';

const bank = bacaBank();
/** Merusak satu soal, lalu mengembalikan galat yang ditemukan. */
function rusak(id, ubah) {
  const salinan = bank.map((q) => (q.id === id ? structuredClone(q) : q));
  ubah(salinan.find((q) => q.id === id), salinan);
  return validasi(salinan).galat.join('\n');
}

test('bank soal yang ada lolos tanpa galat', () => {
  assert.deepEqual(validasi(bank).galat, []);
});

test('validator menemukan kerusakan yang pernah atau bisa terjadi', () => {
  assert.match(rusak('P19-TWK-25', (q) => { q.opsi[0] = '[Link]'; }), /sisa format/);
  assert.match(rusak('P1-TWK-04', (q) => { q.opsi[1] = q.opsi[0]; }), /lima pilihan/);
  assert.match(rusak('P1-TKP-10', (q) => { q.bobot = [5, 5, 3, 2, 1]; }), /poin harus/);
  assert.match(rusak('P2-TIU-14', (q) => { q.kunci = (q.kunci + 1) % 5; }), /tidak rata/);
  assert.match(rusak('P2-TIU-14', (q) => { q.uraian.langkah[0].hitung[0] = '2 + 2 = 5'; }), /tidak sama/);
  assert.match(rusak('P2-TIU-14', (q) => { delete q.uraian.alasan[3]; }), /punya alasan/);
  assert.match(rusak('P2-TWK-14', (q) => { delete q.rujukan; }), /rujukan/);
  assert.match(rusak('P3-TKP-20', (q, semua) => { q.teks = semua.find((x) => x.id === 'P3-TKP-21').teks; }), /pokok soal/);
  assert.match(rusak('P5-TWK-02', (q, semua) => { semua.splice(semua.indexOf(q), 1); }), /id harus urut/);
});
