// Mode latihan: satu soal, periksa, lalu kunci dan pembahasan langsung terlihat.
import { simpanan, pergi } from '../konteks.js';
import { muatBank, soalLatihan } from '../bank.js';
import { catatJawaban, jatuhTempo, JARAK } from '../ulang.js';
import { catatLatihan, paketSelesai, penguasaan, subtopikTerlemah } from '../statistik.js';
import { hasilSoal, poinSoal, perluUlang } from '../penilaian.js';
import { SUBTES, SUBTOPIK, URUTAN_SUBTES, subtopikDari, detikPerSoal, LABEL_OPSI } from '../skd.js';
import { h, hariIni, pesan, tulisTanggal, tulisDurasi, tulisJam } from '../util.js';
import { pokokSoal, opsiSoal, pembahasanSoal, kertasBuram, teksSalinan } from './soal.js';
import { salin } from './bagian.js';

const JUMLAH = [5, 10, 20, 30];
const MAKS_ULANG = 20;
const jatahSoal = () => detikPerSoal(simpanan.data.profil.formasi, simpanan.data.profil.netra);

export async function tampilLatihan(cara, arg) {
  const { semua, peta } = await muatBank();
  if (cara === 'ulang') {
    const id = jatuhTempo(simpanan.data.ulang, hariIni());
    if (!id.length) return tidakAdaUlangan();
    return sesiLatihan({ judul: 'Ulangan bank kesalahan', soal: id.slice(0, MAKS_ULANG).map((x) => peta.get(x)).filter(Boolean), sisa: Math.max(0, id.length - MAKS_ULANG), lagi: 'latihan/ulang' });
  }
  const ambil = (subtopik, jumlah) => soalLatihan(semua, { subtopik, jumlah, paketSelesai: paketSelesai(simpanan.data), tampil: simpanan.data.tampil });
  if (cara === 'fokus' && Object.hasOwn(SUBTOPIK, arg || '')) {
    return sesiLatihan({ judul: `Latihan ${SUBTOPIK[arg].nama}`, soal: ambil([arg], 10), lagi: `latihan/fokus/${arg}`, materi: arg });
  }
  return pemilih(ambil);
}

function tidakAdaUlangan() {
  const { ulang } = simpanan.data;
  const berikut = Object.values(ulang).map((u) => u.jatuh).sort()[0];
  return {
    judul: 'Ulangan',
    el: h('div', { class: 'halaman sempit' }, h('h1', {}, 'Tidak ada ulangan hari ini'),
      h('p', {}, berikut
        ? `${Object.keys(ulang).length} soal ada di bank kesalahan. Yang terdekat jatuh tempo ${tulisTanggal(berikut)}.`
        : 'Bank kesalahan masih kosong. Soal yang Anda jawab salah atau kosong akan masuk ke sini.'),
      h('p', {}, h('a', { class: 'tombol tombol-utama', href: '#/latihan' }, 'Pilih latihan lain'))),
  };
}

function pemilih(ambil) {
  const { data } = simpanan;
  const p = penguasaan(data);
  const tempo = jatuhTempo(data.ulang, hariIni()).length;
  const lemah = subtopikTerlemah(data);
  const pilih = new Set();
  let jumlah = 10;
  let berwaktu = false;
  let sesi = null;
  const wadah = h('div');
  const tombol = h('button', { type: 'button', class: 'tombol tombol-utama', onclick: () => mulai([...pilih], jumlah, berwaktu) });
  const perbarui = () => {
    tombol.disabled = pilih.size === 0;
    tombol.textContent = pilih.size ? `Mulai latihan ${jumlah} soal${berwaktu ? ' dengan batas waktu' : ''}` : 'Pilih subtopik dulu';
  };
  function mulai(subtopik, n, batasi = false) {
    const soal = ambil(subtopik, n);
    sesi = sesiLatihan({ judul: subtopik.length === 1 ? `Latihan ${SUBTOPIK[subtopik[0]].nama}` : 'Latihan campuran', soal, lagi: 'latihan', berwaktu: batasi });
    wadah.replaceChildren(sesi.el);
    scrollTo(0, 0);
  }
  const baris = (s) => h('label', { class: 'centang' },
    h('input', { type: 'checkbox', onchange: (e) => { if (e.target.checked) pilih.add(s); else pilih.delete(s); perbarui(); } }),
    h('span', {}, SUBTOPIK[s].nama, ' ', h('small', {}, p[s] ? `${p[s].persen}% dari ${p[s].jumlah} soal` : 'belum pernah')));
  perbarui();

  wadah.append(h('div', { class: 'halaman' },
    h('h1', {}, 'Latihan'),
    h('p', { class: 'pengantar' }, 'Kunci dan pembahasan muncul segera setelah jawaban diperiksa. Tanpa batas waktu, kecuali Anda menyalakannya di "Pilih sendiri".'),
    h('div', { class: 'hari-ini' },
      h('div', { class: 'panel' }, h('h2', {}, 'Bank kesalahan'),
        h('p', {}, tempo ? `${tempo} soal jatuh tempo hari ini.` : 'Tidak ada soal yang jatuh tempo hari ini.'),
        h('p', { class: 'kecil redup' }, `Soal yang salah muncul lagi setelah ${JARAK.slice(0, -1).join(', ')}, lalu ${JARAK.at(-1)} hari. Lima kali benar berturut-turut, soal keluar dari bank.`),
        h('a', { class: `tombol${tempo ? ' tombol-utama' : ''}`, href: '#/latihan/ulang' }, 'Buka ulangan')),
      h('div', { class: 'panel' }, h('h2', {}, 'Fokus pada yang lemah'),
        lemah.length
          ? [h('p', {}, lemah.map((x) => `${SUBTOPIK[x.s].nama} (${x.persen}%)`).join(', ')),
            h('button', { type: 'button', class: 'tombol', onclick: () => mulai(lemah.map((x) => x.s), 15) }, 'Latih sekarang, 15 soal')]
          : h('p', { class: 'redup' }, 'Subtopik terlemah terlihat setelah Anda mengerjakan tes atau latihan pertama.'))),
    h('section', { class: 'bagian' }, h('h2', {}, 'Pilih sendiri'),
      h('div', { class: 'dua-kolom' }, URUTAN_SUBTES.map((t) => h('fieldset', { class: 'pilih-subtopik' }, h('legend', {}, `${t} · ${SUBTES[t].nama}`), subtopikDari(t).map(baris)))),
      h('div', { class: 'saring', role: 'group', 'aria-label': 'Jumlah soal' }, JUMLAH.map((n) => h('button', {
        type: 'button', 'aria-pressed': String(n === jumlah),
        onclick: (e) => {
          jumlah = n;
          for (const b of e.currentTarget.parentElement.children) b.setAttribute('aria-pressed', String(b === e.currentTarget));
          perbarui();
        },
      }, `${n} soal`))),
      h('div', { class: 'isian' }, h('label', { class: 'centang' },
        h('input', { type: 'checkbox', onchange: (e) => { berwaktu = e.target.checked; perbarui(); } }),
        h('span', {}, 'Batasi waktu. ', h('span', { class: 'redup' }, `Jatahnya ${jatahSoal()} detik per soal, sama dengan rata-rata di SKD. Waktu berhenti selama Anda membaca pembahasan.`)))),
      tombol)));
  return { el: wadah, judul: 'Latihan', tahan: () => Boolean(sesi), tutup: () => sesi?.tutup() };
}

function sesiLatihan({ judul, soal, lagi, sisa = 0, materi = undefined, berwaktu = false }) {
  const el = h('div', { class: 'halaman sempit' });
  const catatan = []; // { q, j, detik }
  let i = 0;
  let pilih = null;
  let terbuka = false;
  let mulai = performance.now();
  let coretan = '';
  let buramBuka = false;
  // Waktu hanya berjalan selama soal belum diperiksa.
  const jatah = jatahSoal();
  const batas = soal.length * jatah;
  let terpakai = 0; // detik pada soal-soal sebelumnya
  let habis = false;
  const detikSoal = () => (terbuka || i >= soal.length ? 0 : (performance.now() - mulai) / 1000);
  const elSisa = h('p', { role: 'timer', class: 'angka-latihan' });
  const jam = berwaktu && setInterval(detak, 500);
  function detak() {
    const sisaDetik = batas - terpakai - detikSoal();
    elSisa.textContent = `Sisa waktu ${tulisJam(sisaDetik * 1000).slice(3)}`;
    if (sisaDetik <= 0 && !terbuka && i < soal.length) akhiri(true);
  }
  function akhiri(karenaWaktu = false) {
    habis = karenaWaktu;
    terpakai += detikSoal();
    i = soal.length;
    gambar();
  }

  const kemajuan = () => h('div', { class: 'kemajuan', role: 'progressbar', 'aria-label': 'Kemajuan latihan', 'aria-valuemin': '0', 'aria-valuemax': String(soal.length), 'aria-valuenow': String(catatan.length) },
    h('span', { gaya: { width: `${(catatan.length / soal.length) * 100}%` } }));

  function gambar(fokus = true) {
    if (i >= soal.length) {
      ringkasan();
      return;
    }
    const q = soal[i];
    const judulSoal = h('h2', { tabindex: '-1' }, `Soal ${i + 1} dari ${soal.length}`);
    const hasil = terbuka && hasilSoal(q, pilih);
    const poin = terbuka && poinSoal(q, pilih);
    const status = h('p', { role: 'status', tabindex: '-1' }, terbuka && [
      h('span', { class: `status ${hasil === 'benar' ? 'status-ya' : perluUlang(q, pilih) ? 'status-tidak' : 'status-netral'}` }, q.subtes === 'TKP' ? `${poin} dari 5 poin` : hasil === 'benar' ? 'Benar' : 'Belum tepat'),
      perluUlang(q, pilih) && h('span', { class: 'redup' }, ' Masuk bank kesalahan, muncul lagi besok.'),
      h('span', { class: 'redup' }, ` Waktu Anda ${tulisDurasi(catatan.at(-1).detik)}, jatah rata-rata ${jatah} detik.`)]);
    el.replaceChildren(
      h('h1', {}, judul), kemajuan(), ...(berwaktu ? [elSisa] : []),
      h('div', { class: 'panel' },
        h('div', { class: 'kepala-soal' }, judulSoal, h('span', { class: 'redup kecil' }, `${q.subtes}, ${SUBTOPIK[q.subtopik].nama}. Tingkat ${q.tingkat}.`)),
        pokokSoal(q),
        opsiSoal(q, { terpilih: pilih, saatPilih: (x) => { pilih = x; }, buka: terbuka, nama: `latih-${i}` }),
        kertasBuram({ isi: coretan, buka: buramBuka, saatIsi: (t) => { coretan = t; }, saatAlih: (buka) => { buramBuka = buka; } }),
        status,
        terbuka && pembahasanSoal(q),
        h('div', { class: 'baris-tombol' },
          terbuka
            ? [h('button', { type: 'button', class: 'tombol tombol-utama', onclick: lanjut }, i + 1 < soal.length ? 'Soal berikutnya' : 'Lihat ringkasan'),
              h('button', { type: 'button', class: 'tombol', onclick: () => salin(teksSalinan(q), `Soal ${q.id} tersalin.`) }, 'Salin soal dan kunci')]
            : [h('button', { type: 'button', class: 'tombol tombol-utama', onclick: periksa }, 'Periksa jawaban'),
              h('button', { type: 'button', class: 'tombol', onclick: lewati }, 'Lewati')])),
      h('p', { class: 'kecil redup' }, 'Pintasan: ', h('kbd', {}, 'A'), '–', h('kbd', {}, 'E'), ' memilih, ', h('kbd', {}, 'Enter'), ' memeriksa dan lanjut. ',
        h('button', { type: 'button', class: 'tombol-teks', onclick: () => akhiri() }, 'Akhiri latihan')));
    if (fokus && el.isConnected) (terbuka ? status : judulSoal).focus();
  }
  function siap() {
    pilih = null;
    coretan = '';
    terbuka = false;
    mulai = performance.now();
    if (berwaktu && terpakai >= batas && i < soal.length) {
      akhiri(true);
      return;
    }
    if (berwaktu) detak();
    gambar();
    scrollTo(0, 0);
  }
  function lewati() {
    terpakai += detikSoal();
    i += 1;
    siap();
  }
  function lanjut() {
    i += 1;
    siap();
  }
  function periksa() {
    if (pilih === null) {
      pesan('Pilih salah satu jawaban dulu.');
      return;
    }
    const q = soal[i];
    const lama = detikSoal();
    terpakai += lama;
    const detik = Math.min(600, lama);
    const { data } = simpanan;
    catatJawaban(data.ulang, q, pilih, hariIni());
    catatLatihan(data, { subtopik: q.subtopik, nilai: poinSoal(q, pilih), detik, tanggal: hariIni() });
    data.tampil[q.id] = (data.tampil[q.id] || 0) + 1;
    simpanan.simpan();
    catatan.push({ q, j: pilih, detik });
    terbuka = true;
    gambar();
  }

  function ringkasan() {
    clearInterval(jam);
    const n = catatan.length;
    const nilai = catatan.reduce((a, c) => a + poinSoal(c.q, c.j), 0);
    const salah = catatan.filter((c) => perluUlang(c.q, c.j));
    el.replaceChildren(h('div', {},
      h('h1', { tabindex: '-1' }, habis ? 'Waktu latihan habis' : 'Latihan selesai'),
      berwaktu && h('p', {}, `Waktu terpakai ${tulisDurasi(Math.min(terpakai, batas))} dari ${tulisDurasi(batas)}. ${n} dari ${soal.length} soal sempat diperiksa.`),
      n === 0
        ? h('p', {}, 'Belum ada soal yang diperiksa.')
        : [h('p', {}, h('b', {}, `${nilai} dari ${n * 5} poin`), ` pada ${n} soal, rata-rata ${tulisDurasi(catatan.reduce((a, c) => a + c.detik, 0) / n)} per soal.`),
          salah.length
            ? [h('p', {}, `${salah.length} soal masuk bank kesalahan dan muncul lagi besok:`),
              h('ul', {}, salah.map((c) => h('li', {}, `${SUBTOPIK[c.q.subtopik].nama}: `, h('span', { class: 'redup' }, `${c.q.teks.split('\n')[0].slice(0, 90)}${c.q.teks.length > 90 ? '…' : ''} (jawaban Anda ${LABEL_OPSI[c.j]})`))))]
            : h('p', {}, 'Tidak ada soal yang perlu diulang dari sesi ini.')],
      sisa > 0 && h('p', {}, `Masih ada ${sisa} soal jatuh tempo.`),
      h('div', { class: 'baris-tombol' },
        h('button', { type: 'button', class: 'tombol tombol-utama', onclick: () => pergi(lagi) }, lagi === 'latihan' ? 'Pilih latihan lagi' : 'Latihan lagi'),
        materi && h('a', { class: 'tombol', href: `#/materi/${materi}` }, 'Baca materinya'),
        h('a', { class: 'tombol', href: '#/' }, 'Ke beranda'))));
    scrollTo(0, 0);
    el.querySelector('h1').focus({ preventScroll: true });
  }

  function tombol(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || i >= soal.length || document.querySelector('dialog[open]') || e.target.closest?.('textarea, summary')) return;
    const k = e.key.toLowerCase();
    const idx = 'abcde'.includes(k) && k.length === 1 ? 'abcde'.indexOf(k) : /^[1-5]$/.test(k) ? Number(k) - 1 : -1;
    if (idx >= 0 && !terbuka) {
      const r = el.querySelectorAll('input[type="radio"]')[idx];
      r.checked = true;
      r.focus();
      pilih = idx;
    } else if (k === 'enter' && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) {
      if (terbuka) lanjut();
      else periksa();
    } else return;
    e.preventDefault();
  }
  document.addEventListener('keydown', tombol);
  if (berwaktu) detak();
  gambar(false);
  return {
    el,
    judul: 'Latihan',
    tahan: () => true,
    tutup: () => {
      clearInterval(jam);
      document.removeEventListener('keydown', tombol);
    },
  };
}
