// Jalankan dari akar proyek: menggabungkan uraian non-hitungan dari bahan-soal/uraian-semua ke bank soal.
// Tiap baris: {"id": "...", "uraian": {inti, langkah, alasan}}.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { SEMUA_PAKET, namaBerkas } from '../public/js/bank.js';
import { URUTAN_SUBTES } from '../public/js/skd.js';

let jumlah = 0;
for (const paket of SEMUA_PAKET) {
  for (const subtes of URUTAN_SUBTES) {
    const sumber = `bahan-soal/uraian-semua/p${String(paket).padStart(2, '0')}-${subtes.toLowerCase()}.jsonl`;
    if (!existsSync(sumber)) continue;
    const bahan = new Map(readFileSync(sumber, 'utf8').trim().split('\n').map((b) => JSON.parse(b)).map((b) => [b.id, b.uraian]));
    const berkas = `public/soal/${namaBerkas(paket, subtes)}`;
    const soal = JSON.parse(readFileSync(berkas, 'utf8'));
    for (const q of soal) {
      if (!bahan.has(q.id)) continue;
      const { inti, langkah, alasan } = bahan.get(q.id);
      q.uraian = { inti, langkah, alasan };
      bahan.delete(q.id);
      jumlah += 1;
    }
    assert.equal(bahan.size, 0, sumber + ': ada id yang tidak dikenal');
    writeFileSync(berkas, `[\n${soal.map((q) => JSON.stringify(q)).join(',\n')}\n]\n`);
  }
}
console.log(jumlah + ' uraian digabung');
