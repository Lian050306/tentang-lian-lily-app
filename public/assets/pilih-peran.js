(function () {
  const btnVisitor = document.getElementById('btn-role-visitor');
  const btnAdmin = document.getElementById('btn-role-admin');
  const modal = document.getElementById('admin-pin-modal');
  const btnClose = document.getElementById('btn-close-pin');
  const pwInput = document.getElementById('admin-pin-input');
  const pwError = document.getElementById('pin-error');
  const btnSubmit = document.getElementById('btn-submit-pin');
  const ADMIN_HOME = '../admin/AdminPemilik.html';

  // Pengunjung: tanpa sandi
  btnVisitor.addEventListener('click', () => LL.setVisitor());

  btnAdmin.addEventListener('click', () => {
    pwError.hidden = true;
    pwInput.value = '';
    modal.hidden = false;
    pwInput.focus();
  });
  btnClose.addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });

  let busy = false;
  async function submit(e) {
    if (e) e.preventDefault();
    if (busy) return;
    const pw = pwInput.value;
    if (!pw) { pwError.textContent = 'Masukkan sandi admin dulu.'; pwError.hidden = false; return; }
    busy = true;
    btnSubmit.style.opacity = '0.6';
    try {
      const r = await LL.api('/api/admin/login', { method: 'POST', body: { password: pw } });
      LL.setAdmin(r.token);
      if (!LL.isAdmin()) {
        throw new Error('Login berhasil, tetapi browser tidak bisa menyimpannya (localStorage diblokir). Izinkan data situs / jangan pakai mode private.');
      }
      location.href = ADMIN_HOME;
    } catch (err) {
      pwError.textContent = err.message;
      pwError.hidden = false;
      pwInput.select();
    } finally {
      busy = false;
      btnSubmit.style.opacity = '';
    }
  }
  btnSubmit.addEventListener('click', submit);
  pwInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(e); });
  window.__pilihPeranReady = true;
})();