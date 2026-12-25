// Dimuat sebelum halaman digambar supaya tema dan ukuran huruf tidak berkedip.
(function () {
  var s = {};
  try { s = (JSON.parse(localStorage.getItem('lolosin:data')) || {}).setelan || {}; } catch (e) { /* pakai bawaan */ }
  var gelap = s.tema === 'gelap' || (s.tema !== 'terang' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.tema = gelap ? 'gelap' : 'terang';
  document.documentElement.dataset.huruf = [-1, 0, 1, 2, 3].indexOf(s.huruf) < 0 ? 0 : s.huruf;
})();
