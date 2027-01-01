// Ringkasan status pemeriksaan soal. Ditulis oleh alat/status.mjs, jangan disunting.
/** @typedef {{ jumlah: number, sepakat: number, dicekMesin: number, ditinjauManusia: number, draf: number }} HitungMutu */
/** @type {{ semua: HitungMutu, subtes: Record<Subtes, HitungMutu>, sampel: { jumlah: number, benar: number, bawah: number } }} */
export const MUTU = {
  semua: {
    jumlah: 2200,
    sepakat: 1735,
    dicekMesin: 1735,
    ditinjauManusia: 0,
    draf: 465
  },
  subtes: {
    TWK: {
      jumlah: 600,
      sepakat: 596,
      dicekMesin: 596,
      ditinjauManusia: 0,
      draf: 4
    },
    TIU: {
      jumlah: 700,
      sepakat: 579,
      dicekMesin: 579,
      ditinjauManusia: 0,
      draf: 121
    },
    TKP: {
      jumlah: 900,
      sepakat: 560,
      dicekMesin: 560,
      ditinjauManusia: 0,
      draf: 340
    }
  },
  sampel: {
    jumlah: 0,
    benar: 0,
    bawah: 0
  }
};
