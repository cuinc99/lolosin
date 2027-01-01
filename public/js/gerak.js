// Gerak antarlayar dan di dalam layar. Semuanya diam bila perangkat meminta gerak dikurangi.
// Isi selalu diganti lebih dulu, baru digerakkan, jadi gerak tidak pernah menahan ketukan berikutnya.

const LEMBUT = 'cubic-bezier(0.2, 0, 0, 1)';
export const LAMA_KELUAR = 90;
const LAMA_MASUK = 220;

const diam = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const jeda = (ms) => new Promise((selesai) => { setTimeout(selesai, ms); });

/** @typedef {'maju'|'mundur'|'setara'|'isi'} Arah */
/** Dari mana layar baru datang. `isi`: menggantikan kerangka tunggu di tempat yang sama. */
const ASAL = { maju: '20px 0', mundur: '-20px 0', setara: '0 10px', isi: '0 0' };

/**
 * Memudarkan elemen yang baru dipasang sambil menggesernya ke tempatnya.
 * @param {Element|Element[]} el @param {{ dari?: string, lama?: number, tunda?: number }} [p] `dari`: nilai CSS `translate` awal
 */
export function munculkan(el, { dari = '0 8px', lama = LAMA_MASUK, tunda = 0 } = {}) {
  if (diam()) return;
  for (const x of [el].flat()) {
    x?.animate?.([{ opacity: 0, translate: dari }, { opacity: 1, translate: '0 0' }], { duration: lama, delay: tunda, easing: LEMBUT, fill: 'backwards' });
  }
}

/** Memudarkan elemen lama. Selesai menurut jam, bukan menurut animasi: di tab tersembunyi animasi berhenti. */
export async function pudarkan(el, lama = LAMA_KELUAR) {
  if (!el?.animate || diam()) return;
  el.animate([{ opacity: 0 }], { duration: lama, easing: 'ease-out', fill: 'forwards' });
  await jeda(lama);
}

/** Memasukkan layar baru. Layar ujian hanya dipudarkan: menggesernya akan ikut menggeser bilah tombol yang menempel di bawah. */
export function masukkanLayar(wadah, el, arah, polos) {
  if (diam()) return;
  munculkan(el, { dari: polos ? '0 0' : ASAL[arah] });
  wadah.classList.add('bergerak'); // pergeseran tidak boleh melebarkan halaman
  setTimeout(() => wadah.classList.remove('bergerak'), LAMA_MASUK);
}

export const gulirKe = (el) => el.scrollIntoView({ block: 'center', behavior: diam() ? 'auto' : 'smooth' });

/**
 * Mengingat alamat yang dilewati supaya arah gerak sesuai arah perjalanan.
 * Alamat yang pernah dilewati berarti mundur; menu utama memulai jejak baru.
 * @returns {(alamat: string, menuUtama: boolean) => Arah}
 */
export function buatJejak() {
  let jejak = [];
  return (alamat, menuUtama) => {
    const letak = jejak.lastIndexOf(alamat);
    const arah = letak >= 0
      ? (letak === jejak.length - 1 ? 'setara' : 'mundur')
      : (menuUtama || !jejak.length ? 'setara' : 'maju');
    if (letak >= 0) jejak.length = letak + 1;
    else jejak = menuUtama ? [alamat] : [...jejak, alamat];
    return arah;
  };
}
