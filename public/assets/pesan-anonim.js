(function () {
  const textarea = document.getElementById('anon-textarea');
  const charCount = document.getElementById('char-count');
  const composeView = document.getElementById('compose-view');
  const sentView = document.getElementById('sent-view');
  const hint = document.getElementById('anon-hint');
  const btnSend = document.getElementById('btn-send-anon');

  function flash(msg) {
    hint.textContent = msg;
    hint.classList.remove('text-dark-on-surface-variant');
    hint.classList.add('text-dark-error');
    clearTimeout(flash.t);
    flash.t = setTimeout(() => {
      hint.textContent = 'Tanpa nama pengirim';
      hint.classList.remove('text-dark-error');
      hint.classList.add('text-dark-on-surface-variant');
    }, 2500);
  }

  textarea.addEventListener('input', () => {
    charCount.textContent = textarea.value.length + ' / 350';
  });
  document.querySelectorAll('.prompt-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      textarea.value = chip.textContent.trim() + ' — ';
      charCount.textContent = textarea.value.length + ' / 350';
      textarea.focus();
    });
  });

  let sending = false;
  btnSend.addEventListener('click', async () => {
    if (sending) return;
    const text = textarea.value.trim();
    if (!text) { textarea.focus(); return; }
    sending = true;
    btnSend.style.opacity = '0.6';
    try {
      await LL.api('/api/messages', { method: 'POST', body: { text } });
      composeView.hidden = true;
      sentView.hidden = false;
    } catch (e) {
      flash(e.message);
      alert('Pesan GAGAL terkirim: ' + e.message);
    } finally {
      sending = false;
      btnSend.style.opacity = '';
    }
  });

  LL.applyAdminNav();
  if (LL.isAdmin()) {
    const goRiwayat = document.getElementById('btn-go-riwayat');
    if (goRiwayat) goRiwayat.hidden = false;
  }

  document.getElementById('btn-send-again').addEventListener('click', () => {
    textarea.value = '';
    charCount.textContent = '0 / 350';
    sentView.hidden = true;
    composeView.hidden = false;
  });
})();