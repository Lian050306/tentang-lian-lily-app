(async function () {
  const NAME_PAGE = '../input-nama/InputNama.html';

  let visitorName = '';
  try { visitorName = (localStorage.getItem('lianlily_visitor_name') || '').trim(); } catch (e) {}
  if (!visitorName) { location.replace(NAME_PAGE); return; }
  document.getElementById('visitor-name-display').textContent = visitorName;
  LL.applyAdminNav();

  const stepBadge = document.getElementById('quiz-step-badge');
  const progressBar = document.getElementById('quiz-progress-bar');
  const typeLabel = document.getElementById('question-type-label');
  const questionText = document.getElementById('question-text');
  const optionsContainer = document.getElementById('options-container');
  const shortContainer = document.getElementById('short-answer-container');
  const shortInput = document.getElementById('short-answer-input');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnNextLabel = document.getElementById('btn-next-label');
  const quizStage = document.getElementById('quiz-stage');
  const quizDone = document.getElementById('quiz-done');
  const hint = document.getElementById('quiz-hint');

  let questions = [];
  let answers = {};
  let currentIndex = 0;
  let sending = false;

  function saveDraft() {
    try {
      localStorage.setItem('lianlily_quiz_set', JSON.stringify(questions));
      localStorage.setItem('lianlily_quiz_draft', JSON.stringify(answers));
    } catch (e) {}
  }
  function clearDraft() {
    try { localStorage.removeItem('lianlily_quiz_set'); localStorage.removeItem('lianlily_quiz_draft'); } catch (e) {}
  }

  function flash(msg) {
    hint.textContent = msg;
    hint.classList.remove('text-dark-on-surface-variant');
    hint.classList.add('text-dark-error');
    clearTimeout(flash.t);
    flash.t = setTimeout(() => {
      hint.textContent = 'Tersimpan sementara';
      hint.classList.remove('text-dark-error');
      hint.classList.add('text-dark-on-surface-variant');
    }, 2500);
  }

  async function loadSet(fresh) {
    if (!fresh) {
      try {
        const saved = JSON.parse(localStorage.getItem('lianlily_quiz_set') || 'null');
        if (Array.isArray(saved) && saved.length) {
          questions = saved;
          answers = JSON.parse(localStorage.getItem('lianlily_quiz_draft') || '{}') || {};
          return;
        }
      } catch (e) {}
    }
    const r = await LL.api('/api/quiz');
    questions = r.questions;
    answers = {};
    saveDraft();
  }

  function renderQuestion() {
    const q = questions[currentIndex];
    stepBadge.textContent = (currentIndex + 1) + ' / ' + questions.length;
    progressBar.style.width = (((currentIndex + 1) / questions.length) * 100) + '%';
    typeLabel.textContent = q.type;
    questionText.textContent = q.text;
    btnPrev.disabled = currentIndex === 0;
    btnNextLabel.textContent = currentIndex === questions.length - 1 ? 'Kirim Jawaban' : 'Selanjutnya';

    if (q.options.length > 0) {
      optionsContainer.hidden = false;
      shortContainer.hidden = true;
      optionsContainer.innerHTML = '';
      q.options.forEach((opt) => {
        const selected = answers[q.id] === opt;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = selected
          ? 'w-full rounded-xl bg-dark-tertiary-container/35 border border-aurora-cyan p-gutter-lg text-left flex items-center justify-between gap-gutter-md shadow-md shadow-aurora-cyan/20 active:scale-95 transition-transform duration-state-change'
          : 'w-full rounded-xl bg-dark-surface-container-low/70 border border-dark-outline-variant p-gutter-lg text-left flex items-center justify-between gap-gutter-md hover:border-aurora-cyan/60 active:scale-95 transition-transform duration-state-change';
        btn.innerHTML = `
          <span data-design-text-token="body-lg" class="font-body text-body-lg text-dark-on-surface">${LL.esc(opt)}</span>
          <span class="material-symbols-outlined text-title-lg ${selected ? 'text-aurora-cyan' : 'text-dark-on-surface-variant'}" aria-hidden="true">${selected ? 'check_circle' : 'radio_button_unchecked'}</span>
        `;
        btn.addEventListener('click', () => {
          answers[q.id] = opt;
          saveDraft();
          renderQuestion();
        });
        optionsContainer.appendChild(btn);
      });
    } else {
      optionsContainer.hidden = true;
      shortContainer.hidden = false;
      shortInput.value = answers[q.id] || '';
    }
  }

  shortInput.addEventListener('input', () => {
    answers[questions[currentIndex].id] = shortInput.value;
    saveDraft();
  });

  btnPrev.addEventListener('click', () => {
    if (currentIndex > 0) { currentIndex--; renderQuestion(); }
  });

  btnNext.addEventListener('click', async () => {
    if (sending) return;
    const q = questions[currentIndex];
    // Pilihan ganda wajib dijawab (supaya skor adil); esai boleh dilewati.
    if (q.options.length > 0 && !answers[q.id]) { flash('Pilih satu jawaban dulu ya'); return; }

    if (currentIndex < questions.length - 1) {
      currentIndex++;
      renderQuestion();
      return;
    }
    sending = true;
    btnNext.style.opacity = '0.6';
    try {
      const r = await LL.api('/api/quiz/submit', {
        method: 'POST',
        body: { name: visitorName, ids: questions.map((x) => x.id), answers },
      });
      // Skor hanya dari pilihan ganda; esai tidak dinilai.
      document.getElementById('quiz-score-pill').textContent = 'Skor Kamu: ' + r.pct + '% (' + r.score + '/' + r.total + ')';
      clearDraft();
      quizStage.hidden = true;
      quizDone.hidden = false;
    } catch (e) {
      flash(e.message);
      alert('Jawaban GAGAL terkirim: ' + e.message);
    } finally {
      sending = false;
      btnNext.style.opacity = '';
    }
  });

  document.getElementById('btn-retry-quiz').addEventListener('click', async () => {
    clearDraft();
    try { await loadSet(true); } catch (e) { flash(e.message); return; }
    currentIndex = 0;
    quizDone.hidden = true;
    quizStage.hidden = false;
    renderQuestion();
  });

  try {
    await loadSet(false);
    renderQuestion();
  } catch (e) {
    questionText.textContent = e.message;
    optionsContainer.hidden = true;
    btnNext.disabled = true;
  }
})();