// Analisa berbasis aturan. Berjalan penuh di peramban, tanpa jaringan.
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, FORMASI } from './skd.js';
import { cekAmbang, hasilSoal, perluUlang } from './penilaian.js';
import { selisihHari, tambahHari } from './util.js';

/** Patokan detik per soal: 30x45 + 35x75 + 45x40 = 96 menit, menyisakan 4 menit untuk memeriksa. */
export const PATOKAN_DETIK = { TWK: 45, TIU: 75, TKP: 40 };
// Batas "kuat" dan "lemah" dalam persen nilai. TKP lebih tinggi karena ambangnya 166/225 = 74%.
const BATAS = { TWK: [50, 70], TIU: [50, 70], TKP: [76, 86] };
export const MAKS_HARI_RENCANA = 45;

const bagi = (a, b) => (b ? a / b : 0);

/** Fungsi sebaran normal baku (hampiran Zelen dan Severo). */
export function normal(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const p = 0.3989423 * Math.exp((-z * z) / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/**
 * Perkiraan kasar peluang mencapai ambang batas bila tes setara diulang hari ini.
 * Tiap subtes dianggap menyebar normal di sekitar persentase nilai sekarang, ditambah
 * ketidakpastian karena sampelnya hanya satu tes. Tidak memperhitungkan pesaing.
 */
export function peluangAmbang(hasil, poinTkp, formasi) {
  const aturan = FORMASI[formasi]?.ambang;
  if (!aturan) return null;
  const sebaran = {};
  for (const s of URUTAN_SUBTES) {
    const { jumlah: n, nilai } = hasil.subtes[s];
    if (!n) return null;
    const N = SUBTES[s].jumlah;
    let rata, ragam;
    if (s === 'TKP') {
      const m = nilai / n;
      ragam = Math.max(0.4, bagi(poinTkp.reduce((a, p) => a + (p - m) ** 2, 0), n));
      rata = m;
    } else {
      const p = (nilai / 5 + 1) / (n + 2);
      rata = 5 * p;
      ragam = 25 * p * (1 - p);
    }
    sebaran[s] = { rata: rata * N, ragam: ragam * N + (ragam * N * N) / n };
  }
  sebaran.total = {
    rata: URUTAN_SUBTES.reduce((a, s) => a + sebaran[s].rata, 0),
    ragam: URUTAN_SUBTES.reduce((a, s) => a + sebaran[s].ragam, 0),
  };
  const p = Object.entries(aturan).map(([k, batas]) => {
    const langkah = k === 'TWK' || k === 'TIU' ? 2.5 : 0.5;
    return normal((sebaran[k].rata - (batas - langkah)) / Math.sqrt(sebaran[k].ragam));
  });
  const kali = p.reduce((a, b) => a * b, 1);
  // Syarat kumulatif dan TIU saling berkaitan: nilai sebenarnya di antara hasil kali dan minimum.
  const gabungan = aturan.total ? Math.sqrt(kali * Math.min(...p)) : kali;
  return Math.min(95, Math.max(5, Math.round((gabungan * 100) / 5) * 5));
}

const golongan = (subtes, persen) => (persen >= BATAS[subtes][1] ? 'kuat' : persen < BATAS[subtes][0] ? 'lemah' : 'cukup');

/**
 * @param {object} p
 * @param {Riwayat} p.riwayat  satu catatan riwayat (keluaran tutupSesi)
 * @param {Map<string, Soal>} p.peta        id soal -> soal
 * @param {Riwayat[]} [p.lalu] riwayat sebelumnya, urut lama ke baru
 * @param {string} p.hariIni
 * @param {string} p.tanggalSkd
 */
export function analisaAturan({ riwayat, peta, lalu = [], hariIni, tanggalSkd }) {
  const { hasil, formasi, jawaban, detik } = riwayat;
  const soal = riwayat.soal.map((id) => peta.get(id));
  const ambang = cekAmbang(hasil, formasi);
  const kurang = new Set(ambang.rincian.filter((r) => !r.lolos).map((r) => r.kunci));

  const subtopik = Object.entries(hasil.subtopik).map(([s, t]) => {
    const { subtes } = SUBTOPIK[s];
    const persen = Math.round(bagi(t.nilai, t.maks) * 100);
    const hilang = t.maks - t.nilai;
    const mendesak = kurang.has(subtes) || kurang.has('total') ? 2 : 1;
    const g = golongan(subtes, persen);
    return {
      s,
      subtes,
      jumlah: t.jumlah,
      benar: t.benar,
      nilai: t.nilai,
      maks: t.maks,
      persen,
      detik: Math.round(bagi(t.detik, t.jumlah)),
      golongan: g,
      prioritas: Math.round(hilang * mendesak * (g === 'lemah' ? 1.3 : 1) * 10) / 10,
    };
  });
  const urut = [...subtopik].sort((a, b) => b.prioritas - a.prioritas);
  const kekuatan = subtopik.filter((x) => x.golongan === 'kuat').sort((a, b) => b.persen - a.persen).slice(0, 5).map((x) => x.s);
  let kelemahan = urut.filter((x) => x.golongan === 'lemah').slice(0, 6).map((x) => x.s);
  if (!kelemahan.length) kelemahan = urut.filter((x) => x.golongan === 'cukup' && x.prioritas > 0).slice(0, 3).map((x) => x.s);

  // ---- waktu ----
  const terpakai = Math.round((riwayat.selesai - riwayat.mulai) / 1000);
  const perSubtes = {};
  for (const s of URUTAN_SUBTES) {
    const t = hasil.subtes[s];
    if (t.jumlah) perSubtes[s] = { rata: Math.round(t.detik / t.jumlah), patokan: PATOKAN_DETIK[s] };
  }
  const lama = detik
    .map((d, i) => ({ i, d }))
    .filter(({ i, d }) => soal[i] && d > PATOKAN_DETIK[soal[i].subtes] * 2)
    .sort((a, b) => b.d - a.d)
    .slice(0, 5)
    .map(({ i, d }) => ({ nomor: i + 1, detik: d, tepat: hasilSoal(soal[i], jawaban[i]) === 'benar' }));
  const tergesa = soal.filter((q, i) => q && jawaban[i] !== null && detik[i] < 8 && perluUlang(q, jawaban[i])).length;
  const kosong = jawaban.filter((j) => j === null).length;
  const ragu = riwayat.ragu.filter((i) => soal[i]);
  const raguTepat = ragu.filter((i) => hasilSoal(soal[i], jawaban[i]) === 'benar').length;
  const waktu = { terpakai, durasi: Math.round(riwayat.durasi / 1000), perSubtes, lama, tergesa, kosong, ragu: ragu.length, raguTepat, habis: riwayat.habis };

  // ---- peluang ----
  const poinTkp = soal.flatMap((q, i) => (q?.subtes === 'TKP' ? [jawaban[i] === null ? 0 : q.bobot[jawaban[i]]] : []));
  const angka = peluangAmbang(hasil, poinTkp, formasi);
  const peluang = { persen: angka, tingkat: tingkatPeluang(angka) };

  const sebelum = lalu.filter((r) => r.hasil.jumlah === hasil.jumlah).at(-1);
  const tren = sebelum ? { total: hasil.total - sebelum.hasil.total } : null;

  return {
    v: 1,
    sumber: 'aturan',
    formasi,
    hasil: { total: hasil.total, maks: hasil.maks, jumlah: hasil.jumlah },
    lolos: ambang.lolos,
    perkiraan: ambang.perkiraan,
    ambang: ambang.rincian,
    subtopik,
    kekuatan,
    kelemahan,
    waktu,
    peluang,
    tren,
    ringkasan: tulisRingkasan({ ambang, kelemahan, kekuatan, peluang, tren, hasil }),
    saranWaktu: tulisSaranWaktu(waktu),
    rencana: buatRencana({ prioritas: urut, hariIni, tanggalSkd }),
    ai: null,
  };
}

const tingkatPeluang = (p) => (p === null ? 'tidak-dihitung' : p >= 75 ? 'besar' : p >= 40 ? 'sedang' : 'kecil');
const nama = (s) => SUBTOPIK[s].nama;
export const sambung = (daftar) =>
  daftar.length < 2 ? daftar.join('') : daftar.length === 2 ? daftar.join(' dan ') : `${daftar.slice(0, -1).join(', ')}, dan ${daftar.at(-1)}`;
const namaKunci = (k) => (k === 'total' ? 'nilai kumulatif' : k);

function soalLagi(r) {
  if (r.kunci === 'TKP' || r.kunci === 'total') return `${-r.selisih} poin`;
  return `${-r.selisih} poin (${Math.ceil(-r.selisih / 5)} soal benar lagi)`;
}

function tulisRingkasan({ ambang, kelemahan, kekuatan, peluang, tren, hasil }) {
  const k = [];
  const kira = ambang.perkiraan ? ' menurut perkiraan proporsional' : '';
  if (ambang.lolos === null) {
    k.push(`Nilai total Anda ${hasil.total} dari ${hasil.maks}. Kebutuhan olahragawan berprestasi tidak memiliki angka ambang tetap, jadi bandingkan dengan percobaan Anda sebelumnya.`);
  } else if (ambang.lolos) {
    const tipis = [...ambang.rincian].sort((a, b) => a.selisih / a.maks - b.selisih / b.maks)[0];
    k.push(`Semua ambang batas tercapai${kira}. Jarak paling tipis ada di ${namaKunci(tipis.kunci)}, yaitu ${tipis.selisih} poin di atas ambang.`);
  } else {
    const gagal = ambang.rincian.filter((r) => !r.lolos);
    k.push(`Ambang batas belum tercapai${kira}. Yang kurang: ${sambung(gagal.map((r) => `${namaKunci(r.kunci)} ${soalLagi(r)}`))}.`);
  }
  if (kelemahan.length) k.push(`Tambahan nilai terbesar bisa datang dari ${sambung(kelemahan.slice(0, 3).map(nama))}.`);
  if (kekuatan.length) k.push(`Pertahankan ${sambung(kekuatan.slice(0, 2).map(nama))}.`);
  if (tren && tren.total !== 0) k.push(`Dibanding tes setara sebelumnya, total Anda ${tren.total > 0 ? 'naik' : 'turun'} ${Math.abs(tren.total)} poin.`);
  if (peluang.persen !== null) k.push(`Bila tes setara diulang hari ini, peluang mencapai ambang batas tergolong ${peluang.tingkat}.`);
  return k.join(' ');
}

function tulisSaranWaktu(w) {
  const saran = [];
  const lambat = Object.entries(w.perSubtes).filter(([, t]) => t.rata > t.patokan * 1.15);
  if (w.kosong) {
    saran.push(`${w.kosong} soal kosong. Tidak ada pengurangan nilai untuk jawaban salah, jadi isi semua soal sebelum waktu habis.`);
  }
  if (lambat.length) {
    saran.push(`${sambung(lambat.map(([s, t]) => `${s} rata-rata ${t.rata} detik per soal (patokan ${t.patokan} detik)`))}. Lewati soal yang belum terpecahkan setelah dua kali patokan, lalu kembali lagi di akhir.`);
  }
  if (w.tergesa >= 3) saran.push(`${w.tergesa} soal dijawab kurang dari 8 detik dan nilainya rendah. Baca pertanyaan sampai selesai sebelum memilih.`);
  if (w.ragu >= 3) {
    saran.push(w.raguTepat / w.ragu >= 0.6
      ? `${w.raguTepat} dari ${w.ragu} jawaban yang Anda tandai ragu ternyata tepat. Ubah jawaban hanya bila menemukan alasan yang jelas.`
      : `Hanya ${w.raguTepat} dari ${w.ragu} jawaban ragu yang tepat. Materi pada soal-soal itu perlu dibaca ulang.`);
  }
  if (!saran.length) saran.push('Pembagian waktu Anda sudah sesuai patokan. Pakai sisa waktu untuk memeriksa soal hitungan.');
  return saran;
}

/**
 * Menyusun rencana harian dari besok sampai sehari sebelum SKD (paling banyak 45 hari).
 * Siklus tujuh hari: lima hari fokus, satu hari ulangan dan tes kilat, satu hari simulasi penuh.
 * @param {object} p
 * @param {{s: string, prioritas: number}[]} p.prioritas subtopik, paling penting lebih dulu
 * @param {string} p.hariIni
 * @param {string} p.tanggalSkd
 */
export function buatRencana({ prioritas, hariIni, tanggalSkd }) {
  const jarak = selisihHari(hariIni, tanggalSkd);
  const lewat = jarak <= 0;
  const jumlah = lewat ? 14 : Math.min(jarak - 1, MAKS_HARI_RENCANA);
  const calon = prioritas.filter((x) => x.prioritas > 0).slice(0, 10);
  const daftar = calon.length ? calon : prioritas.slice(0, 4).map((x) => ({ ...x, prioritas: 1 }));
  const totalBobot = daftar.reduce((a, x) => a + x.prioritas, 0) || 1;
  const kredit = Object.fromEntries(daftar.map((x) => [x.s, 0]));
  const pilih = (hindari) => {
    for (const x of daftar) kredit[x.s] += x.prioritas / totalBobot;
    const boleh = daftar.filter((x) => x.s !== hindari);
    const p = (boleh.length ? boleh : daftar).reduce((a, x) => (kredit[x.s] > kredit[a.s] + 1e-9 ? x : a));
    kredit[p.s] -= 1;
    return p.s;
  };

  const rencana = [];
  for (let i = 0; i < jumlah; i++) {
    const tanggal = tambahHari(hariIni, i + 1);
    const sisa = lewat ? 99 : jarak - 2 - i; // hari rencana yang tersisa sesudahnya; 0 = H-1
    let jenis, tugas;
    if (sisa === 0) {
      jenis = 'Persiapan akhir';
      tugas = [
        t('Siapkan KTP, kartu peserta ujian, pensil kayu, dan pakaian sesuai ketentuan instansi', 20),
        t('Periksa lokasi, sesi, dan waktu tempuh. Targetkan tiba lebih dari 60 menit sebelum sesi', 10),
        t('Ulangi soal jatuh tempo secukupnya, lalu istirahat lebih awal', 15, { jenis: 'ulang' }),
      ];
    } else if (sisa === 1) {
      jenis = 'Penyegaran';
      tugas = [t('Ulangi soal dari bank kesalahan', 20, { jenis: 'ulang' }), t('Baca lagi materi ringkas yang masih terasa lemah', 25, { jenis: 'materi' })];
    } else if (i % 7 === 6) {
      jenis = 'Simulasi penuh';
      tugas = [t('Kerjakan simulasi 110 soal sekali duduk tanpa jeda', 100, { jenis: 'simulasi' }), t('Baca pembahasan soal yang salah dan ragu', 30, { jenis: 'riwayat' })];
    } else if (i % 7 === 3) {
      jenis = 'Ulangan';
      tugas = [t('Ulangi soal yang jatuh tempo', 15, { jenis: 'ulang' }), t('Kerjakan tes kilat 22 soal dalam 20 menit', 20, { jenis: 'kilat' })];
    } else {
      const a = pilih();
      const b = pilih(a);
      jenis = 'Fokus';
      tugas = [
        t(`Baca materi ringkas ${nama(a)}`, 10, { jenis: 'materi', subtopik: a }),
        t(`Latihan ${nama(a)}, 10 soal`, 15, { jenis: 'latihan', subtopik: a }),
        ...(b !== a ? [t(`Latihan ${nama(b)}, 10 soal`, 15, { jenis: 'latihan', subtopik: b })] : []),
        t('Ulangi soal yang jatuh tempo', 10, { jenis: 'ulang' }),
      ];
    }
    rencana.push({ tanggal, jenis, tugas });
  }
  return rencana;
}

const t = (teks, menit, aksi = null) => ({ teks, menit, aksi });

/**
 * Menggabungkan jawaban AI ke analisa. Angka tetap berasal dari perhitungan peramban;
 * AI hanya memberi narasi, saran per subtopik, dan urutan fokus untuk rencana harian.
 */
export function gabungAi(analisa, ai, { hariIni, tanggalSkd, susunUlang = true }) {
  const hasil = { ...analisa, sumber: 'ai', ai };
  if (susunUlang && ai.fokus.length) {
    const urutan = new Map(ai.fokus.map((f, i) => [f.s, ai.fokus.length - i]));
    const prioritas = analisa.subtopik
      .map((x) => ({ s: x.s, prioritas: x.prioritas * (1 + (urutan.get(x.s) || 0) / ai.fokus.length) }))
      .sort((a, b) => b.prioritas - a.prioritas);
    hasil.rencana = buatRencana({ prioritas, hariIni, tanggalSkd });
  }
  return hasil;
}

/** Ringkasan statistik untuk dikirim ke /api/analisa. Tidak memuat nama, tulisan, atau isi jawaban. */
export function ringkasanUntukAi(analisa, { hariIni, tanggalSkd, lalu = [] }) {
  return {
    v: 1,
    formasi: analisa.formasi,
    hari: Math.min(400, Math.max(0, selisihHari(hariIni, tanggalSkd))),
    jumlah: analisa.hasil.jumlah,
    total: analisa.hasil.total,
    ambang: analisa.ambang.map((r) => ({ k: r.kunci, nilai: r.nilai, batas: r.ambang })),
    subtopik: analisa.subtopik.map((x) => ({ s: x.s, jumlah: x.jumlah, nilai: x.nilai, detik: Math.min(600, x.detik) })),
    kosong: analisa.waktu.kosong,
    tergesa: analisa.waktu.tergesa,
    menit: Math.min(200, Math.round(analisa.waktu.terpakai / 60)),
    habis: analisa.waktu.habis,
    lalu: lalu.filter((r) => r.hasil.jumlah === analisa.hasil.jumlah).slice(-4).map((r) => r.hasil.total),
  };
}
