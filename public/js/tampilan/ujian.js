// Layar ujian. Tata letak dan perilaku mengikuti panduan CAT BKN (lihat RISET.md bagian 4).
import { simpanan, TAB, pergi, gantiRute, terapkanSetelan } from '../konteks.js';
import { muatBank } from '../bank.js';
import { selesaikanTes, judulTes } from '../alur.js';
import { sisaMs, hitungJawaban, kosongPerSubtes, rentangSubtes, SARING_NOMOR, sesudahSimpan, sesudahLewat, catatWaktu, catatPindah } from '../ujian.js';
import { SUBTOPIK, LABEL_OPSI } from '../skd.js';
import { h, pesan, tanya, tulisJam } from '../util.js';
import { pokokSoal, opsiSoal, kertasBuram } from './soal.js';
import { KUNCI_SIMPANAN } from '../simpanan.js';

const HURUF = ['a', 'b', 'c', 'd', 'e'];

export async function tampilUjian() {
  const { peta } = await muatBank();
  const sesi = simpanan.bacaUjian(); // dibaca sesudah menunggu supaya tidak basi
  if (!sesi) {
    gantiRute('');
    return { el: h('p', { class: 'memuat' }, 'Tidak ada ujian yang sedang berjalan.') };
  }
  sesi.tab = TAB;
  simpanan.simpanUjian(sesi);

  const n = sesi.soal.length;
  const bantu = !sesi.ketat; // alat yang tidak ada di panduan CAT BKN
  let saring = 'semua';
  let buramBuka = false;
  let draf = null; // pilihan yang belum disimpan
  let masuk = performance.now();
  let terlihat = document.visibilityState === 'visible';
  let usai = false;
  let terkunci = false;
  const ingat = new Set(); // peringatan sisa waktu yang sudah diumumkan

  // ---- bagian yang diperbarui ----
  const elWaktu = h('div', { class: 'cat-waktu', role: 'timer', 'aria-label': 'Sisa waktu' });
  const elUmum = h('div', { class: 'tersembunyi', 'aria-live': 'assertive' });
  const elDijawab = h('dd', { class: 'hijau' });
  const elBelum = h('dd', { class: 'merah' });
  const elSelesai = h('button', { type: 'button', class: 'cat-selesai', onclick: mintaSelesai }, 'Selesai Ujian');
  const elSoal = h('div', { class: 'cat-isi-soal' });
  const elRagu = h('input', { type: 'checkbox', onchange: () => { sesi.ragu[sesi.aktif] = elRagu.checked; simpan(); perbarui(); } });
  const kotak = sesi.soal.map((id, i) => h('button', { type: 'button', onclick: () => { pindah(i); tutupPanel(); } }));
  const elPanelIsi = h('div', { class: 'cat-panel-isi', id: 'panel-nomor' });
  const elPanel = h('nav', { class: 'cat-panel', 'aria-label': 'Nomor soal' }, elPanelIsi);
  const elNomor = h('div', { class: 'cat-nomor' }, kotak);
  const sakelar = h('button', { type: 'button', class: 'tombol tombol-kecil cat-sakelar', 'aria-expanded': 'true', 'aria-controls': 'panel-nomor', onclick: alihPanel }, 'Sembunyikan');
  const rentang = rentangSubtes(sesi);
  const lompat = rentang.map(({ s, awal, akhir }) => h('button', { type: 'button', 'aria-label': `Lompat ke ${s}, nomor ${awal + 1} sampai ${akhir + 1}`, onclick: () => { pindah(awal); tutupPanel(); } }, h('b', {}, s), `${awal + 1}–${akhir + 1}`));
  const tombolSaring = Object.keys(SARING_NOMOR).map((k) => h('button', { type: 'button', onclick: () => { saring = k; perbarui(); } }));
  const elNihil = h('p', { class: 'cat-legenda', role: 'status' });
  elPanelIsi.append(
    h('button', { type: 'button', class: 'tombol tombol-utama cat-tutup-panel', onclick: tutupPanel }, 'Kembali ke soal'),
    ...(bantu ? [
      h('div', { class: 'cat-lompat', role: 'group', 'aria-label': 'Lompat ke subtes' }, lompat),
      h('div', { class: 'cat-saring', role: 'group', 'aria-label': 'Saring nomor soal' }, tombolSaring),
      elNihil] : []),
    elNomor,
    h('div', { class: 'cat-panel-alat' },
      h('button', { type: 'button', class: 'cat-bulat', 'aria-label': 'Soal sebelumnya', onclick: () => pindah(Math.max(0, sesi.aktif - 1)) }, '←'),
      h('button', { type: 'button', class: 'cat-bulat', 'aria-label': 'Soal berikutnya', onclick: () => pindah(Math.min(n - 1, sesi.aktif + 1)) }, '→')),
    h('p', { class: 'cat-legenda' }, `Hijau: sudah dijawab. Merah: belum.${sesi.ketat ? '' : ' Sudut kuning: ragu-ragu.'}`));
  elPanel.append(h('div', { class: 'cat-panel-alat' }, sakelar));

  const info = (label, isi, kelas = '') => h('div', { class: kelas }, h('dt', { class: kelas.includes('hijau') || kelas.includes('merah') ? kelas : null }, label), isi instanceof Node ? isi : h('dd', {}, isi));
  const el = h('div', { class: 'cat' },
    h('header', { class: 'cat-kepala' },
      h('div', { class: 'cat-kepala-isi' },
        h('div', { class: 'cat-merek' }, h('b', {}, `Lolosin · ${judulTes(sesi)}`), h('small', {}, 'Simulasi latihan, bukan aplikasi resmi BKN')),
        h('dl', { class: 'cat-info' },
          info('Nomor Peserta', sesi.nomor, 'nomor opsional'),
          info('Nama Peserta', sesi.nama || 'Peserta', 'nama'),
          info('Batas Waktu', `${Math.round(sesi.durasi / 60000)} menit`, 'opsional'),
          info('Jumlah Soal', String(n)),
          info('Soal Dijawab', elDijawab, 'hijau'),
          info('Belum Dijawab', elBelum, 'merah')),
        h('div', { class: 'cat-akhir' }, elSelesai, elWaktu))),
    h('div', { class: 'cat-badan' },
      h('div', { class: 'cat-soal' }, elSoal,
        h('div', { class: 'cat-tombol' },
          h('button', { type: 'button', class: 'cat-biru', onclick: simpanLanjut }, 'Simpan dan Lanjutkan'),
          h('button', { type: 'button', class: 'cat-biru', onclick: lewati }, 'Lewatkan Soal Ini'),
          !sesi.ketat && h('label', { class: 'cat-ragu' }, elRagu, 'Ragu-ragu'),
          h('button', { type: 'button', class: 'tombol cat-buka-panel', onclick: bukaPanel }, 'Nomor soal'))),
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
    const { dijawab, belum } = hitungJawaban(sesi);
    elDijawab.textContent = String(dijawab);
    elBelum.textContent = String(belum);
    elSelesai.disabled = sesi.ketat && belum > 0;
    elSelesai.title = elSelesai.disabled ? 'Mode ketat: tombol aktif setelah semua soal terjawab' : '';
    kotak.forEach((b, i) => {
      const j = sesi.jawaban[i];
      b.className = `${j === null ? '' : 'ada'}${sesi.ragu[i] && !sesi.ketat ? ' ragu' : ''}`.trim();
      b.replaceChildren(String(i + 1), ...(j === null ? [] : [h('i', {}, LABEL_OPSI[j])]));
      b.setAttribute('aria-label', `Soal ${i + 1}, ${j === null ? 'belum dijawab' : `dijawab ${LABEL_OPSI[j]}`}${sesi.ragu[i] && !sesi.ketat ? ', ragu-ragu' : ''}`);
      tandai(b, i === sesi.aktif);
      b.hidden = bantu && i !== sesi.aktif && !SARING_NOMOR[saring][1](sesi, i);
    });
    if (!bantu) return;
    lompat.forEach((b, k) => tandai(b, sesi.aktif >= rentang[k].awal && sesi.aktif <= rentang[k].akhir));
    Object.entries(SARING_NOMOR).forEach(([k, [label, cocok]], x) => {
      const jumlah = sesi.soal.filter((_, i) => cocok(sesi, i)).length;
      tombolSaring[x].textContent = `${label} ${jumlah}`;
      tombolSaring[x].setAttribute('aria-pressed', String(k === saring));
      if (k === saring) elNihil.textContent = jumlah ? '' : `Tidak ada soal pada saringan "${label}". Nomor yang tampil adalah soal yang sedang dibuka.`;
    });
  }
  function tandai(tombol, ya) {
    if (ya) tombol.setAttribute('aria-current', 'true');
    else tombol.removeAttribute('aria-current');
  }

  function gambarSoal(fokus) {
    const q = peta.get(sesi.soal[sesi.aktif]);
    draf = sesi.jawaban[sesi.aktif];
    elRagu.checked = sesi.ragu[sesi.aktif];
    const legenda = h('legend', { tabindex: '-1' }, `Soal No. ${sesi.aktif + 1}`);
    elSoal.replaceChildren(
      h('div', { class: 'cat-submateri' }, h('div', {}, `${q.subtes} · ${SUBTOPIK[q.subtopik].nama}`), h('span', { class: 'cat-alat' }, `Soal ${sesi.aktif + 1} dari ${n}`,
        h('button', { type: 'button', 'aria-label': 'Perkecil huruf', onclick: () => ubahHuruf(-1) }, 'A−'),
        h('button', { type: 'button', 'aria-label': 'Perbesar huruf', onclick: () => ubahHuruf(1) }, 'A+'))),
      h('fieldset', { class: 'cat-kotak' }, legenda, pokokSoal(q), opsiSoal(q, { terpilih: draf, saatPilih: (i) => { draf = i; } })),
      ...(bantu ? [kertasBuram({
        isi: sesi.buram[sesi.aktif],
        buka: buramBuka,
        saatIsi: (t) => { sesi.buram[sesi.aktif] = t; },
        saatAlih: (buka) => { buramBuka = buka; },
        saatLepas: simpan,
      })] : []));
    if (fokus) {
      legenda.focus({ preventScroll: true });
      scrollTo(0, 0);
    }
    kotak[sesi.aktif].scrollIntoView({ block: 'nearest' });
  }

  function pindah(i, { tersimpan = false } = {}) {
    if (usai || terkunci) return;
    if (!tersimpan && draf !== sesi.jawaban[sesi.aktif]) {
      pesan(`Pilihan di soal ${sesi.aktif + 1} belum disimpan. Tekan "Simpan dan Lanjutkan" supaya tercatat.`);
    }
    hitungDetik();
    sesi.aktif = i;
    simpan();
    perbarui();
    gambarSoal(true);
  }

  function simpanLanjut() {
    if (usai || terkunci) return;
    if (draf === null) {
      pesan('Pilih salah satu jawaban dulu, atau tekan "Lewatkan Soal Ini".');
      return;
    }
    sesi.jawaban[sesi.aktif] = draf;
    const tujuan = sesudahSimpan(sesi);
    if (tujuan === sesi.aktif) pesan('Jawaban tersimpan. Semua soal sudah terjawab.');
    pindah(tujuan, { tersimpan: true });
  }
  // Deklarasi fungsi, bukan const: tombolnya dirangkai lebih awal di atas.
  function lewati() {
    pindah(sesudahLewat(sesi));
  }

  async function mintaSelesai() {
    const { dijawab, belum, ragu } = hitungJawaban(sesi);
    const kosong = kosongPerSubtes(sesi);
    const rincian = Object.entries(kosong).filter(([, k]) => k).map(([s, k]) => `${s} ${k}`).join(', ');
    const ya = await tanya({
      judul: 'Selesaikan ujian?',
      isi: [
        h('p', {}, `Terjawab ${dijawab} dari ${n} soal. Sisa waktu ${tulisJam(sisaMs(sesi))}.`),
        draf !== sesi.jawaban[sesi.aktif] && h('p', {}, h('b', {}, `Pilihan di soal ${sesi.aktif + 1} belum disimpan`), ' dan tidak ikut dinilai. Untuk menyimpannya, tekan "Tidak" lalu "Simpan dan Lanjutkan".'),
        belum > 0 && h('p', {}, h('b', {}, `${belum} soal masih kosong dan bernilai 0`), ` (${rincian}). Jawaban salah tidak mengurangi nilai.`),
        kosong.TKP > 0 && h('p', {}, 'Di TKP semua pilihan bernilai 1 sampai 5, jadi soal yang dikosongkan pasti kehilangan poin.'),
        ragu > 0 && !sesi.ketat && h('p', {}, `${ragu} soal masih ditandai ragu-ragu.`),
      ],
      ya: 'Ya (Saya sudah selesai menjawab soal)',
      tidak: 'Tidak (Saya ingin melanjutkan menjawab soal)',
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
      if (habis) pesan('Waktu habis. Semua jawaban yang sudah disimpan dinilai otomatis.');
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

  // ---- panel ----
  function alihPanel() {
    const tutup = elPanel.classList.toggle('tutup');
    elPanelIsi.hidden = tutup;
    sakelar.textContent = tutup ? 'Nomor soal' : 'Sembunyikan';
    sakelar.setAttribute('aria-expanded', String(!tutup));
  }
  function bukaPanel() {
    elPanelIsi.hidden = false;
    elPanel.classList.add('buka');
    kotak[sesi.aktif].focus();
  }
  function tutupPanel() {
    elPanel.classList.remove('buka');
  }

  // ---- waktu ----
  function detak() {
    const sisa = sisaMs(sesi);
    elWaktu.textContent = tulisJam(sisa);
    elWaktu.classList.toggle('mepet', sisa <= 5 * 60000);
    for (const m of [10, 5, 1]) {
      if (sisa <= m * 60000 && sisa > (m - 1) * 60000 && sesi.durasi > m * 60000 && !ingat.has(m)) {
        ingat.add(m);
        const { belum } = hitungJawaban(sesi);
        const { TKP } = kosongPerSubtes(sesi);
        if (bantu && belum && m > 1) pesan(`Sisa ${m} menit. ${belum} soal masih kosong${TKP ? `, ${TKP} di antaranya TKP` : ''}.`);
        else elUmum.textContent = `Sisa waktu ${m} menit.`;
      }
    }
    if (sisa <= 0 && !terkunci) akhiri(true);
  }

  // ---- papan ketik ----
  function tombol(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || terkunci) return;
    if (e.target.closest?.('textarea, summary')) return; // sedang menulis di kertas buram
    const k = e.key.toLowerCase();
    const idx = HURUF.includes(k) ? HURUF.indexOf(k) : /^[1-5]$/.test(k) ? Number(k) - 1 : -1;
    if (idx >= 0) {
      const r = elSoal.querySelectorAll('input[type="radio"]')[idx];
      r.checked = true;
      r.focus();
      draf = idx;
    } else if (k === 'enter' && !(e.target instanceof HTMLButtonElement)) simpanLanjut();
    else if (k === 'l') lewati();
    else if (k === 'r' && !sesi.ketat) elRagu.click();
    else if (k === 'arrowleft' && e.target.type !== 'radio') pindah(Math.max(0, sesi.aktif - 1));
    else if (k === 'arrowright' && e.target.type !== 'radio') pindah(Math.min(n - 1, sesi.aktif + 1));
    else return;
    e.preventDefault();
  }

  // ---- tab lain, tab tersembunyi, dan penutupan ----
  function tersembunyi() {
    hitungDetik();
    const tadi = terlihat;
    terlihat = document.visibilityState === 'visible';
    if (tadi && !terlihat && !terkunci) catatPindah(sesi);
    simpan();
    if (!tadi && terlihat && sesi.pindah) pesan(`Anda tadi meninggalkan layar ujian (${sesi.pindah} kali). Waktu tetap berjalan.`);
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
    tanya({
      judul: 'Ujian dibuka di tab lain',
      isi: h('p', {}, 'Supaya jawaban tidak saling menimpa, tab ini dihentikan sementara. Waktu tetap berjalan.'),
      ya: 'Lanjutkan di tab ini',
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
  gambarSoal(false);
  detak();
  return {
    el,
    judul: 'Ujian',
    polos: true,
    tutup: () => {
      if (!usai) {
        hitungDetik();
        simpan();
      }
      bersih();
    },
  };
}
