// Halaman nilai: lolos atau belum, apa yang perlu dipelajari, dan langkah berikutnya.
import { simpanan, pergi } from '../konteks.js';
import { SEMUA_PAKET, muatSoal } from '../bank.js';
import { judulTes, catatanTes, ubahCatatan, mintaSaranAi, saranBerjalan } from '../alur.js';
import { perluUlang } from '../penilaian.js';
import { analisaAturan } from '../analisa.js';
import { SUBTOPIK } from '../skd.js';
import { URAIAN_AI, SEBAB } from '../ai.js';
import { h, pesan, tanya, tulisWaktu, tulisDurasi } from '../util.js';
import { batangNilai, barisPilihan, kembaliKe, tidakDitemukan } from './bagian.js';

export async function tampilHasil(id) {
  const r = simpanan.data.riwayat.find((x) => x.id === id);
  if (!r) return tidakDitemukan('Nilai tes');
  const peta = await muatSoal(r.soal);
  const { ambang, pelajari, tips } = analisaAturan(r);
  const salah = r.soal.filter((sid, i) => perluUlang(peta.get(sid), r.jawaban[i])).length;
  const berikut = r.jenis === 'paket' && SEMUA_PAKET.includes(r.paket + 1) ? r.paket + 1 : null;

  const vonis = ambang.lolos === null
    ? ['netral', 'Nilai Anda sudah keluar', 'Formasi olahragawan berprestasi tidak punya nilai minimal tetap. Bandingkan dengan nilai Anda sebelumnya.']
    : ambang.lolos
      ? ['lolos', 'Selamat, Anda lolos nilai minimal', 'Di tes sebenarnya peserta masih diperingkat, jadi terus naikkan nilai Anda.']
      : ['belum', 'Belum lolos nilai minimal', 'Tidak apa-apa. Lihat bagian yang kurang, pelajari pembahasannya, lalu coba lagi.'];

  const hapus = async () => {
    const ya = await tanya({ judul: 'Hapus nilai ini?', isi: h('p', {}, `${judulTes(r)}, nilai ${r.hasil.total}, ${tulisWaktu(r.selesai)}. Catatan Anda di halaman ini ikut terhapus.`), ya: 'Hapus nilai', tidak: 'Batal', bahaya: true });
    if (!ya) return;
    const { data } = simpanan;
    data.riwayat = data.riwayat.filter((x) => x.id !== id);
    data.catatan = data.catatan.filter((c) => c.percobaan !== id);
    simpanan.simpan();
    pergi('riwayat');
  };

  const catatan = kotakCatatan(r);
  const el = h('div', { class: 'halaman' },
    kembaliKe('riwayat', 'Semua nilai'),
    h('section', { class: `vonis vonis-${vonis[0]}` },
      h('p', { class: 'vonis-tes' }, `${judulTes(r)}, ${tulisWaktu(r.selesai)}`),
      h('h1', {}, vonis[1]),
      h('p', { class: 'vonis-nilai' }, h('b', {}, String(r.hasil.total)), ` dari ${r.hasil.maks}`),
      h('p', {}, vonis[2])),
    h('section', { class: 'kertas' }, h('h2', {}, 'Nilai per bagian'),
      batangNilai(r.hasil, ambang),
      ambang.perkiraan && h('p', { class: 'kecil redup' }, 'Tes ini lebih pendek dari ujian asli, jadi nilai minimalnya disesuaikan dan hanya perkiraan.')),
    salah > 0
      ? h('a', { class: 'tombol tombol-utama tombol-besar', href: `#/pembahasan/${r.id}/salah` }, `Lihat pembahasan ${salah} soal yang kurang tepat`)
      : h('a', { class: 'tombol tombol-utama tombol-besar', href: `#/pembahasan/${r.id}/semua` }, 'Lihat pembahasan'),
    pelajari.length > 0 && h('section', { class: 'bagian' }, h('h2', {}, 'Pelajari ini dulu'),
      h('p', { class: 'redup' }, 'Topik yang paling bisa menaikkan nilai Anda.'),
      h('div', { class: 'pilihan' }, pelajari.map((x) => barisPilihan({
        rute: `materi/${x.s}`,
        judul: SUBTOPIK[x.s].nama,
        uraian: x.subtes === 'TKP' ? `${x.nilai} dari ${x.maks} poin` : `${x.benar} dari ${x.jumlah} soal benar`,
      })))),
    h('section', { class: 'bagian' }, h('h2', {}, 'Pemakaian waktu'),
      h('p', {}, `Anda memakai ${tulisDurasi((r.selesai - r.mulai) / 1000)} dari ${tulisDurasi(r.durasi / 1000)}${r.habis ? ' (waktu habis)' : ''}.`),
      h('ul', {}, tips.map((x) => h('li', {}, x)))),
    kotakAi(r),
    catatan.el,
    h('div', { class: 'tumpuk' },
      berikut && h('a', { class: 'tombol tombol-besar', href: `#/mulai/paket-${berikut}` }, `Lanjut ke Paket ${berikut}`),
      r.jenis !== 'acak' && h('a', { class: 'tombol tombol-besar', href: `#/mulai/${r.jenis === 'kilat' ? 'kilat' : `paket-${r.paket}`}` }, r.jenis === 'kilat' ? 'Tes singkat lagi' : `Ulangi ${judulTes(r)}`)),
    h('p', {}, h('button', { type: 'button', class: 'tombol-teks tombol-teks-bahaya', onclick: hapus }, 'Hapus nilai ini')));
  return { el, judul: 'Nilai', tutup: catatan.tutup, tahan: catatan.sedangMenulis };
}

/** Saran AI hanya diminta bila pengguna menekan tombolnya; uraian datanya terbaca lebih dulu. */
function kotakAi(r) {
  const el = h('section', { class: 'bagian saran' });
  const tunggu = (janji) => {
    el.replaceChildren(h('h2', {}, 'Saran belajar dari AI'), h('p', { role: 'status' }, 'AI sedang menulis saran untuk Anda. Biasanya kurang dari satu menit.'));
    janji.then(({ ai, sebab }) => (ai ? tampil(ai) : ajakan(SEBAB[sebab] || SEBAB.gagal)));
  };
  const ajakan = (galat) => el.replaceChildren(h('h2', {}, 'Saran belajar dari AI'),
    h('p', {}, 'AI membaca angka nilai Anda, lalu menuliskan saran cara belajar.'),
    ...(galat ? [h('p', { class: 'galat', role: 'alert' }, galat)] : []),
    h('button', { type: 'button', class: 'tombol', onclick: () => tunggu(mintaSaranAi(r.id)) }, galat ? 'Coba lagi' : 'Minta saran AI'),
    h('details', { class: 'lipat-kecil' }, h('summary', {}, 'Data apa yang dikirim?'), h('p', { class: 'kecil redup' }, URAIAN_AI)));
  const tampil = (ai) => el.replaceChildren(h('h2', {}, 'Saran belajar dari AI'),
    h('p', {}, ai.ringkasan),
    h('ol', {}, ai.fokus.map((f) => h('li', {}, h('a', { href: `#/materi/${f.s}` }, SUBTOPIK[f.s].nama), `: ${f.saran}`))),
    ...(ai.waktu ? [h('p', {}, ai.waktu)] : []),
    h('p', { class: 'kecil redup' }, 'Ditulis AI, jadi bisa keliru. Cocokkan dengan pembahasan soal.'));
  const lama = catatanTes(r.id)?.ai;
  const proses = saranBerjalan(r.id);
  if (lama) tampil(lama);
  else if (proses) tunggu(proses);
  else ajakan();
  return el;
}

function kotakCatatan(r) {
  let jeda;
  const status = h('p', { class: 'kecil redup', role: 'status' });
  const isi = () => catatanTes(r.id)?.tulisan ?? '';
  const simpan = () => {
    clearTimeout(jeda);
    jeda = null;
    if (area.value === isi() || !simpanan.data.riwayat.some((x) => x.id === r.id)) return;
    status.textContent = ubahCatatan(r, { tulisan: area.value.slice(0, 20000) }) ? 'Tersimpan.' : 'Belum bisa disimpan di perangkat ini.';
  };
  const area = h('textarea', {
    id: 'catatan', maxlength: '20000', placeholder: 'Misalnya rumus yang sering lupa.',
    oninput: () => { status.textContent = 'Menyimpan…'; clearTimeout(jeda); jeda = setTimeout(simpan, 600); },
    onblur: simpan,
  });
  area.value = isi();
  return {
    el: h('section', { class: 'bagian' }, h('h2', {}, h('label', { for: 'catatan' }, 'Catatan Anda')), area, status),
    tutup: simpan,
    sedangMenulis: () => Boolean(jeda) || document.activeElement === area,
  };
}

/** Catatan dari versi lama yang tidak lagi terhubung ke satu hasil tes. */
export function daftarCatatanLama(ulangi) {
  const { data } = simpanan;
  const sisa = data.catatan.filter((c) => c.tulisan.trim() && !data.riwayat.some((r) => r.id === c.percobaan));
  if (!sisa.length) return null;
  const hapus = async (c) => {
    const ya = await tanya({ judul: 'Hapus catatan ini?', isi: h('p', {}, 'Tulisan di catatan ini tidak bisa dikembalikan.'), ya: 'Hapus catatan', tidak: 'Batal', bahaya: true });
    if (!ya) return;
    simpanan.data.catatan = simpanan.data.catatan.filter((x) => x.id !== c.id);
    simpanan.simpan();
    pesan('Catatan dihapus.');
    ulangi();
  };
  return h('section', { class: 'bagian' }, h('h2', {}, 'Catatan lama'),
    sisa.map((c) => h('details', { class: 'lipat' }, h('summary', {}, `${c.judul}, ${tulisWaktu(c.dibuat)}`),
      h('p', { class: 'tulisan' }, c.tulisan),
      h('button', { type: 'button', class: 'tombol-teks tombol-teks-bahaya', onclick: () => hapus(c) }, 'Hapus catatan ini'))));
}
