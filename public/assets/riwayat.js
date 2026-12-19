(function () {
  // --- Mandiri: tidak butuh LL / app.js ---
  const LOGIN_PAGE = '../pilih-peran/PilihPeran.html';

  function getLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function getSS(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function setSS(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function delLS(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function delSS(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  const token = getLS('lian_token');
  const role = getLS('lian_role');

  if (role !== 'admin' || !token) {
    alert('Kamu belum login sebagai admin. Silakan masuk lewat halaman Pilih Peran.');
    location.replace(LOGIN_PAGE);
    return;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function fmtTime(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const p = (n) => String(n).padStart(2, '0');
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' · ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  async function api(path, opts) {
    opts = opts || {};
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const ht = getSS('lian_history_token');
    if (ht) headers['X-History-Token'] = ht;

    const res = await fetch(path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      const err = new Error((data && data.error) || 'Terjadi kesalahan.');
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  let anonList = [];
  let quizList = [];
  let activeTab = 'pesan';
  let lockOn = false;
  let loaded = false;
  let loadError = '';
  let lastSig = '';

  const panelList = document.getElementById('panel-list');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('search-input');
  const tabPesan = document.getElementById('tab-pesan');
  const tabKuis = document.getElementById('tab-kuis');
  const detailModal = document.getElementById('detail-modal');
  const lockModal = document.getElementById('lock-modal');
  const lockInput = document.getElementById('lock-input');
  const lockError = document.getElementById('lock-error');
  const lockBtn = document.getElementById('btn-lock-submit');
  const pinLabel = document.getElementById('pin-status-label');

  const TAB_ON_PESAN = 'py-gutter-sm px-gutter-md rounded-full bg-gradient-to-r from-aurora-lavender to-aurora-pink text-dark-background shadow-md shadow-aurora-pink/25 transition-transform duration-state-change';
  const TAB_ON_KUIS = 'py-gutter-sm px-gutter-md rounded-full bg-gradient-to-r from-aurora-cyan to-aurora-violet text-dark-background shadow-md shadow-aurora-cyan/25 transition-transform duration-state-change';
  const TAB_OFF = 'py-gutter-sm px-gutter-md rounded-full text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change';

  function setPinLabel() {
    if (pinLabel) pinLabel.textContent = lockOn ? 'Sandi: Aktif' : 'Sandi: Off';
  }

  function setTab(name) {
    activeTab = name === 'kuis' ? 'kuis' : 'pesan';
    if (tabPesan) tabPesan.setAttribute('aria-selected', String(activeTab === 'pesan'));
    if (tabKuis) tabKuis.setAttribute('aria-selected', String(activeTab === 'kuis'));
    if (tabPesan) tabPesan.className = activeTab === 'pesan' ? TAB_ON_PESAN : TAB_OFF;
    if (tabKuis) tabKuis.className = activeTab === 'kuis' ? TAB_ON_KUIS : TAB_OFF;
    try { history.replaceState(null, '', '#' + activeTab); } catch (e) {}
    render();
  }

  async function fetchAll() {
    try {
      const st = await api('/api/admin/settings');
      lockOn = st.historyLock;
      setPinLabel();
      const [m, q] = await Promise.all([api('/api/admin/messages'), api('/api/admin/quizzes')]);
      const sig = JSON.stringify([m.items, q.items]);
      if (lockModal) lockModal.hidden = true;
      loadError = '';
      if (sig !== lastSig || !loaded) {
        lastSig = sig;
        anonList = m.items;
        quizList = q.items;
        loaded = true;
        render();
      }
    } catch (e) {
      if (e.status === 401) {
        delLS('lian_role'); delLS('lian_token');
        alert('Sesi admin habis atau tidak valid. Silakan login lagi.');
        location.replace(LOGIN_PAGE);
        return;
      }
      if (e.status === 403 && e.data && e.data.locked) {
        if (lockModal && lockModal.hidden) {
          if (lockError) lockError.hidden = true;
          if (lockInput) { lockInput.value = ''; lockInput.focus(); }
          lockModal.hidden = false;
        }
        return;
      }
      if (!loaded) {
        loadError = e.message;
        render();
      }
    }
  }

  function render() {
    if (!panelList) return;
    const query = (searchInput && searchInput.value ? searchInput.value.trim().toLowerCase() : '');
    const source = activeTab === 'pesan' ? anonList : quizList;
    const filtered = source.filter((item) =>
      (item.text || '').toLowerCase().includes(query) ||
      (item.badge || '').toLowerCase().includes(query) ||
      (item.detail || '').toLowerCase().includes(query));

    panelList.innerHTML = '';
    if (filtered.length === 0) {
      if (emptyState) {
        const p = emptyState.querySelector('p');
        if (p) p.textContent = loadError || (query ? 'Tidak ada hasil untuk pencarian itu.' : 'Belum ada yang masuk... tunggu kejutan ✨');
        emptyState.hidden = false;
      }
      return;
    }
    if (emptyState) emptyState.hidden = true;

    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'w-full rounded-xl bg-dark-surface-container/65 backdrop-blur-xl border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md hover:border-aurora-lavender/60 transition-colors duration-state-change cursor-pointer';
      const favStyle = item.favorite ? 'style="font-variation-settings: \'FILL\' 1;"' : '';
      card.innerHTML = `
        <header class="flex items-center justify-between gap-gutter-sm">
          <span class="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full ${activeTab === 'pesan' ? 'bg-dark-secondary-container/40 border border-aurora-pink/40 text-dark-secondary' : 'bg-dark-tertiary-container/40 border border-aurora-cyan/40 text-aurora-cyan'} font-body text-label-sm">${esc(item.badge)}</span>
          <span class="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">${esc(fmtTime(item.createdAt))}</span>
        </header>
        <div>
          <p class="font-body text-body-md text-dark-on-surface text-pretty line-clamp-2">${esc(item.text)}</p>
        </div>
        <footer class="flex items-center justify-between pt-gutter-xs border-t border-dark-outline-variant/50">
          <span class="font-body text-label-sm text-aurora-lavender">Ketuk untuk baca penuh</span>
          <div class="flex items-center gap-gutter-sm">
            <button type="button" data-action="fav" aria-label="Simpan ke favorit" class="${item.favorite ? 'text-aurora-peach' : 'text-dark-on-surface-variant'} hover:text-aurora-peach">
              <span class="material-symbols-outlined text-title-lg" ${favStyle} aria-hidden="true">bookmark</span>
            </button>
            <button type="button" data-action="del" aria-label="Hapus pesan" class="text-dark-on-surface-variant hover:text-dark-error">
              <span class="material-symbols-outlined text-title-lg" aria-hidden="true">delete</span>
            </button>
          </div>
        </footer>
      `;
      card.addEventListener('click', async (e) => {
        const actionBtn = e.target.closest('button[data-action]');
        if (actionBtn) {
          e.stopPropagation();
          const kind = activeTab === 'pesan' ? 'messages' : 'quizzes';
          const act = actionBtn.getAttribute('data-action');
          try {
            if (act === 'fav') {
              await api(`/api/admin/${kind}/${item.id}/favorite`, { method: 'PATCH', body: { favorite: !item.favorite } });
              item.favorite = !item.favorite;
            } else if (act === 'del') {
              if (!confirm('Hapus item ini secara permanen?')) return;
              await api(`/api/admin/${kind}/${item.id}`, { method: 'DELETE' });
              if (activeTab === 'pesan') anonList = anonList.filter((x) => x.id !== item.id);
              else quizList = quizList.filter((x) => x.id !== item.id);
            }
          } catch (err) {}
          lastSig = '';
          render();
          return;
        }
        const db = document.getElementById('detail-badge');
        const dt = document.getElementById('detail-text');
        const dtime = document.getElementById('detail-time');
        if (db) db.textContent = item.badge;
        if (dt) dt.textContent = item.detail;
        if (dtime) dtime.textContent = fmtTime(item.createdAt);
        if (detailModal) detailModal.hidden = false;
      });
      panelList.appendChild(card);
    });
  }

  if (tabPesan) tabPesan.addEventListener('click', () => setTab('pesan'));
  if (tabKuis) tabKuis.addEventListener('click', () => setTab('kuis'));
  window.addEventListener('hashchange', () => setTab(location.hash === '#kuis' ? 'kuis' : 'pesan'));
  if (searchInput) searchInput.addEventListener('input', render);
  const closeDetail = document.getElementById('btn-close-detail');
  if (closeDetail) closeDetail.addEventListener('click', () => { if (detailModal) detailModal.hidden = true; });
  if (detailModal) detailModal.addEventListener('click', (e) => { if (e.target === detailModal) detailModal.hidden = true; });

  const pinToggle = document.getElementById('btn-pin-toggle');
  if (pinToggle) {
    pinToggle.addEventListener('click', async () => {
      try {
        const r = await api('/api/admin/settings', { method: 'PUT', body: { historyLock: !lockOn } });
        lockOn = r.historyLock;
        setPinLabel();
      } catch (e) {}
    });
  }

  async function unlock(e) {
    if (e) e.preventDefault();
    if (!lockInput || !lockInput.value) return;
    try {
      const r = await api('/api/admin/unlock', { method: 'POST', body: { password: lockInput.value } });
      setSS('lian_history_token', r.historyToken);
      await fetchAll();
    } catch (err) {
      if (lockError) {
        lockError.textContent = err.message;
        lockError.hidden = false;
      }
      if (lockInput) lockInput.select();
    }
  }
  if (lockBtn) lockBtn.addEventListener('click', unlock);
  if (lockInput) lockInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') unlock(e); });
  const lockBack = document.getElementById('btn-lock-back');
  if (lockBack) lockBack.addEventListener('click', () => { location.href = '../admin/AdminPemilik.html'; });

  setInterval(() => {
    if (document.hidden || (lockModal && !lockModal.hidden) || (detailModal && !detailModal.hidden)) return;
    fetchAll();
  }, 8000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fetchAll(); });

  setTab(location.hash === '#kuis' ? 'kuis' : 'pesan');
  fetchAll();
})();