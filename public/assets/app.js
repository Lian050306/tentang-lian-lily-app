// Helper bersama untuk semua halaman (tidak mengubah tampilan).
(function () {
  const LOGIN_PAGE = '../pilih-peran/PilihPeran.html';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }

  const LL = {
    LOGIN_PAGE,
    getToken: () => get('lian_token'),
    isAdmin: () => get('lian_role') === 'admin' && !!get('lian_token'),
    setAdmin(token) { set('lian_role', 'admin'); set('lian_token', token); },
    setVisitor() { set('lian_role', 'visitor'); del('lian_token'); try { sessionStorage.removeItem('lian_history_token'); } catch (e) {} },
    clearSession() { del('lian_role'); del('lian_token'); try { sessionStorage.removeItem('lian_history_token'); } catch (e) {} },

    esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },

    fmtTime(iso) {
      const d = new Date(iso);
      if (isNaN(d)) return '';
      const p = (n) => String(n).padStart(2, '0');
      return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' · ' + p(d.getHours()) + ':' + p(d.getMinutes());
    },

    async api(path, opts) {
      opts = opts || {};
      const headers = { 'Content-Type': 'application/json' };
      const t = LL.getToken();
      if (t) headers.Authorization = 'Bearer ' + t;
      let h = null;
      try { h = sessionStorage.getItem('lian_history_token'); } catch (e) {}
      if (h) headers['X-History-Token'] = h;
      let res;
      try {
        res = await fetch(path, {
          method: opts.method || 'GET',
          headers,
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        });
      } catch (e) {
        const err = new Error('Tidak bisa terhubung ke server. Pastikan backend sudah jalan.');
        err.status = 0;
        throw err;
      }
      let data = null;
      try { data = await res.json(); } catch (e) {}
      if (!res.ok) {
        const err = new Error((data && data.error) || 'Terjadi kesalahan.');
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    },

    // Untuk halaman admin: kalau token tidak valid/kedaluwarsa → kembali ke Pilih Peran.
    async adminApi(path, opts) {
      try {
        return await LL.api(path, opts);
      } catch (e) {
        if (e.status === 401) {
          LL.clearSession();
          location.replace(LOGIN_PAGE);
        }
        throw e;
      }
    },

    // Tampilkan menu Riwayat & Admin di bottom nav kalau login sebagai admin.
    applyAdminNav() {
      if (!LL.isAdmin()) return;
      const navList = document.getElementById('nav-list');
      if (navList) { navList.classList.remove('grid-cols-3'); navList.classList.add('grid-cols-5'); }
      document.querySelectorAll('[data-admin-only]').forEach((el) => { el.hidden = false; });
    },
  };
  window.LL = LL;
})();
