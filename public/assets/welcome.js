(function () {
  // "Ganti Peran" → hapus peran/sesi supaya bisa pilih ulang
  const btn = document.getElementById('btn-ganti-peran');
  if (btn) btn.addEventListener('click', () => LL.clearSession());
})();
