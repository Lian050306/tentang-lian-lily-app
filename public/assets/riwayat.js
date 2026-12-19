(function () {
  if (!LL.isAdmin()) { location.replace(LL.LOGIN_PAGE); return; }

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

  function setPinLabel() { pinLabel.textContent = lockOn ? 'Sandi: Aktif' : 'Sandi: Off'; }

  function setTab(name) {
    activeTab = name === 'kuis' ? 'kuis' : 'pesan';
    tabPesan.setAttribute('aria-selected', String(activeTab === 'pesan'));
    tabKuis.setAttribute('aria-selected', String(activeTab === 'kuis'));
    tabPesan.className = activeTab === 'pesan' ? TAB_ON_PESAN : TAB_OFF;
    tabKuis.className = activeTab === 'kuis' ? TAB_ON_KUIS : TAB_OFF;
    try { history.replaceState(null, '', '#' + activeTab); } catch (e) {}
    render();
  }

  async function fetchAll(silent) {
    try {
      const st = await LL.adminApi('/api/admin/settings');
      lockOn = st.historyLock;
      setPinLabel();
      const [m, q] = await Promise.all([LL.adminApi('/api/admin/messages'), LL.adminApi('/api/admin/quizzes')]);
      const sig = JSON.stringify([m.items, q.items]);
      lockModal.hidden = true;
      loadError = '';
      if (sig !== lastSig || !loaded) {
        lastSig = sig;
        anonList = m.items;
        quizList = q.items;
        loaded = true;
        render();
      }
    } catch (e) {
      if (e.status === 403 && e.data && e.data.locked) {
        if (lockModal.hidden) {
          lockError.hidden = true;
          lockInput.value = '';
          lockModal.hidden = false;
          lockInput.focus();
        }
      } else if (e.status !== 401 && !loaded) {
        loadError = e.message;
        render();
      }
    }
  }

  function render() {
    const query = searchInput.value.trim().toLowerCase();
    const source = activeTab === 'pesan' ? anonList : quizList;
    const filtered = source.filter((item) =>
      item.text.toLowerCase().includes(query) || item.badge.toLowerCase().includes(query) || item.detail.toLowerCase().includes(query));
    panelList.innerHTML = '';
    if (filtered.length === 0) {
      emptyState.querySelector('p').textContent = loadError || (query ? 'Tidak ada hasil untuk pencarian itu.' : 'Belum ada yang masuk... tunggu kejutan ✨');
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;
    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.setAttribute('data-component-id', 'card-action');
      card.setAttribute('data-component-type', 'card');
      card.setAttribute('data-component-variant', 'action');
      card.className = 'w-full rounded-xl bg-dark-surface-container/65 backdrop-blur-xl border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md hover:border-aurora-lavender/60 transition-colors duration-state-change cursor-pointer';
      const favStyle = item.favorite ? 'style="font-variation-settings: \'FILL\' 1;"' : '';
      card.innerHTML = `
        <header class="flex items-center justify-between gap-gutter-sm">
          <span data-design-text-token="label-sm" class="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full ${activeTab === 'pesan' ? 'bg-dark-secondary-container/40 border border-aurora-pink/40 text-dark-secondary' : 'bg-dark-tertiary-container/40 border border-aurora-cyan/40 text-aurora-cyan'} font-body text-label-sm">${LL.esc(item.badge)}</span>
          <span data-design-text-token="mono-md" class="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">${LL.esc(LL.fmtTime(item.createdAt))}</span>
        </header>
        <div>
          <p data-design-text-token="body-md" class="font-body text-body-md text-dark-on-surface text-pretty line-clamp-2">${LL.esc(item.text)}</p>
        </div>
        <footer class="flex items-center justify-between pt-gutter-xs border-t border-dark-outline-variant/50">
          <span data-design-text-token="label-sm" class="font-body text-label-sm text-aurora-lavender">Ketuk untuk baca penuh</span>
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
              await LL.adminApi(`/api/admin/${kind}/${item.id}/favorite`, { method: 'PATCH', body: { favorite: !item.favorite } });
              item.favorite = !item.favorite;
            } else if (act === 'del') {
              if (!confirm('Hapus item ini secara permanen?')) return;
              await LL.adminApi(`/api/admin/${kind}/${item.id}`, { method: 'DELETE' });
              if (activeTab === 'pesan') anonList = anonList.filter((x) => x.id !== item.id);
              else quizList = quizList.filter((x) => x.id !== item.id);
            }
          } catch (err) { /* sudah ditangani adminApi */ }
          lastSig = '';
          render();
          return;
        }
        document.getElementById('detail-badge').textContent = item.badge;
        document.getElementById('detail-text').textContent = item.detail;
        document.getElementById('detail-time').textContent = LL.fmtTime(item.createdAt);
        detailModal.hidden = false;
      });
      panelList.appendChild(card);
    });
  }

  tabPesan.addEventListener('click', () => setTab('pesan'));
  tabKuis.addEventListener('click', () => setTab('kuis'));
  window.addEventListener('hashchange', () => setTab(location.hash === '#kuis' ? 'kuis' : 'pesan'));
  searchInput.addEventListener('input', render);
  document.getElementById('btn-close-detail').addEventListener('click', () => { detailModal.hidden = true; });
  detailModal.addEventListener('click', (e) => { if (e.target === detailModal) detailModal.hidden = true; });

  // Kunci sandi riwayat (opsional)
  document.getElementById('btn-pin-toggle').addEventListener('click', async () => {
    try {
      const r = await LL.adminApi('/api/admin/settings', { method: 'PUT', body: { historyLock: !lockOn } });
      lockOn = r.historyLock;
      setPinLabel();
    } catch (e) {}
  });

  async function unlock(e) {
    if (e) e.preventDefault();
    if (!lockInput.value) return;
    try {
      const r = await LL.adminApi('/api/admin/unlock', { method: 'POST', body: { password: lockInput.value } });
      try { sessionStorage.setItem('lian_history_token', r.historyToken); } catch (err) {}
      await fetchAll(false);
    } catch (err) {
      lockError.textContent = err.message;
      lockError.hidden = false;
      lockInput.select();
    }
  }
  lockBtn.addEventListener('click', unlock);
  lockInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') unlock(e); });
  document.getElementById('btn-lock-back').addEventListener('click', () => { location.href = '../admin/AdminPemilik.html'; });

  // Pesan baru otomatis muncul (cek ulang tiap 8 detik & saat tab dibuka lagi)
  setInterval(() => {
    if (document.hidden || !lockModal.hidden || !detailModal.hidden) return;
    fetchAll(true);
  }, 8000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fetchAll(true); });

  setTab(location.hash === '#kuis' ? 'kuis' : 'pesan');
  fetchAll(false);
})();