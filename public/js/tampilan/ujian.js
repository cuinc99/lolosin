// Layar ujian. Tombol dan perilakunya mengikuti panduan CAT BKN (lihat RISET.md bagian 4).
import { simpanan, TAB, pergi, gantiRute, terapkanSetelan } from '../konteks.js';
import { muatSoal } from '../bank.js';
import { selesaikanTes, judulTes } from '../alur.js';
import { sisaMs, hitungJawaban, kosongPerSubtes, sesudahSimpan, sesudahLewat, catatWaktu } from '../ujian.js';
import { SUBTOPIK, LABEL_OPSI } from '../skd.js';
import { h, pesan, tanya, tulisJam } from '../util.js';
import { pokokSoal, opsiSoal } from './soal.js';
import { KUNCI_SIMPANAN } from '../simpanan.js';
import { munculkan } from '../gerak.js';

const HURUF = ['a', 'b', 'c', 'd', 'e'];

export async function tampilUjian() {
  const awal = simpanan.bacaUjian();
  const peta = awal && await muatSoal(awal.soal);
  const sesi = simpanan.bacaUjian(); // dibaca sesudah menunggu supaya tidak basi
  if (!sesi || sesi.id !== awal.id) {
    gantiRute('');
    return { el: h('p', { class: 'memuat' }, 'Tidak ada ujian yang sedang berjalan.') };
  }
  sesi.tab = TAB;
  simpanan.simpanUjian(sesi);

  const n = sesi.soal.length;
  let draf = null; // pilihan yang belum disimpan
  let masuk = performance.now();
  let terlihat = document.visibilityState === 'visible';
  let usai = false;
  let terkunci = false;
  let tutupTeguran; // "Pilih dulu salah satu jawaban" tidak perlu menggantung sesudah jawabannya dipilih
  const ingat = new Set(); // peringatan sisa waktu yang sudah diumumkan

  // ---- bagian yang diperbarui ----
  const elJam = h('span', { role: 'timer', 'aria-label': 'Sisa waktu' });
  const elWaktu = h('div', { class: 'cat-waktu' }, h('small', {}, 'Sisa waktu'), elJam);
  const elUmum = h('div', { class: 'tersembunyi', 'aria-live': 'assertive' });
  const elPosisi = h('p', { class: 'cat-posisi' });
  const elDijawab = h('b');
  const elBelum = h('b');
  const elRagu = h('b');
  const barisRagu = h('span', { class: 'cat-hitung-ragu' }, elRagu, ' ragu-ragu');
  const elSoal = h('div', { class: 'cat-isi' });
  const elPanel = h('nav', { class: 'cat-panel', 'aria-label': 'Daftar soal' });
  const kotak = sesi.soal.map((_, i) => h('button', { type: 'button', onclick: async () => { tutupPanel(); await pindah(i); } }));
  const bukaDaftar = h('button', { type: 'button', class: 'tombol cat-buka-panel', onclick: bukaPanel }, 'Daftar soal');
  elPanel.append(
    h('div', { class: 'cat-panel-isi' },
      h('div', { class: 'cat-panel-judul' }, h('h2', {}, 'Daftar soal'), h('button', { type: 'button', class: 'tombol cat-tutup-panel', onclick: tutupPanel }, 'Kembali ke soal')),
      h('p', { class: 'cat-hitung' }, h('span', { class: 'cat-dijawab' }, elDijawab, ' sudah dijawab'), h('span', { class: 'cat-belum' }, elBelum, ' belum dijawab'), barisRagu),
      h('div', { class: 'cat-nomor' }, kotak)));

  const el = h('div', { class: 'cat' },
    h('header', { class: 'cat-kepala' },
      h('div', { class: 'cat-merek' }, h('b', {}, `Lolosin, ${judulTes(sesi)}`), h('small', {}, 'Simulasi latihan, bukan aplikasi resmi BKN')),
      elWaktu,
      h('button', { type: 'button', class: 'tombol cat-selesai', onclick: mintaSelesai }, 'Selesai Ujian'),
      h('div', { class: 'cat-baris' }, elPosisi, bukaDaftar)),
    h('div', { class: 'cat-badan' },
      h('div', { class: 'cat-soal' }, elSoal,
        h('div', { class: 'cat-tombol' },
          h('button', { type: 'button', class: 'tombol tombol-besar', onclick: lewati }, 'Lewatkan Soal Ini'),
          h('button', { type: 'button', class: 'tombol tombol-utama tombol-besar', onclick: simpanLanjut }, 'Simpan dan Lanjutkan'))),
      elPanel),
    elUmum);

  function simpan() {
    if (!usai && !terkunci) simpanan.simpanUjian(sesi);
  }
  function hitungDetik() {
    const kini = performance.now();
    if (terlihat) catatWaktu(sesi, sesi.aktif, (kini - masuk) / 1000);
    masuk = kini;
  }

  function perbarui() {
    const { dijawab, belum, ragu } = hitungJawaban(sesi);
    elDijawab.textContent = String(dijawab);
    elBelum.textContent = String(belum);
    elRagu.textContent = String(ragu);
    barisRagu.hidden = !ragu;
    kotak.forEach((b, i) => {
      const j = sesi.jawaban[i];
      b.className = sesi.ragu[i] ? 'ragu' : j === null ? '' : 'ada';
      b.replaceChildren(String(i + 1), ...(j === null ? [] : [h('i', {}, LABEL_OPSI[j])]));
      b.setAttribute('aria-label', `Soal ${i + 1}, ${j === null ? 'belum dijawab' : `dijawab ${LABEL_OPSI[j]}`}${sesi.ragu[i] ? ', ragu-ragu' : ''}`);
      if (i === sesi.aktif) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }

  /** @param {number} [arah] 1 ke soal sesudahnya, -1 ke soal sebelumnya; kosong berarti belum ada soal yang ditinggalkan */
  function gambarSoal(arah) {
    const q = peta.get(sesi.soal[sesi.aktif]);
    draf = sesi.jawaban[sesi.aktif];
    elPosisi.textContent = `Soal ${sesi.aktif + 1} dari ${n}`;
    const judul = h('h1', { tabindex: '-1' }, `Soal No. ${sesi.aktif + 1}`);
    const isi = [pokokSoal(q), opsiSoal(q, { terpilih: draf, saatPilih: (i) => { draf = i; tutupTeguran?.(); } }),
      h('label', { class: 'cat-ragu' }, h('input', { type: 'checkbox', checked: sesi.ragu[sesi.aktif], onchange: (e) => tandaiRagu(e.target.checked) }), 'Tandai ragu-ragu')];
    elSoal.replaceChildren(
      h('div', { class: 'cat-judul' }, judul, h('span', { class: 'redup' }, `${q.subtes}, ${SUBTOPIK[q.subtopik].nama}`),
        h('span', { class: 'cat-huruf' },
          h('button', { type: 'button', class: 'tombol', 'aria-label': 'Perkecil huruf', onclick: () => ubahHuruf(-1) }, 'A−'),
          h('button', { type: 'button', class: 'tombol', 'aria-label': 'Perbesar huruf', onclick: () => ubahHuruf(1) }, 'A+'))),
      ...isi);
    if (arah) {
      munculkan(isi, { dari: `${arah * 14}px 0`, lama: 160 });
      judul.focus({ preventScroll: true });
      scrollTo(0, 0);
    }
    gulirNomor();
  }
  /** Menggulir daftar nomor saja, bukan halamannya. */
  function gulirNomor() {
    const wadah = elPanel.firstElementChild;
    const b = kotak[sesi.aktif];
    const batas = wadah.getBoundingClientRect();
    const letak = b.getBoundingClientRect();
    if (letak.top < batas.top || letak.bottom > batas.bottom) wadah.scrollTop += letak.top - batas.top - batas.height / 2;
  }

  /** Pilihan yang belum disimpan tidak boleh hilang diam-diam. Hasilnya false bila pengguna batal berpindah. */
  async function amankanPilihan() {
    if (draf === sesi.jawaban[sesi.aktif]) return true;
    const ya = await tanya({
      judul: 'Simpan jawaban ini?',
      isi: h('p', {}, `Anda memilih ${LABEL_OPSI[draf]} untuk soal ${sesi.aktif + 1}, tetapi belum menekan "Simpan dan Lanjutkan".`),
      ya: `Simpan jawaban ${LABEL_OPSI[draf]}`,
      tidak: 'Jangan disimpan',
    });
    if (ya === null || usai || terkunci) return false;
    if (ya) sesi.jawaban[sesi.aktif] = draf;
    else draf = sesi.jawaban[sesi.aktif];
    return true;
  }

  function buka(i) {
    tutupTeguran?.();
    hitungDetik();
    const arah = i < sesi.aktif ? -1 : 1;
    sesi.aktif = i;
    simpan();
    perbarui();
    gambarSoal(arah);
  }
  async function pindah(i) {
    if (usai || terkunci || !await amankanPilihan()) return;
    buka(i);
  }
  function simpanLanjut() {
    if (usai || terkunci) return;
    if (draf === null) {
      tutupTeguran = pesan('Pilih dulu salah satu jawaban, atau tekan "Lewatkan Soal Ini".');
      return;
    }
    sesi.jawaban[sesi.aktif] = draf;
    const tujuan = sesudahSimpan(sesi);
    buka(tujuan);
    if (!hitungJawaban(sesi).belum) pesan('Semua soal sudah dijawab. Tekan "Selesai Ujian" bila sudah yakin.');
  }
  // Deklarasi fungsi, bukan const: tombolnya dirangkai lebih awal di atas.
  function lewati() {
    pindah(sesudahLewat(sesi));
  }

  /** Tanda ini hanya pengingat: jawaban yang sudah disimpan tetap dinilai. */
  function tandaiRagu(ya) {
    if (usai || terkunci) return;
    sesi.ragu[sesi.aktif] = ya;
    simpan();
    perbarui();
  }

  async function mintaSelesai() {
    if (usai || terkunci || !await amankanPilihan()) return;
    simpan();
    perbarui();
    const { dijawab, belum, ragu } = hitungJawaban(sesi);
    const rincian = Object.entries(kosongPerSubtes(sesi)).filter(([, k]) => k).map(([s, k]) => `${s} ${k}`).join(', ');
    const ya = await tanya({
      judul: 'Selesaikan ujian?',
      isi: [
        h('p', {}, `Anda menjawab ${dijawab} dari ${n} soal. Sisa waktu ${tulisJam(sisaMs(sesi))}.`),
        belum > 0 && h('p', {}, h('b', {}, `${belum} soal belum dijawab`), ` (${rincian}) dan bernilai 0. Jawaban salah tidak mengurangi nilai, jadi lebih baik diisi semua.`),
        ragu > 0 && h('p', {}, h('b', {}, `${ragu} soal masih Anda tandai ragu-ragu.`), ' Jawaban yang sudah disimpan tetap dinilai.'),
      ],
      ya: 'Ya, saya sudah selesai',
      tidak: 'Tidak, lanjutkan menjawab',
      tetap: true,
    });
    if (ya) akhiri(false);
  }

  async function akhiri(habis) {
    if (usai || terkunci) return;
    hitungDetik();
    simpan();
    usai = true;
    bersih();
    document.querySelectorAll('dialog').forEach((d) => { if (d.open) d.close(''); });
    try {
      const r = await selesaikanTes(sesi);
      if (habis) pesan('Waktu habis. Semua jawaban yang sudah disimpan dinilai.');
      gantiRute(`hasil/${r.id}`);
    } catch {
      pesan('Nilai belum bisa dihitung. Jawaban Anda aman, muat ulang halaman untuk mencoba lagi.');
    }
  }

  function ubahHuruf(arah) {
    const { setelan } = simpanan.data;
    setelan.huruf = Math.min(3, Math.max(-1, setelan.huruf + arah));
    simpanan.simpan();
    terapkanSetelan();
  }

  // ---- daftar soal di ponsel ----
  function bukaPanel() {
    elPanel.classList.add('buka');
    gulirNomor();
    kotak[sesi.aktif].focus();
  }
  function tutupPanel() {
    if (!elPanel.classList.contains('buka')) return;
    elPanel.classList.remove('buka');
    bukaDaftar.focus({ preventScroll: true });
  }

  // ---- waktu ----
  function detak() {
    const sisa = sisaMs(sesi);
    elJam.textContent = tulisJam(sisa);
    elWaktu.classList.toggle('mepet', sisa <= 5 * 60000);
    for (const m of [10, 5, 1]) {
      if (sisa <= m * 60000 && sisa > (m - 1) * 60000 && sesi.durasi > m * 60000 && !ingat.has(m)) {
        ingat.add(m);
        const { belum } = hitungJawaban(sesi);
        if (belum && m > 1) pesan(`Sisa ${m} menit. ${belum} soal belum dijawab.`);
        else elUmum.textContent = `Sisa waktu ${m} menit.`;
      }
    }
    if (sisa <= 0 && !terkunci) akhiri(true);
  }

  // ---- papan ketik ----
  function tombol(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || terkunci) return;
    const k = e.key.toLowerCase();
    if (elPanel.classList.contains('buka')) {
      if (k === 'escape') tutupPanel();
      return;
    }
    const idx = HURUF.includes(k) ? HURUF.indexOf(k) : /^[1-5]$/.test(k) ? Number(k) - 1 : -1;
    if (idx >= 0) {
      const r = elSoal.querySelectorAll('input[type="radio"]')[idx];
      r.checked = true;
      r.focus();
      draf = idx;
      tutupTeguran?.();
    } else if (k === 'enter' && !(e.target instanceof HTMLButtonElement)) simpanLanjut();
    else if (k === 'l') lewati();
    else if (k === 'r') elSoal.querySelector('.cat-ragu input').click();
    else if (k === 'arrowleft' && e.target.type !== 'radio') pindah(Math.max(0, sesi.aktif - 1));
    else if (k === 'arrowright' && e.target.type !== 'radio') pindah(Math.min(n - 1, sesi.aktif + 1));
    else return;
    e.preventDefault();
  }

  // ---- tab lain, tab tersembunyi, dan penutupan ----
  function tersembunyi() {
    hitungDetik();
    terlihat = document.visibilityState === 'visible';
    simpan();
  }
  function tabLain(e) {
    if (e.key !== KUNCI_SIMPANAN.ujian || usai) return;
    if (e.newValue === null) {
      usai = true;
      bersih();
      simpanan.muatUlang();
      gantiRute(simpanan.data.riwayat.some((r) => r.id === sesi.id) ? `hasil/${sesi.id}` : '');
      return;
    }
    let lain;
    try { lain = JSON.parse(e.newValue).tab; } catch { return; }
    if (lain === TAB || terkunci) return;
    terkunci = true;
    document.querySelectorAll('dialog').forEach((d) => { if (d.open) d.close(''); });
    tanya({
      judul: 'Ujian dibuka di tempat lain',
      isi: h('p', {}, 'Ujian ini juga terbuka di tab lain. Supaya jawaban tidak saling menimpa, pakai satu saja. Waktu tetap berjalan.'),
      ya: 'Lanjutkan di sini',
      tidak: 'Biarkan di tab lain',
    }).then((ya) => (ya ? pergi('ujian') : pergi('')));
  }

  const jam = setInterval(detak, 500);
  document.addEventListener('keydown', tombol);
  document.addEventListener('visibilitychange', tersembunyi);
  addEventListener('pagehide', tersembunyi);
  addEventListener('storage', tabLain);
  function bersih() {
    clearInterval(jam);
    document.removeEventListener('keydown', tombol);
    document.removeEventListener('visibilitychange', tersembunyi);
    removeEventListener('pagehide', tersembunyi);
    removeEventListener('storage', tabLain);
  }

  perbarui();
  gambarSoal();
  detak();
  return {
    el,
    judul: 'Ujian',
    polos: true,
    tutup: () => {
      tutupTeguran?.();
      if (!usai) {
        hitungDetik();
        simpan();
      }
      bersih();
    },
  };
}
