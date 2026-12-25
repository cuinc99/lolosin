// Komponen yang dipakai beberapa halaman: peta soal, ambang batas, dan Catatan Belajar.
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, FORMASI } from '../skd.js';
import { hasilSoal, poinSoal, selisihTarget } from '../penilaian.js';
import { h, tulisDurasi, tulisHari, hariIni, pesan } from '../util.js';
import { simpanan } from '../konteks.js';
import { keadaanAi, mintaAnalisisAi } from '../alur.js';
import { SEBAB, URAIAN_AI } from '../ai.js';
import { sambung } from '../analisa.js';

/** Peta satu kotak per soal. Tanpa `riwayat`, peta tampil kosong. */
export function petaSoal(riwayat, peta, keterangan) {
  const soal = riwayat ? riwayat.soal.map((id) => peta.get(id)) : null;
  let mulai = 0;
  return h('figure', { class: 'peta' },
    URUTAN_SUBTES.map((s) => {
      const jumlah = riwayat ? riwayat.hasil.subtes[s].jumlah : SUBTES[s].jumlah;
      const awal = mulai;
      mulai += jumlah;
      return h('div', { class: 'peta-subtes' },
        h('div', { class: 'peta-judul' },
          h('b', {}, `${s} ${jumlah} soal`),
          riwayat && h('span', {}, `${riwayat.hasil.subtes[s].nilai} dari ${riwayat.hasil.subtes[s].maks}`)),
        h('div', { class: 'peta-kotak' }, Array.from({ length: jumlah }, (_, k) => {
          const i = awal + k;
          if (!soal) return h('span', { 'aria-hidden': 'true' }, String(i + 1));
          const j = riwayat.jawaban[i];
          const status = hasilSoal(soal[i], j);
          const poin = poinSoal(soal[i], j);
          const kelas = status === 'sebagian' ? `n${poin}` : status;
          const arti = status === 'sebagian' ? `${poin} poin` : status;
          return h('a', { class: kelas, href: `#/pembahasan/${riwayat.id}/semua/${i + 1}`, 'aria-label': `Soal ${i + 1}, ${arti}`, title: `Soal ${i + 1}: ${arti}` }, String(i + 1));
        })));
    }),
    h('figcaption', {}, keterangan ?? (riwayat ? 'Hijau benar, merah salah, tanpa warna kosong. Pada TKP warnanya mengikuti poin 1 sampai 5. Ketuk kotak untuk membuka pembahasan.' : '')));
}

export const lencanaLolos = (lolos, perkiraan) =>
  lolos === null
    ? h('span', { class: 'status status-netral' }, 'Tanpa ambang tetap')
    : h('span', { class: `status ${lolos ? 'status-ya' : 'status-tidak'}` },
      `${lolos ? 'Memenuhi' : 'Belum memenuhi'} ambang batas${perkiraan ? ' (perkiraan)' : ''}`);

/** Kalimat jarak ke target pribadi, atau null bila tidak berlaku. */
export function kalimatTarget(hasil, target) {
  const x = selisihTarget(hasil, target);
  if (x === null) return null;
  if (x < 0) return `Kurang ${-x} poin dari target Anda, ${target}.`;
  return `Target Anda, ${target}, tercapai${x ? ` dengan kelebihan ${x} poin` : ''}.`;
}

export function batangAmbang(rincian) {
  return h('div', { class: 'ambang' }, rincian.map((r) => {
    const batas = `${Math.min(100, (r.ambang / r.maks) * 100)}%`;
    return h('div', { class: 'ambang-baris' },
      h('b', {}, r.kunci === 'total' ? 'Kumulatif' : r.kunci),
      h('div', { class: 'ambang-jalur', 'aria-hidden': 'true' },
        h('div', { class: `ambang-isi${r.lolos ? '' : ' kurang'}`, gaya: { width: `${(r.nilai / r.maks) * 100}%` } }),
        h('div', { class: 'ambang-batas', gaya: { left: batas } })),
      h('span', { class: 'angka' }, `${r.nilai} `, h('span', { class: 'redup' }, `(ambang ${r.ambang})`)));
  }));
}

const tautanTugas = (aksi) => {
  if (!aksi) return null;
  const rute = {
    ulang: 'latihan/ulang',
    kilat: 'mulai/kilat',
    simulasi: 'mulai',
    riwayat: 'riwayat',
    materi: aksi.subtopik ? `materi/${aksi.subtopik}` : 'materi',
    latihan: `latihan/fokus/${aksi.subtopik}`,
  }[aksi.jenis];
  return rute ? `#/${rute}` : null;
};

export function daftarTugas(catatan, hari, indeks, saatUbah) {
  return h('ul', { class: 'tugas' }, hari.tugas.map((t, k) => {
    const kunci = `h${indeks}-${k}`;
    const li = h('li', { class: catatan.centang[kunci] ? 'selesai' : '' });
    const tujuan = tautanTugas(t.aksi);
    li.append(
      h('label', { class: 'centang' },
        h('input', {
          type: 'checkbox',
          checked: Boolean(catatan.centang[kunci]),
          onchange: (e) => {
            if (e.target.checked) catatan.centang[kunci] = true;
            else delete catatan.centang[kunci];
            li.className = e.target.checked ? 'selesai' : '';
            simpanan.simpan();
            saatUbah?.();
          },
        }),
        h('span', {}, t.teks, h('span', { class: 'redup kecil' }, ` · ${t.menit} menit`))));
    if (tujuan) li.append(h('a', { href: tujuan }, 'Buka'));
    return li;
  }));
}

function rencana(catatan) {
  const { rencana: r } = catatan.analisa;
  if (!r.length) return h('p', {}, 'SKD tinggal sehari atau kurang. Siapkan dokumen, ulangi soal yang jatuh tempo secukupnya, dan istirahat.');
  const kini = hariIni();
  const jumlah = r.reduce((a, x) => a + x.tugas.length, 0);
  const kemajuan = h('p', { class: 'redup' });
  const hitung = () => { kemajuan.textContent = `${Object.keys(catatan.centang).length} dari ${jumlah} tugas selesai. Centang tersimpan otomatis.`; };
  hitung();
  const awal = Math.max(0, r.findIndex((x) => x.tanggal >= kini));
  const baris = (x, i) => h('li', { class: x.tanggal === kini ? 'sekarang' : '' },
    h('div', { class: 'hari' }, tulisHari(x.tanggal), h('small', {}, x.jenis)),
    daftarTugas(catatan, x, i, hitung));
  const wadah = h('ol', { class: 'rencana' });
  const isi = (semua) => wadah.replaceChildren(...r.map((x, i) => [x, i]).filter(([, i]) => semua || (i >= awal && i < awal + 7)).map(([x, i]) => baris(x, i)));
  isi(false);
  const tombol = r.length > 7 && h('button', { type: 'button', class: 'tombol', onclick: (e) => { isi(true); e.target.remove(); } }, `Tampilkan semua ${r.length} hari`);
  return [kemajuan, wadah, tombol];
}

const ALASAN = {
  besar: 'Jarak nilai Anda terhadap ambang cukup longgar.',
  sedang: 'Nilai Anda masih di sekitar ambang, jadi hasil bisa berbeda antartes.',
  kecil: 'Masih ada jarak yang perlu dikejar sebelum tes sebenarnya.',
};

/** Isi Catatan Belajar: analisis, rencana harian, dan tulisan pengguna. */
export function isiCatatan(catatan) {
  const wadah = h('div');
  const gambar = () => wadah.replaceChildren(...bagianAnalisis(catatan).flat(Infinity).filter(Boolean));
  if (catatan.analisa) gambar();
  const dengar = (e) => {
    if (e.detail !== catatan.id) return;
    const baru = simpanan.data.catatan.find((c) => c.id === catatan.id);
    if (baru) catatan = baru;
    gambar();
  };
  addEventListener('lolosin:analisis', dengar);

  let jeda;
  const status = h('span', { class: 'redup kecil', role: 'status' }, 'Tersimpan otomatis di peramban ini.');
  const simpanTulisan = () => {
    clearTimeout(jeda);
    if (catatan.tulisan === area.value) return;
    catatan.tulisan = area.value.slice(0, 20000);
    status.textContent = simpanan.simpan() ? 'Tersimpan.' : 'Belum tersimpan permanen.';
  };
  const area = h('textarea', {
    id: `tulisan-${catatan.id}`, maxlength: '20000', placeholder: 'Misalnya rumus yang sering lupa, atau alasan memilih jawaban yang salah.',
    oninput: () => { status.textContent = 'Menyimpan…'; clearTimeout(jeda); jeda = setTimeout(simpanTulisan, 600); },
    onblur: simpanTulisan,
  });
  area.value = catatan.tulisan;
  const el = h('div', {}, wadah,
    h('section', { class: 'bagian' }, h('h2', {}, h('label', { for: `tulisan-${catatan.id}` }, 'Catatan Anda sendiri')), area, status));
  return { el, tutup: () => { removeEventListener('lolosin:analisis', dengar); simpanTulisan(); } };
}

function sumberAnalisis(catatan) {
  const a = catatan.analisa;
  const keadaan = keadaanAi(catatan.id);
  const tombol = (label) => h('button', { type: 'button', class: 'tombol tombol-kecil', onclick: () => mintaAnalisisAi(catatan.id) }, label);
  if (keadaan === 'minta') {
    return h('div', { class: 'berita', role: 'status' }, h('p', {}, 'AI sedang menulis analisis, biasanya kurang dari satu menit. Sementara itu, ini hasil hitungan di peramban Anda.'));
  }
  if (a.sumber === 'ai') {
    return h('p', { class: 'kecil redup' }, h('span', { class: 'lencana' }, 'Ditulis AI'),
      ` Narasi dan urutan fokus dari model ${a.ai.model || 'Workers AI'}; semua angka dihitung di peramban Anda. AI bisa keliru, cocokkan dengan pembahasan.`);
  }
  return h('div', { class: 'berita', role: 'status' },
    h('p', {}, h('span', { class: 'lencana' }, 'Analisis otomatis'), ' ',
      SEBAB[keadaan] || 'Dihitung di peramban Anda tanpa AI.', ' Isinya tetap lengkap dan bisa dipakai.'),
    h('div', { class: 'baris-tombol' }, tombol(keadaan ? 'Coba analisis AI lagi' : 'Minta analisis AI')),
    h('p', { class: 'kecil redup' }, URAIAN_AI));
}

function bagianAnalisis(catatan) {
  const a = catatan.analisa;
  const ai = a.sumber === 'ai' ? a.ai : null;
  const nama = (s) => SUBTOPIK[s].nama;
  const w = a.waktu;
  return [
    h('section', { class: 'bagian' },
      h('h2', {}, 'Analisis'),
      sumberAnalisis(catatan),
      h('p', {}, ai ? ai.ringkasan : a.ringkasan),
      a.ambang.length > 0 && batangAmbang(a.ambang),
      a.perkiraan && h('p', { class: 'kecil redup' }, 'Tes ini lebih pendek dari 110 soal, jadi ambang disesuaikan secara proporsional.'),
      a.peluang.persen !== null && h('p', {}, h('b', {}, `Peluang mencapai ambang batas: ${a.peluang.tingkat}. `), ALASAN[a.peluang.tingkat],
        h('span', { class: 'redup' }, ' Ini hitungan kasar dari satu tes, belum memperhitungkan pesaing. Yang lanjut ke SKB dipilih dari peringkat, paling banyak tiga kali jumlah formasi.'))),
    h('section', { class: 'bagian dua-kolom' },
      h('div', {}, h('h3', {}, 'Kekuatan'),
        ai?.kekuatan.length ? h('ul', {}, ai.kekuatan.map((x) => h('li', {}, x)))
          : a.kekuatan.length ? h('ul', {}, a.kekuatan.map((s) => { const x = a.subtopik.find((y) => y.s === s); return h('li', {}, `${nama(s)}: ${x.nilai} dari ${x.maks} poin`); }))
            : h('p', { class: 'redup' }, 'Belum ada subtopik yang menonjol di tes ini.')),
      h('div', {}, h('h3', {}, 'Perlu diperkuat'),
        ai?.kelemahan.length ? h('ul', {}, ai.kelemahan.map((x) => h('li', {}, x)))
          : a.kelemahan.length ? h('ul', {}, a.kelemahan.map((s) => { const x = a.subtopik.find((y) => y.s === s); return h('li', {}, h('a', { href: `#/latihan/fokus/${s}` }, nama(s)), `: ${x.nilai} dari ${x.maks} poin`); }))
            : h('p', { class: 'redup' }, 'Tidak ada subtopik yang tertinggal jauh.'))),
    ai && h('section', { class: 'bagian' }, h('h3', {}, 'Urutan fokus dari AI'),
      h('ol', {}, ai.fokus.map((f) => h('li', {}, h('b', {}, `${nama(f.s)}. `), f.saran, ' ', h('a', { href: `#/latihan/fokus/${f.s}` }, 'Latih'))))),
    h('section', { class: 'bagian' },
      h('h2', {}, 'Per subtopik'),
      h('div', { class: 'gulir' }, h('table', { class: 'tabel-subtopik' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Subtopik'), h('th', { class: 'opsional' }, h('span', { class: 'tersembunyi' }, 'Grafik')), h('th', { class: 'angka' }, 'Nilai'), h('th', { class: 'angka' }, 'Waktu per soal'))),
        h('tbody', {}, a.subtopik.map((x) => h('tr', { class: x.golongan },
          h('td', {}, h('span', { class: 'redup' }, `${x.subtes} `), nama(x.s)),
          h('td', { class: 'opsional' }, h('div', { class: 'batang', 'aria-hidden': 'true' }, h('span', { gaya: { width: `${x.persen}%` } }))),
          h('td', { class: 'angka' }, `${x.nilai} dari ${x.maks}`),
          h('td', { class: 'angka' }, tulisDurasi(x.detik)))))))),
    h('section', { class: 'bagian' },
      h('h2', {}, 'Waktu'),
      h('p', {}, `Terpakai ${tulisDurasi(w.terpakai)} dari ${tulisDurasi(w.durasi)}. Rata-rata per soal: ${sambung(Object.entries(w.perSubtes).map(([s, t]) => `${s} ${t.rata} detik`))}.`),
      ai?.waktu && h('p', {}, ai.waktu),
      h('ul', {}, a.saranWaktu.map((x) => h('li', {}, x))),
      w.lama.length > 0 && h('p', {}, 'Soal yang paling lama dikerjakan: ', w.lama.flatMap((x, i) => [i ? ', ' : '',
        catatan.percobaan ? h('a', { href: `#/pembahasan/${catatan.percobaan}/semua/${x.nomor}` }, `nomor ${x.nomor}`) : `nomor ${x.nomor}`,
        ` (${tulisDurasi(x.detik)}, ${x.tepat ? 'benar' : 'belum tepat'})`]), '.')),
    h('section', { class: 'bagian' }, h('h2', {}, 'Rencana belajar harian'), rencana(catatan)),
  ];
}

export async function salin(teks, berhasil) {
  try {
    await navigator.clipboard.writeText(teks);
    pesan(berhasil);
  } catch {
    pesan('Peramban menolak akses papan klip.');
  }
}

export const namaFormasi = (f, netra) => `${FORMASI[f].nama}${f === 'disabilitas' && netra ? ' (sensorik netra)' : ''}`;
