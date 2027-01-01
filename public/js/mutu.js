// Ringkasan status pemeriksaan soal. Ditulis oleh alat/status.mjs, jangan disunting.
/** @typedef {{ jumlah: number, sepakat: number, dicekMesin: number, ditinjauManusia: number, draf: number }} HitungMutu */
/** @type {{ semua: HitungMutu, subtes: Record<Subtes, HitungMutu>, sampel: { jumlah: number, benar: number, bawah: number } }} */
export const MUTU = {
  semua: {
    jumlah: 2200,
    sepakat: 2198,
    dicekMesin: 2200,
    ditinjauManusia: 0,
    draf: 0
  },
  subtes: {
    TWK: {
      jumlah: 600,
      sepakat: 600,
      dicekMesin: 600,
      ditinjauManusia: 0,
      draf: 0
    },
    TIU: {
      jumlah: 700,
      sepakat: 698,
      dicekMesin: 700,
      ditinjauManusia: 0,
      draf: 0
    },
    TKP: {
      jumlah: 900,
      sepakat: 900,
      dicekMesin: 900,
      ditinjauManusia: 0,
      draf: 0
    }
  },
  sampel: {
    jumlah: 200,
    benar: 200,
    bawah: 98.1
  }
};
