// Analisis hasil tes berbasis aturan. Dihitung dari riwayat saja, penuh di perangkat, tanpa jaringan.
import { SUBTOPIK, URUTAN_SUBTES } from './skd.js';
import { cekAmbang } from './penilaian.js';
import { golongan } from './statistik.js';
import { selisihHari } from './util.js';

/** Patokan detik per soal: 30x45 + 35x75 + 45x40 = 96 menit, menyisakan 4 menit untuk memeriksa. */
export const PATOKAN_DETIK = { TWK: 45, TIU: 75, TKP: 40 };
const TERGESA_DETIK = 8;

const bagi = (a, b) => (b ? a / b : 0);

/** @param {Riwayat} riwayat */
export function analisaAturan(riwayat) {
  const { hasil, formasi, jawaban, detik } = riwayat;
  const ambang = cekAmbang(hasil, formasi);
  const kurang = new Set(ambang.rincian.filter((r) => !r.lolos).map((r) => r.kunci));

  const subtopik = Object.entries(hasil.subtopik).map(([s, t]) => {
    const { subtes } = SUBTOPIK[s];
    const persen = Math.round(bagi(t.nilai, t.maks) * 100);
    const g = golongan(s, persen);
    // Yang didahulukan: poin yang masih bisa diraih, terutama pada subtes yang belum mencapai ambang.
    const mendesak = kurang.has(subtes) || kurang.has('total') ? 2 : 1;
    return { s, subtes, jumlah: t.jumlah, benar: t.benar, nilai: t.nilai, maks: t.maks, persen, detik: Math.round(bagi(t.detik, t.jumlah)), golongan: g, prioritas: (t.maks - t.nilai) * mendesak * (g === 'lemah' ? 1.3 : 1) };
  });
  const pelajari = subtopik
    .filter((x) => x.golongan !== 'kuat' && x.prioritas > 0)
    .sort((a, b) => b.prioritas - a.prioritas)
    .slice(0, 3);

  const kosong = jawaban.filter((j) => j === null).length;
  const tergesa = jawaban.filter((j, i) => j !== null && detik[i] < TERGESA_DETIK).length;
  const lambat = URUTAN_SUBTES.filter((s) => hasil.subtes[s].jumlah && bagi(hasil.subtes[s].detik, hasil.subtes[s].jumlah) > PATOKAN_DETIK[s] * 1.15);
  return { ambang, subtopik, pelajari, kosong, tergesa, lambat, tips: tulisTips({ kosong, tergesa, lambat, jumlah: hasil.jumlah }) };
}

export const sambung = (daftar) =>
  daftar.length < 2 ? daftar.join('') : daftar.length === 2 ? daftar.join(' dan ') : `${daftar.slice(0, -1).join(', ')}, dan ${daftar.at(-1)}`;

function tulisTips({ kosong, tergesa, lambat, jumlah }) {
  const tips = [];
  if (kosong) tips.push(`${kosong} soal tidak dijawab. Jawaban salah tidak mengurangi nilai, jadi isi semua soal walau harus menebak.`);
  if (tergesa >= Math.max(3, jumlah * 0.1)) tips.push(`${tergesa} soal dijawab kurang dari ${TERGESA_DETIK} detik. Baca soal sampai selesai sebelum memilih.`);
  if (lambat.length) tips.push(`Anda agak lama di ${sambung(lambat)}. Bila sebuah soal terasa sulit, lewati dulu dan kembali di akhir.`);
  if (!tips.length) tips.push('Pembagian waktu Anda sudah baik. Pakai sisa waktu untuk memeriksa soal hitungan.');
  return tips;
}

/** Ringkasan statistik untuk dikirim ke /api/analisa. Tidak memuat nama, tulisan, atau isi jawaban. @param {Riwayat} riwayat */
export function ringkasanUntukAi(riwayat, { hariIni, tanggalSkd, lalu = [] }) {
  const a = analisaAturan(riwayat);
  return {
    v: 1,
    formasi: riwayat.formasi,
    hari: Math.min(400, Math.max(0, selisihHari(hariIni, tanggalSkd))),
    jumlah: riwayat.hasil.jumlah,
    total: riwayat.hasil.total,
    ambang: a.ambang.rincian.map((r) => ({ k: r.kunci, nilai: r.nilai, batas: r.ambang })),
    subtopik: a.subtopik.map((x) => ({ s: x.s, jumlah: x.jumlah, nilai: x.nilai, detik: Math.min(600, x.detik) })),
    kosong: a.kosong,
    tergesa: a.tergesa,
    menit: Math.min(200, Math.round((riwayat.selesai - riwayat.mulai) / 60000)),
    habis: riwayat.habis,
    lalu: lalu.filter((r) => r.hasil.jumlah === riwayat.hasil.jumlah).slice(-4).map((r) => r.hasil.total),
  };
}
