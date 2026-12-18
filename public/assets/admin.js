(async function () {
  if (!LL.isAdmin()) { location.replace(LL.LOGIN_PAGE); return; }

  const btn = document.getElementById('btn-toggle-pin');
  const desc = document.getElementById('admin-pin-desc');
  let active = false;

  function paintSwitch() {
    btn.setAttribute('aria-checked', String(active));
    btn.className = active
      ? 'w-12 h-7 rounded-full bg-gradient-to-r from-aurora-violet to-aurora-pink p-1 flex items-center justify-end transition-all duration-state-change'
      : 'w-12 h-7 rounded-full bg-dark-surface-container-high border border-dark-outline-variant p-1 flex items-center justify-start transition-all duration-state-change';
    desc.textContent = active ? 'Aktif · Sandi admin melindungi inbox' : 'Nonaktif · Riwayat terbuka langsung';
  }
  paintSwitch();

  btn.addEventListener('click', async () => {
    try {
      const r = await LL.adminApi('/api/admin/settings', { method: 'PUT', body: { historyLock: !active } });
      active = r.historyLock;
      paintSwitch();
    } catch (e) {}
  });

  try {
    const s = await LL.adminApi('/api/admin/stats');
    document.getElementById('stat-messages').textContent = s.messages;
    document.getElementById('stat-today').textContent = '+' + s.messagesToday + ' hari ini';
    document.getElementById('stat-answers').textContent = s.answers;
    document.getElementById('stat-per-session').textContent = s.questionsPerSession + ' pertanyaan/sesi';
    document.getElementById('stat-visitors').textContent = s.visitors;
    active = s.historyLock;
    paintSwitch();

    const text = document.getElementById('latest-text');
    if (s.latest) {
      document.getElementById('latest-badge').textContent = s.latest.badge;
      document.getElementById('latest-time').textContent = LL.fmtTime(s.latest.createdAt);
      text.textContent = s.latest.text;
    } else if (s.locked) {
      text.textContent = 'Riwayat sedang terkunci. Buka lewat menu Riwayat dengan sandi admin.';
    } else {
      text.textContent = 'Belum ada pesan masuk... tunggu kejutan ✨';
    }
  } catch (e) {
    if (e.status !== 401) document.getElementById('latest-text').textContent = e.message;
  }
})();
