(function () {
  const {
    MISTAKE_REASONS,
    getAllQuestions,
    getQuestionById,
    getTopicLabel,
    getTopicStatus,
    getTopicMasteryPct,
    getSectionMastery,
    getWeakestTopics,
    getRevisionPriorities,
    checkAnswer,
    recordAttempt,
    updateMistakeReason,
    resolveMistakeIfCorrect,
    buildAdaptivePracticeQueue,
    buildTopicTestQueue,
    buildConfidenceCheckQueue,
    buildMicroQuizQueue,
    buildMistakeRevisionQueue,
    rateFlashcard,
    getDifficultFlashcards
  } = window.AdaptiveEngine;

  let state = window.SprintStorage.loadState();

  const ui = {
    view: 'home',
    qaGroup: 'arithmetic',
    qaTopicId: null,
    dilrSetId: null,
    dilrQIndex: 0,
    dilrAttempted: {}, // { [questionId]: { userAnswer, isCorrect, confidence, reason, showReasonPrompt } }
    dilrScratch: {},
    varcMode: 'hub', // 'hub' | 'rc' | 'va'
    varcPassageId: null,
    varcQIndex: 0,
    varcVaIndex: 0,
    varcAttempted: {},
    flashDeck: 'ALL', // 'ALL' | 'QA' | 'DILR' | 'VARC' | 'DIFFICULT' | 'TOPIC:<id>'
    flashQueue: [],
    flashIndex: 0,
    flashRevealed: false,
    flashStatsSession: { reviewed: 0, again: 0, known: 0 },
    practiceSession: null, // { mode, title, queueIds, index, answers, showSummary, microRevisionTopicId, reinforcementAdded }
    questionTimerStart: Date.now(),
    sessionTimerInterval: null,
    sprintActiveId: 'sprint-60',
    sprintRunning: false,
    sprintInterval: null,
    mistakeFilter: 'ALL',
    remoteSnapshot: null,
    syncStatus: 'Connecting...',
    syncConnected: false,
    copySuccess: false,
    pendingMicroQuizAfterReaction: false,
    pendingLoveNoteAfterReaction: null
  };

  const REACTION_STICKERS = {
    correct: {
      src: 'assets/stickers/correct.png',
      alt: 'Correct reaction sticker',
      badge: 'Yes! Spot on',
      badgeClass: 'sage',
      defaultNote: 'Nice. You got this one right.'
    },
    unsure: {
      src: 'assets/stickers/unsure.png',
      alt: 'Unsure reaction sticker',
      badge: 'A bit unsure',
      badgeClass: 'amber',
      defaultNote: 'We will bring this back soon so it feels solid.'
    },
    wrong: {
      src: 'assets/stickers/wrong.png',
      alt: 'Wrong answer reaction sticker',
      badge: 'Oops, wrong!',
      badgeClass: 'rose',
      defaultNote: 'No stress — check why and fix it right here.'
    }
  };

  const viewRoot = document.getElementById('view-root');
  const mentorRail = document.getElementById('mentor-rail');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalCard = document.getElementById('modal-card');
  const sidebarCalmToggle = document.getElementById('sidebar-calm-toggle');
  const mobileCalmBtn = document.getElementById('mobile-calm-btn');
  const navMistakeCount = document.getElementById('nav-mistake-count');

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function formatAgo(ts) {
    if (!ts) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 10) return 'just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ago`;
  }

  function computeRevisionSnapshot(st) {
    const allQs = getAllQuestions();
    const qaTopicsTotal = (window.QA_TOPICS || []).length;
    const qaQsTotal = allQs.filter(q => q.section === 'QA').length;
    const dilrQsTotal = allQs.filter(q => q.section === 'DILR').length;
    const varcQsTotal = allQs.filter(q => q.section === 'VARC').length;
    const fcTotal = (window.FLASHCARDS || []).length;

    const uniqueQaQs = new Set(st.attempts.filter(a => a.section === 'QA').map(a => a.questionId)).size;
    const uniqueDilrQs = new Set(st.attempts.filter(a => a.section === 'DILR').map(a => a.questionId)).size;
    const uniqueVarcQs = new Set(st.attempts.filter(a => a.section === 'VARC').map(a => a.questionId)).size;
    const uniqueTopics = Object.keys(st.reviewedTopics || {}).length;
    const uniqueFcs = Object.values(st.flashcards || {}).filter(f => (f.seenCount || 0) > 0).length;

    const totalRevised = uniqueTopics + uniqueQaQs + uniqueDilrQs + uniqueVarcQs + uniqueFcs;
    const totalTarget = qaTopicsTotal + qaQsTotal + dilrQsTotal + varcQsTotal + fcTotal;
    const pct = totalTarget > 0 ? Math.min(100, Math.round((totalRevised / totalTarget) * 100)) : 0;

    return {
      totalRevised,
      totalTarget,
      pct,
      breakdown: {
        qaTopics: uniqueTopics,
        qaTopicsTotal,
        qaQs: uniqueQaQs,
        qaQsTotal,
        dilrQs: uniqueDilrQs,
        dilrQsTotal,
        varcQs: uniqueVarcQs,
        varcQsTotal,
        flashcards: uniqueFcs,
        fcTotal
      },
      mistakesCount: (st.mistakes || []).length,
      recentFeed: (st.recentFeed || []).slice(0, 4),
      updatedAt: Date.now()
    };
  }

  function getActiveMeterSnapshot() {
    const local = computeRevisionSnapshot(state);
    const remote = ui.remoteSnapshot;
    const isWatch = window.LiveSync && window.LiveSync.getWatchMode();
    if (isWatch && remote) {
      return { ...remote, source: 'remote' };
    }
    if (!isWatch && remote && local.totalRevised === 0 && remote.totalRevised > 0 && !remote.reset) {
      return { ...remote, source: 'remote-preview' };
    }
    return { ...local, source: 'local' };
  }

  function showLoveNoteModal(triggerReason = 'sprint', sectionLabel = '') {
    const isFinal = triggerReason === 'full' || triggerReason === 'sprint';
    const heading = isFinal
      ? 'you actually finished it all ♡'
      : `look at you go${sectionLabel ? ` — ${sectionLabel}` : ''} ♡`;
    const body = isFinal
      ? `Okay, books closed. You showed up, did the work, and you're way more ready than you think. Don't stress over anything tonight — drink some water, get good sleep, and walk in smiling. No matter what, I'm so proud of you.`
      : `Just finished ${sectionLabel || 'this section'}! Take a quick breath, don't rush the next one. You really do know this stuff — just trust yourself a little more.`;
    const signOff = isFinal
      ? '— yours, i love you most ♡'
      : '— i love you most ♡';

    openModal(`
      <div class="love-modal-box" data-love-note="1">
        <div class="note-tape" aria-hidden="true"></div>
        <div class="note-photo-wrap">
          <img class="note-photo-img" src="assets/stickers/correct.png" alt="Us together" />
        </div>
        <h2 id="modal-title" class="handwritten-title">${esc(heading)}</h2>
        <p class="handwritten-body">${esc(body)}</p>
        <div class="handwritten-sign">${esc(signOff)}</div>
        <button class="btn btn-primary btn-block" data-close-modal="1">Keep going ♥</button>
      </div>
    `, 'handwritten');
  }

  function recordActivityAndSync(label, kind) {
    if (window.LiveSync && window.LiveSync.getWatchMode()) return;
    if (label) {
      state.recentFeed = [{ label, kind: kind || 'activity', at: Date.now() }, ...(state.recentFeed || [])].slice(0, 5);
    }
    window.SprintStorage.saveState(state);
    const snap = computeRevisionSnapshot(state);
    if (window.LiveSync) {
      window.LiveSync.publish(snap);
    }
    if (snap.pct >= 100 && !state.loveNoteShownFull) {
      state.loveNoteShownFull = true;
      window.SprintStorage.saveState(state);
      setTimeout(() => showLoveNoteModal('full'), 120);
    }
  }

  function syncCalmMode() {
    document.body.classList.toggle('calm-mode', Boolean(state.calmMode));
    sidebarCalmToggle.checked = Boolean(state.calmMode);
    mobileCalmBtn.setAttribute('aria-pressed', state.calmMode ? 'true' : 'false');
    navMistakeCount.textContent = String(state.mistakes.length);
  }

  function toggleCalmMode() {
    state.calmMode = !state.calmMode;
    window.SprintStorage.saveState(state);
    syncCalmMode();
    render();
  }

  function openSidebar() {
    sidebar.classList.add('open');
    sidebarBackdrop.classList.add('open');
    document.getElementById('mobile-menu-btn').setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
    document.getElementById('mobile-menu-btn').setAttribute('aria-expanded', 'false');
  }

  function openModal(html, mode = false) {
    modalCard.classList.toggle('compact-sticker-modal', mode === true || mode === 'sticker');
    modalCard.classList.toggle('handwritten-note-modal', mode === 'handwritten');
    modalCard.innerHTML = html;
    modalBackdrop.hidden = false;
  }

  function showReactionPopup(kind, customNote = '') {
    const cfg = REACTION_STICKERS[kind] || REACTION_STICKERS.wrong;
    openModal(`
      <div class="reaction-popup" data-reaction-kind="${esc(kind)}">
        <span class="chip ${esc(cfg.badgeClass)}" id="modal-title">${esc(cfg.badge)}</span>
        <div class="sticker-frame">
          <img class="sticker-img" src="${esc(cfg.src)}" alt="${esc(cfg.alt)}" />
        </div>
        <p class="small muted" style="margin:0 0 12px;">${esc(customNote || cfg.defaultNote)}</p>
        <button class="btn btn-primary btn-block" data-close-modal="1">Continue</button>
      </div>
    `, 'sticker');
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalCard.classList.remove('compact-sticker-modal');
    modalCard.classList.remove('handwritten-note-modal');
    modalCard.innerHTML = '';
    if (ui.pendingMicroQuizAfterReaction) {
      ui.pendingMicroQuizAfterReaction = false;
      showMicroQuizPrompt();
      return;
    }
    if (ui.pendingLoveNoteAfterReaction) {
      const pending = ui.pendingLoveNoteAfterReaction;
      ui.pendingLoveNoteAfterReaction = null;
      showLoveNoteModal(pending.reason, pending.label);
    }
  }

  function updateActiveNav() {
    const mapView = {
      'home': 'home',
      'qa': 'qa',
      'qa-topic': 'qa',
      'dilr': 'dilr',
      'dilr-set': 'dilr',
      'varc': 'varc',
      'varc-rc': 'varc',
      'varc-va': 'varc',
      'flashcards': 'flashcards',
      'mistakes': 'mistakes',
      'sprint-plan': 'sprint-plan',
      'exam-day': 'exam-day',
      'practice': ui.practiceSession && ui.practiceSession.mode === 'final-confidence'
        ? 'confidence-check'
        : (ui.practiceSession && ui.practiceSession.mode === 'adaptive' ? 'mixed-practice' : '')
    };
    const activeNav = mapView[ui.view] || '';
    document.querySelectorAll('.nav-item, .dock-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === activeNav);
    });
  }

  function navigate(target) {
    closeSidebar();
    if (target === 'mixed-practice') {
      startPracticeSession({
        mode: 'adaptive',
        title: 'Adaptive Mixed Practice',
        section: 'ALL',
        count: 8
      });
      return;
    }
    if (target === 'confidence-check') {
      startPracticeSession({
        mode: 'final-confidence',
        title: 'Final Confidence Check (15 Questions)',
        queueIds: buildConfidenceCheckQueue(state, 15)
      });
      return;
    }
    if (target === 'flashcards') {
      initFlashcardQueue(ui.flashDeck || 'ALL');
    }
    ui.view = target;
    render();
    document.getElementById('main-area').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ---------------- PRACTICE & QUIZ ENGINE ----------------

  function saveActiveSessionToStorage() {
    if (!ui.practiceSession || ui.practiceSession.showSummary) {
      state.activeSession = null;
    } else {
      state.activeSession = {
        mode: ui.practiceSession.mode,
        title: ui.practiceSession.title,
        section: ui.practiceSession.section || 'ALL',
        topicId: ui.practiceSession.topicId || null,
        queueIds: ui.practiceSession.queueIds,
        index: ui.practiceSession.index,
        answers: ui.practiceSession.answers,
        elapsedSec: ui.practiceSession.elapsedSec || 0,
        savedAt: Date.now()
      };
    }
    window.SprintStorage.saveState(state);
  }

  function startPracticeSession({ mode, title, section = 'ALL', topicId = null, count = 8, queueIds = null }) {
    const ids = queueIds || buildAdaptivePracticeQueue(state, { section, count, targetTopicId: topicId });
    ui.practiceSession = {
      mode,
      title,
      section,
      topicId,
      queueIds: ids,
      index: 0,
      answers: {}, // { [qId]: { userAnswer, isCorrect, confidence, reason, showReasonPrompt, microRevisionNote, reinforcementMsg } }
      showSummary: false,
      elapsedSec: 0
    };
    ui.questionTimerStart = Date.now();
    saveActiveSessionToStorage();
    ui.view = 'practice';
    startSessionTimer();
    render();
  }

  function resumeSavedSession() {
    if (!state.activeSession) return;
    const s = state.activeSession;
    ui.practiceSession = {
      mode: s.mode,
      title: s.title,
      section: s.section || 'ALL',
      topicId: s.topicId || null,
      queueIds: s.queueIds,
      index: Math.min(s.index || 0, Math.max(0, s.queueIds.length - 1)),
      answers: s.answers || {},
      showSummary: false,
      elapsedSec: s.elapsedSec || 0
    };
    ui.questionTimerStart = Date.now();
    ui.view = 'practice';
    startSessionTimer();
    render();
  }

  function startSessionTimer() {
    if (ui.sessionTimerInterval) clearInterval(ui.sessionTimerInterval);
    ui.sessionTimerInterval = setInterval(() => {
      if (ui.view !== 'practice' || !ui.practiceSession || ui.practiceSession.showSummary) return;
      ui.practiceSession.elapsedSec += 1;
      const el = document.getElementById('session-timer-display');
      if (el) el.textContent = formatTime(ui.practiceSession.elapsedSec);
    }, 1000);
  }

  function getEncouragingFeedback(isCorrect, topicId) {
    if (isCorrect) {
      const stat = state.topicStats[topicId];
      if (stat && stat.streakCorrect >= 2) return 'Good. You are getting more consistent.';
      return 'Nice. You remembered this one.';
    }
    return 'Almost there. Let\'s fix this concept.';
  }

  function getRelevantConceptCard(question) {
    if (question.section === 'QA') {
      const t = (window.QA_TOPICS || []).find(x => x.id === question.topicId);
      if (t) {
        return {
          title: `Concept reminder: ${t.name}`,
          bullets: t.quickRecall.points.slice(0, 2),
          formula: t.quickRecall.formulas[0] || ''
        };
      }
    }
    if (question.section === 'DILR') {
      const s = (window.DILR_SETS || []).find(x => x.id === question.setId);
      return {
        title: `Set reminder: ${s ? s.title : 'DILR'}`,
        bullets: [s ? s.approachGuide.decisiveClues : 'Lock fixed anchors before branching.'],
        formula: s ? s.decisiveNote : ''
      };
    }
    return {
      title: `VARC reminder: ${getTopicLabel(question.topicId)}`,
      bullets: [
        'Eliminate options with extreme absolutes ("always", "solely") or outside assumptions.',
        question.vaLogic ? (question.vaLogic.mandatoryPairs || question.vaLogic.theme) : 'Anchor your answer directly to the central claim.'
      ],
      formula: ''
    };
  }

  // ---------------- FLASHCARD ENGINE ----------------

  function initFlashcardQueue(deck) {
    ui.flashDeck = deck;
    let pool = [];
    const all = window.FLASHCARDS || [];
    if (deck === 'DIFFICULT') {
      pool = getDifficultFlashcards(state, 10);
    } else if (deck.startsWith('TOPIC:')) {
      const tid = deck.slice(6);
      pool = all.filter(c => c.topicId === tid);
      if (pool.length === 0) {
        const qaTopic = (window.QA_TOPICS || []).find(t => t.id === tid);
        if (qaTopic) {
          const groupIds = new Set(window.QA_TOPICS.filter(t => t.group === qaTopic.group).map(t => t.id));
          pool = all.filter(c => groupIds.has(c.topicId));
        }
      }
      if (pool.length === 0) pool = all.filter(c => c.section === 'QA');
    } else if (deck === 'ALL') {
      pool = [...all];
    } else {
      pool = all.filter(c => c.section === deck);
    }

    // Prioritize cards rated "Review again" earlier
    pool.sort((a, b) => {
      const sa = (state.flashcards[a.id]?.struggleScore || 0);
      const sb = (state.flashcards[b.id]?.struggleScore || 0);
      return sb - sa;
    });

    ui.flashQueue = pool.map(c => c.id);
    ui.flashIndex = 0;
    ui.flashRevealed = false;
  }

  function handleFlashcardAction(action) {
    const cardId = ui.flashQueue[ui.flashIndex];
    if (!cardId) return;
    if (action === 'reveal') {
      ui.flashRevealed = true;
      render();
      return;
    }
    if (action === 'known') {
      const fc = (window.FLASHCARDS || []).find(c => c.id === cardId);
      rateFlashcard(state, cardId, 'known');
      ui.flashStatsSession.reviewed += 1;
      ui.flashStatsSession.known += 1;
      // Remove current occurrence and push to end so known cards appear less often
      ui.flashQueue.splice(ui.flashIndex, 1);
      ui.flashQueue.push(cardId);
      if (ui.flashIndex >= ui.flashQueue.length) ui.flashIndex = 0;
      ui.flashRevealed = false;
      recordActivityAndSync(`Flashcard: ${fc ? fc.topicName : 'Card'} — Known`, 'flashcard');
      render();
      showReactionPopup('correct', 'Locked in! Moving this card further back.');
      return;
    }
    if (action === 'again') {
      const fc = (window.FLASHCARDS || []).find(c => c.id === cardId);
      const updated = rateFlashcard(state, cardId, 'again');
      ui.flashStatsSession.reviewed += 1;
      ui.flashStatsSession.again += 1;
      // Remove current occurrence and re-insert 2-3 cards ahead for fast in-session spaced retrieval!
      ui.flashQueue.splice(ui.flashIndex, 1);
      const insertAt = Math.min(ui.flashQueue.length, ui.flashIndex + 2);
      ui.flashQueue.splice(insertAt, 0, cardId);
      if (ui.flashIndex >= ui.flashQueue.length) ui.flashIndex = 0;
      ui.flashRevealed = false;
      recordActivityAndSync(`Flashcard: ${fc ? fc.topicName : 'Card'} — Review again`, 'flashcard');
      render();
      const reactionKind = updated.reviewAgainCount >= 2 ? 'wrong' : 'unsure';
      showReactionPopup(
        reactionKind,
        reactionKind === 'wrong'
          ? 'Missed this card again — it will return in 2 cards.'
          : 'No worries — bringing this card back in 2 cards.'
      );
      return;
    }
    if (action === 'next') {
      ui.flashIndex = (ui.flashIndex + 1) % ui.flashQueue.length;
      ui.flashRevealed = false;
      render();
    }
  }

  // ---------------- VIEW RENDERERS ----------------

  function renderMentorRail() {
    const snap = getActiveMeterSnapshot();
    const isWatch = window.LiveSync && window.LiveSync.getWatchMode();
    if (state.calmMode) {
      mentorRail.innerHTML = `
        <div class="rail-card">
          <div class="rail-title">Revision Meter</div>
          <div class="small"><strong>${snap.totalRevised}</strong> items revised</div>
          <div class="small muted mt-1" style="display:flex; align-items:center; gap:6px;">
            <span class="sync-dot ${ui.syncConnected ? 'live' : ''}"></span>
            <span>${esc(ui.syncStatus)}</span>
          </div>
        </div>
        <div class="rail-card">
          <div class="rail-title">Calm Mode Active</div>
          <p class="small muted" style="margin:0;">Timers and numerical scores are tucked away. Take one concept at a time and trust what you know.</p>
        </div>
        <div class="rail-card">
          <div class="rail-title">Mentor Note</div>
          <p class="small" style="margin:0;">You do not need to solve everything. You need to make good decisions.</p>
        </div>
      `;
      return;
    }

    const totalAttempted = state.attempts.length;
    const totalCorrect = state.attempts.filter(a => a.correct).length;
    const acc = totalAttempted ? Math.round((totalCorrect / totalAttempted) * 100) : null;
    const priorities = getRevisionPriorities(state, 3);

    mentorRail.innerHTML = `
      <div class="rail-card">
        <div class="rail-title">${isWatch ? 'Preeti Live Meter' : 'Revision Meter'}</div>
        <div class="row-between">
          <span class="small muted">Progress</span>
          <strong>${snap.totalRevised} / ${snap.totalTarget} (${snap.pct}%)</strong>
        </div>
        <div class="meter-track" style="height:6px; margin:7px 0;">
          <div class="meter-fill" style="width:${snap.pct}%"></div>
        </div>
        <div class="small muted" style="display:flex; align-items:center; gap:6px;">
          <span class="sync-dot ${ui.syncConnected ? 'live' : ''}"></span>
          <span>${esc(ui.syncStatus)}</span>
        </div>
      </div>

      <div class="rail-card">
        <div class="rail-title">Session Pulse</div>
        <div class="row-between">
          <span class="small muted">Questions checked</span>
          <strong>${totalAttempted}</strong>
        </div>
        <div class="row-between mt-1">
          <span class="small muted">Accuracy</span>
          <strong>${acc !== null ? acc + '%' : '—'}</strong>
        </div>
        <div class="row-between mt-1">
          <span class="small muted">Mistakes saved</span>
          <strong>${state.mistakes.length}</strong>
        </div>
      </div>

      <div class="rail-card">
        <div class="rail-title">Top Priorities</div>
        <div class="stack-sm">
          ${priorities.map(p => `
            <div style="font-size:13px; padding-bottom:8px; border-bottom:1px solid var(--border);">
              <div style="font-weight:600;">${esc(p.name)}</div>
              <div class="muted" style="font-size:12px;">${esc(p.note)}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="rail-card">
        <div class="rail-title">CAT 2026 Structure</div>
        <p class="small muted" style="margin:0;">40 min per section (VARC, DILR, QA) · 120 min total.<br>+3 correct · −1 wrong MCQ · 0 wrong TITA.</p>
      </div>
    `;
  }

  function renderHome() {
    const qaMastery = getSectionMastery(state, 'QA');
    const dilrMastery = getSectionMastery(state, 'DILR');
    const varcMastery = getSectionMastery(state, 'VARC');

    const qaWeak = getWeakestTopics(state, 'QA', 2);
    const dilrWeak = getWeakestTopics(state, 'DILR', 2);
    const varcWeak = getWeakestTopics(state, 'VARC', 2);

    const priorities = getRevisionPriorities(state, 3);
    const active = state.activeSession;

    const sectionCards = [
      {
        key: 'QA',
        title: 'Quantitative Aptitude',
        desc: '24 topics · Recall & practice',
        mastery: qaMastery,
        weak: qaWeak,
        startNav: 'qa',
        practiceSection: 'QA',
        flashDeck: 'QA'
      },
      {
        key: 'DILR',
        title: 'Data Interpretation & Logical Reasoning',
        desc: '4 sets · Structured reasoning',
        mastery: dilrMastery,
        weak: dilrWeak,
        startNav: 'dilr',
        practiceSection: 'DILR',
        flashDeck: 'DILR'
      },
      {
        key: 'VARC',
        title: 'Verbal Ability & Reading Comprehension',
        desc: '2 RCs · 8 VA logic sets',
        mastery: varcMastery,
        weak: varcWeak,
        startNav: 'varc',
        practiceSection: 'VARC',
        flashDeck: 'VARC'
      }
    ];

    const snap = getActiveMeterSnapshot();
    const isWatch = window.LiveSync && window.LiveSync.getWatchMode();
    const b = snap.breakdown || {};

    return `
      <div class="page-header">
        <div class="eyebrow">29 November 2026 · Final Sprint</div>
        <h1>Tomorrow is your day, Preeti.</h1>
        <p class="subtitle">You've done the hard work. Let's make sure you remember what matters.</p>
      </div>

      <div class="meter-card" id="live-revision-meter">
        <div class="row-between">
          <div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:15px;">${isWatch ? "Preeti's Live Revision Meter" : 'Revision Meter'}</strong>
              <span class="chip ${ui.syncConnected ? 'sage' : ''}" style="font-size:11.5px;">
                <span class="sync-dot ${ui.syncConnected ? 'live' : ''}"></span>
                ${esc(ui.syncStatus)}
              </span>
              ${isWatch ? '<span class="chip lavender">Mentor watch (read-only)</span>' : ''}
            </div>
            <div class="small muted mt-1">
              <span class="calm-hide"><strong>${snap.totalRevised}</strong> of ${snap.totalTarget} revised (${snap.pct}%)</span>
              ${state.calmMode ? `<span><strong>${snap.totalRevised}</strong> checkpoints revised so far</span>` : ''}
              ${snap.source === 'remote-preview' ? ' · Synced from Preeti\'s device' : ''}
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn btn-sm" data-action="toggle-watch-mode">
              ${isWatch ? 'Switch to Study mode' : 'Watch live (read-only)'}
            </button>
            <button class="btn btn-sm btn-soft" data-action="copy-watch-link">
              ${ui.copySuccess ? 'Watch link copied ✓' : 'Copy watch link'}
            </button>
          </div>
        </div>

        <div class="meter-track" role="progressbar" aria-valuenow="${snap.pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="meter-fill" style="width:${snap.pct}%"></div>
        </div>

        <div class="meta-row calm-hide">
          <span class="chip">QA Recall ${b.qaTopics || 0}/${b.qaTopicsTotal || 24}</span>
          <span class="chip">QA Qs ${b.qaQs || 0}/${b.qaQsTotal || 48}</span>
          <span class="chip">DILR ${b.dilrQs || 0}/${b.dilrQsTotal || 17}</span>
          <span class="chip">VARC ${b.varcQs || 0}/${b.varcQsTotal || 17}</span>
          <span class="chip">Cards ${b.flashcards || 0}/${b.fcTotal || 54}</span>
        </div>

        ${(snap.recentFeed && snap.recentFeed.length > 0) ? `
          <div class="feed-list">
            ${snap.recentFeed.slice(0, 3).map(item => `
              <div class="feed-item">
                <span>${esc(item.label)}</span>
                <span>${esc(formatAgo(item.at))}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>

      ${active ? `
        <div class="card mb-2" style="border-color: var(--accent-border); background: var(--surface-raised);">
          <div class="row-between">
            <div>
              <div class="eyebrow" style="margin-bottom:2px;">Continue where you left off</div>
              <h3 style="margin:0;">${esc(active.title)}</h3>
              <div class="small muted mt-1">Question ${(active.index || 0) + 1} of ${active.queueIds.length}</div>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-primary" data-action="resume-session">Resume</button>
              <button class="btn btn-sm" data-action="discard-session">Clear</button>
            </div>
          </div>
        </div>
      ` : ''}

      <div class="grid-3">
        ${sectionCards.map(sc => `
          <div class="card section-card">
            <div>
              <div class="section-card-head">
                <h3 style="margin:0; font-size:15.5px;">${esc(sc.title)}</h3>
                <span class="mastery-pill calm-hide">${sc.mastery.attempted > 0 ? sc.mastery.pct + '%' : '0%'}</span>
              </div>
              <p class="small muted mt-1" style="margin-bottom:10px;">${esc(sc.desc)}</p>
              <div class="mastery-bar calm-hide">
                <div class="mastery-fill" style="width:${sc.mastery.attempted > 0 ? sc.mastery.pct : 0}%"></div>
              </div>
              <div class="weak-list mt-1">
                <strong>Weakest topics:</strong>
                ${sc.weak.length > 0
                  ? sc.weak.map(w => esc(w.name)).join(', ')
                  : 'None flagged yet'}
              </div>
            </div>
            <div class="card-actions">
              <button class="btn btn-primary btn-block" data-nav="${sc.startNav}">Start revision</button>
              <div class="card-actions-row">
                <button class="btn btn-sm" data-quick-practice="${sc.practiceSection}">Quick practice</button>
                <button class="btn btn-sm" data-open-deck="${sc.flashDeck}">Flashcards</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="grid-2 mt-3">
        <div class="card">
          <h3>Your revision priorities</h3>
          <div class="stack-sm mt-1">
            ${priorities.map(p => `
              <div class="priority-row">
                <div>
                  <div style="font-weight:580; font-size:14px;">${esc(p.name)}</div>
                  <div class="muted" style="font-size:12.5px;">${esc(p.note)}</div>
                </div>
                <button class="btn btn-sm btn-soft" data-revise-topic="${p.id}" data-revise-sec="${p.section}">Revise</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="stack-md">
          <div class="card">
            <h3>Quick confidence check</h3>
            <p class="small muted" style="margin:0 0 12px;">5 mixed questions across QA, DILR, and VARC.</p>
            <button class="btn btn-primary" data-action="start-quick-confidence">Start 5-question check</button>
          </div>

          <div class="card">
            <div class="row-between">
              <div>
                <h3 style="margin-bottom:2px;">Calm mode</h3>
                <p class="small muted" style="margin:0;">Hide timers, scores &amp; percentages.</p>
              </div>
              <label class="switch" aria-label="Toggle Calm Mode on Home">
                <input type="checkbox" id="home-calm-toggle" ${state.calmMode ? 'checked' : ''} />
                <span class="slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderQaHub() {
    const groups = window.QA_GROUPS || [];
    const topics = (window.QA_TOPICS || []).filter(t => t.group === ui.qaGroup);

    return `
      <div class="top-bar">
        <div>
          <div class="eyebrow">Section 1 · High-Depth Revision</div>
          <h1>Quantitative Aptitude</h1>
        </div>
        <button class="btn btn-soft" data-quick-practice="QA">Adaptive QA Practice</button>
      </div>

      <div class="group-tabs" role="tablist">
        ${groups.map(g => `
          <button class="tab-btn ${ui.qaGroup === g.id ? 'active' : ''}" data-qa-group="${g.id}">
            ${esc(g.name)}
          </button>
        `).join('')}
      </div>

      <div>
        ${topics.map(t => {
          const mastery = getTopicMasteryPct(state, t.id);
          const status = getTopicStatus(state, t.id);
          const chipClass = status === 'strong' ? 'sage' : (status === 'weak' ? 'rose' : '');
          const chipLabel = mastery !== null ? `${mastery}% · ${status}` : 'Ready to check';
          return `
            <div class="topic-row">
              <div style="flex:1; min-width:0;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <strong style="font-size:15.5px;">${esc(t.name)}</strong>
                  <span class="chip ${chipClass} calm-hide">${esc(chipLabel)}</span>
                </div>
                <div class="small muted mt-1">${t.subtopics.map(esc).join(' · ')}</div>
              </div>
              <div class="topic-actions">
                <button class="btn btn-sm btn-soft" data-topic-recall="${t.id}">Quick Recall</button>
                <button class="btn btn-sm" data-open-deck="TOPIC:${t.id}">Flashcards</button>
                <button class="btn btn-sm" data-topic-practice="${t.id}">Practice</button>
                <button class="btn btn-sm btn-primary" data-topic-test="${t.id}">Topic Test</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderQaTopicRecall() {
    const topic = (window.QA_TOPICS || []).find(t => t.id === ui.qaTopicId) || window.QA_TOPICS[0];
    const qr = topic.quickRecall;
    const mastery = getTopicMasteryPct(state, topic.id);
    const isReviewed = Boolean(state.reviewedTopics && state.reviewedTopics[topic.id]);

    return `
      <div class="top-bar">
        <button class="btn btn-sm" data-nav="qa">← Back to QA topics</button>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <button class="btn btn-sm ${isReviewed ? 'btn-soft' : 'btn-primary'}" data-mark-topic="${topic.id}">
            ${isReviewed ? 'Concept reviewed ✓' : 'Mark concept reviewed'}
          </button>
          <span class="chip lavender calm-hide">${mastery !== null ? `Topic mastery: ${mastery}%` : 'Not tested yet'}</span>
        </div>
      </div>

      <div class="page-header">
        <div class="eyebrow">Quick Recall</div>
        <h1>${esc(topic.name)}</h1>
        <p class="subtitle">${topic.subtopics.map(esc).join(' · ')}</p>
      </div>

      <div class="recall-grid">
        <div class="card">
          <h3>Key Ideas (${qr.points.length})</h3>
          <ul class="recall-list">
            ${qr.points.map(pt => `<li>${esc(pt)}</li>`).join('')}
          </ul>
        </div>

        <div class="card">
          <h3>Core Formulas (${qr.formulas.length})</h3>
          <div class="stack-sm">
            ${qr.formulas.map(f => `<div class="formula-box">${esc(f)}</div>`).join('')}
          </div>
        </div>

        <div class="card" style="border-color: var(--amber-border); background: var(--surface-amber);">
          <h3>Common Traps to Watch (${qr.traps.length})</h3>
          <ul class="recall-list">
            ${qr.traps.map(tr => `<li>${esc(tr)}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="card mt-3">
        <div class="row-between">
          <div>
            <h3 style="margin-bottom:2px;">Lock it in</h3>
            <p class="small muted" style="margin:0;">Test this topic right away before moving on.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn" data-open-deck="TOPIC:${topic.id}">Formula Flashcards</button>
            <button class="btn btn-soft" data-topic-practice="${topic.id}">Practice</button>
            <button class="btn btn-primary" data-topic-test="${topic.id}">Topic Test (5 Qs)</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderDilrHub() {
    const sets = window.DILR_SETS || [];
    return `
      <div class="top-bar">
        <div>
          <div class="eyebrow">Section 2 · Set Selection &amp; Structured Reasoning</div>
          <h1>DILR Sets</h1>
        </div>
        <button class="btn btn-soft" data-open-deck="DILR">DILR Strategy Flashcards</button>
      </div>

      <p class="small muted mb-2">Read the set first, then open <strong>"How should I approach this set?"</strong> if you want a structured nudge.</p>

      <div class="grid-2">
        ${sets.map(s => {
          const solvedCount = s.questions.filter(q => state.attempts.some(a => a.questionId === q.id)).length;
          return `
            <div class="card section-card">
              <div>
                <div class="meta-row">
                  <span class="chip lavender">${esc(s.category)}</span>
                  <span class="chip calm-hide">~${s.estimatedMinutes} min</span>
                </div>
                <h3 class="mt-2">${esc(s.title)}</h3>
                <p class="small muted">${s.tags.map(esc).join(' · ')}</p>
                <p class="small muted calm-hide">${solvedCount}/${s.questions.length} questions attempted</p>
              </div>
              <button class="btn btn-primary btn-block" data-open-dilr="${s.id}">Open Set (${s.questions.length} Qs)</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderDilrSet() {
    const set = (window.DILR_SETS || []).find(s => s.id === ui.dilrSetId) || window.DILR_SETS[0];
    const q = set.questions[ui.dilrQIndex] || set.questions[0];
    const att = ui.dilrAttempted[q.id];

    return `
      <div class="top-bar">
        <button class="btn btn-sm" data-nav="dilr">← Back to DILR sets</button>
        <div class="meta-row">
          <span class="chip lavender">${esc(set.category)}</span>
          <span class="chip">Question ${ui.dilrQIndex + 1} of ${set.questions.length}</span>
        </div>
      </div>

      <div class="card">
        <h2 style="margin-bottom:8px;">${esc(set.title)}</h2>
        <p style="margin-top:0;">${esc(set.prompt)}</p>

        ${set.table ? `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>${set.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${set.table.rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        <div class="mt-2">
          <strong class="small">Clues:</strong>
          <ul class="recall-list mt-1">
            ${set.clues.map(c => `<li>${esc(c)}</li>`).join('')}
          </ul>
        </div>

        <details class="disclosure mt-2">
          <summary>How should I approach this set?</summary>
          <div class="disclosure-body stack-sm">
            <div><strong>1. What to extract first:</strong> ${esc(set.approachGuide.extractFirst)}</div>
            <div><strong>2. What to write in a table:</strong> ${esc(set.approachGuide.tableLayout)}</div>
            <div><strong>3. Which constraints matter most:</strong> ${esc(set.approachGuide.decisiveClues)}</div>
            <div><strong>4. Calculations to avoid:</strong> ${esc(set.approachGuide.avoidCalculations)}</div>
            <div><strong>5. When to leave and move on:</strong> ${esc(set.approachGuide.leaveCriterion)}</div>
          </div>
        </details>

        <details class="disclosure">
          <summary>Scratchpad (organize your table/notes)</summary>
          <div class="disclosure-body">
            <textarea class="scratchpad" id="dilr-scratchpad" placeholder="Write your rough grid, slots, or deductions here...">${esc(ui.dilrScratch[set.id] || '')}</textarea>
          </div>
        </details>
      </div>

      <div class="card question-card mt-2">
        <div class="row-between">
          <span class="chip">Question ${ui.dilrQIndex + 1} · ${esc(q.difficulty)}</span>
          <div style="display:flex; gap:6px;">
            ${set.questions.map((item, idx) => `
              <button class="btn btn-sm ${idx === ui.dilrQIndex ? 'btn-primary' : ''}" data-dilr-jump="${idx}">${idx + 1}</button>
            `).join('')}
          </div>
        </div>

        <div class="question-stem">${esc(q.stem)}</div>

        ${renderQuestionInput(q, att, 'dilr')}

        ${att ? renderPostAnswerFeedback(q, att, 'dilr', set.decisiveNote) : ''}

        <div class="row-between mt-3">
          <button class="btn btn-sm" ${ui.dilrQIndex === 0 ? 'disabled' : ''} data-dilr-step="-1">← Previous question</button>
          <button class="btn btn-sm btn-soft" ${ui.dilrQIndex >= set.questions.length - 1 ? 'disabled' : ''} data-dilr-step="1">Next question →</button>
        </div>
      </div>
    `;
  }

  function renderVarcHub() {
    const passages = window.VARC_PASSAGES || [];
    const vaCount = (window.VA_QUESTIONS || []).length;
    return `
      <div class="top-bar">
        <div>
          <div class="eyebrow">Section 3 · Comprehension &amp; Logical Interpretation</div>
          <h1>VARC</h1>
        </div>
        <button class="btn btn-soft" data-open-deck="VARC">VARC Strategy Flashcards</button>
      </div>

      <h2 class="mb-2">Reading Comprehension Passages</h2>
      <div class="grid-2">
        ${passages.map(p => `
          <div class="card section-card">
            <div>
              <div class="meta-row">
                <span class="chip lavender">${esc(p.genre)}</span>
                <span class="chip">${p.wordCount} words</span>
              </div>
              <h3 class="mt-2">${esc(p.title)}</h3>
              <p class="small muted">${p.questions.length} inference &amp; argument questions</p>
            </div>
            <button class="btn btn-primary btn-block" data-open-rc="${p.id}">Read &amp; Practice</button>
          </div>
        `).join('')}
      </div>

      <h2 class="mt-3 mb-2">Verbal Ability (Logic-First Practice)</h2>
      <div class="card">
        <div class="row-between">
          <div>
            <h3>Para Jumbles, Odd Sentence Out, Para Summary &amp; Completion</h3>
            <p class="small muted" style="margin:0;">${vaCount} curated CAT-style questions with mandatory pair, pronoun chain, and theme-break explanations.</p>
          </div>
          <button class="btn btn-primary" data-open-va="0">Start VA Practice</button>
        </div>
      </div>
    `;
  }

  function renderVarcRc() {
    const p = (window.VARC_PASSAGES || []).find(x => x.id === ui.varcPassageId) || window.VARC_PASSAGES[0];
    const q = p.questions[ui.varcQIndex] || p.questions[0];
    const att = ui.varcAttempted[q.id];

    return `
      <div class="top-bar">
        <button class="btn btn-sm" data-nav="varc">← Back to VARC</button>
        <div class="meta-row">
          <span class="chip lavender">${esc(p.genre)}</span>
          <span class="chip">${esc(q.questionType)}</span>
        </div>
      </div>

      <div class="passage-box">
        <h2 style="font-family: var(--font-sans); margin-bottom:14px;">${esc(p.title)}</h2>
        ${p.paragraphs.map((para, i) => `
          <p><span class="para-tag">[P${i + 1}]</span>${esc(para)}</p>
        `).join('')}
      </div>

      <div class="card question-card mt-2">
        <div class="row-between">
          <span class="chip">Question ${ui.varcQIndex + 1} of ${p.questions.length}</span>
          <div style="display:flex; gap:6px;">
            ${p.questions.map((_, idx) => `
              <button class="btn btn-sm ${idx === ui.varcQIndex ? 'btn-primary' : ''}" data-rc-jump="${idx}">${idx + 1}</button>
            `).join('')}
          </div>
        </div>

        <div class="question-stem">${esc(q.stem)}</div>

        ${renderQuestionInput(q, att, 'rc')}
        ${att ? renderPostAnswerFeedback(q, att, 'rc') : ''}

        <div class="row-between mt-3">
          <button class="btn btn-sm" ${ui.varcQIndex === 0 ? 'disabled' : ''} data-rc-step="-1">← Previous</button>
          <button class="btn btn-sm btn-soft" ${ui.varcQIndex >= p.questions.length - 1 ? 'disabled' : ''} data-rc-step="1">Next →</button>
        </div>
      </div>
    `;
  }

  function renderVarcVa() {
    const list = window.VA_QUESTIONS || [];
    const q = list[ui.varcVaIndex] || list[0];
    const att = ui.varcAttempted[q.id];

    return `
      <div class="top-bar">
        <button class="btn btn-sm" data-nav="varc">← Back to VARC</button>
        <div class="meta-row">
          <span class="chip lavender">${esc(q.vaType)}</span>
          <span class="chip">Question ${ui.varcVaIndex + 1} of ${list.length}</span>
        </div>
      </div>

      <div class="card question-card">
        <div class="row-between">
          <span class="chip">${esc(q.vaType)} · ${q.type === 'tita' ? 'TITA' : 'MCQ'}</span>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            ${list.map((_, idx) => `
              <button class="btn btn-sm ${idx === ui.varcVaIndex ? 'btn-primary' : ''}" data-va-jump="${idx}">${idx + 1}</button>
            `).join('')}
          </div>
        </div>

        <div class="question-stem">${esc(q.stem)}</div>

        ${renderQuestionInput(q, att, 'va')}
        ${att ? renderPostAnswerFeedback(q, att, 'va') : ''}

        <div class="row-between mt-3">
          <button class="btn btn-sm" ${ui.varcVaIndex === 0 ? 'disabled' : ''} data-va-step="-1">← Previous</button>
          <button class="btn btn-sm btn-soft" ${ui.varcVaIndex >= list.length - 1 ? 'disabled' : ''} data-va-step="1">Next →</button>
        </div>
      </div>
    `;
  }

  // Shared Question Input & Feedback Helpers
  function renderQuestionInput(q, att, contextKey) {
    const locked = Boolean(att);
    const pendingChoice = (!locked && ui._pendingChoice && ui._pendingChoice[q.id]) ? ui._pendingChoice[q.id] : { value: '', confidence: 'high' };

    if (q.type === 'mcq') {
      const letters = ['A', 'B', 'C', 'D'];
      return `
        <div class="options-list">
          ${q.options.map((opt, idx) => {
            let cls = '';
            if (locked) {
              if (idx === q.correctIndex) cls = 'correct';
              else if (Number(att.userAnswer) === idx && !att.isCorrect) cls = 'incorrect';
            } else if (String(pendingChoice.value) === String(idx)) {
              cls = 'selected';
            }
            return `
              <button class="option-btn ${cls}" ${locked ? 'disabled' : ''} data-select-opt="${idx}" data-ctx="${contextKey}" data-qid="${q.id}">
                <span class="option-key">${letters[idx]}</span>
                <span>${esc(opt)}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${!locked ? renderSubmitControls(q, pendingChoice, contextKey) : ''}
      `;
    }

    return `
      <div class="tita-input-wrap">
        <label class="small muted" for="tita-field-${q.id}">${esc(q.answerFormat || 'Type your answer (TITA)')}</label>
        <input
          id="tita-field-${q.id}"
          class="tita-input"
          type="text"
          autocomplete="off"
          placeholder="Type answer..."
          value="${esc(locked ? att.userAnswer : pendingChoice.value)}"
          ${locked ? 'disabled' : ''}
          data-tita-qid="${q.id}"
        />
      </div>
      ${!locked ? renderSubmitControls(q, pendingChoice, contextKey) : ''}
    `;
  }

  function renderSubmitControls(q, pendingChoice, contextKey) {
    return `
      <div class="confidence-row sticky-mobile-actions">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="small muted">Confidence:</span>
          <div class="confidence-pills">
            <button type="button" class="conf-pill ${pendingChoice.confidence === 'high' ? 'active' : ''}" data-set-conf="high" data-qid="${q.id}">High</button>
            <button type="button" class="conf-pill ${pendingChoice.confidence === 'low' ? 'active' : ''}" data-set-conf="low" data-qid="${q.id}">Unsure / Low</button>
          </div>
        </div>
        <button class="btn btn-primary" data-submit-q="${q.id}" data-ctx="${contextKey}">Check answer</button>
      </div>
    `;
  }

  function renderPostAnswerFeedback(q, att, contextKey, extraNote = '') {
    const msg = getEncouragingFeedback(att.isCorrect, q.topicId);
    const conceptCard = !att.isCorrect ? getRelevantConceptCard(q) : null;

    return `
      <div class="mt-3 stack-sm">
        <div class="mentor-note ${att.isCorrect ? 'sage' : 'rose'}">
          <strong>${att.isCorrect ? 'Correct' : 'Not quite'} — ${esc(msg)}</strong>
          <div class="small mt-1">
            ${att.isCorrect
              ? (att.confidence === 'low' ? 'Marked as low confidence — we will gently revisit this concept later so it feels automatic.' : `Answer: ${esc(q.answerText)}`)
              : `Your answer: ${esc(AdaptiveEngine.formatUserAnswer(q, att.userAnswer))} · Correct answer: <strong>${esc(q.answerText)}</strong>`
            }
          </div>
        </div>

        ${att.microRevisionTriggered ? `
          <div class="mentor-note amber">
            <strong>Dedicated Micro-Revision Triggered</strong>
            <div class="small mt-1">You've hit this pattern more than once. Pause for 20 seconds and review the core rule below before attempting the next question.</div>
          </div>
        ` : ''}

        ${!att.isCorrect ? `
          <div class="card" style="background: var(--surface-subtle);">
            <div style="font-weight:600; font-size:14px;">Why did this happen? (Helps adapt your next questions)</div>
            <div class="reason-grid">
              ${Object.entries(MISTAKE_REASONS).map(([code, label]) => `
                <button class="reason-btn ${att.reason === code ? 'selected' : ''}" data-pick-reason="${code}" data-qid="${q.id}" data-ctx="${contextKey}">
                  <span class="option-key">${code}</span>
                  <span>${esc(label)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          ${conceptCard ? `
            <div class="card" style="border-color: var(--accent-border);">
              <div class="eyebrow">${esc(conceptCard.title)}</div>
              <ul class="recall-list small">
                ${conceptCard.bullets.map(b => `<li>${esc(b)}</li>`).join('')}
              </ul>
              ${conceptCard.formula ? `<div class="formula-box mt-1">${esc(conceptCard.formula)}</div>` : ''}
            </div>
          ` : ''}
        ` : ''}

        <details class="disclosure" ${!att.isCorrect ? 'open' : ''}>
          <summary>Step-by-step solution &amp; explanation</summary>
          <div class="disclosure-body stack-sm">
            <div>${esc(q.solution)}</div>
            ${extraNote ? `<div class="mentor-note">${esc(extraNote)}</div>` : ''}
            ${q.vaLogic ? `
              <div class="small">
                ${q.vaLogic.opening ? `<div><strong>Opening clue:</strong> ${esc(q.vaLogic.opening)}</div>` : ''}
                ${q.vaLogic.mandatoryPairs ? `<div><strong>Mandatory pairs:</strong> ${esc(q.vaLogic.mandatoryPairs)}</div>` : ''}
                ${q.vaLogic.pronouns ? `<div><strong>Pronouns / links:</strong> ${esc(q.vaLogic.pronouns)}</div>` : ''}
                ${q.vaLogic.theme ? `<div><strong>Central theme:</strong> ${esc(q.vaLogic.theme)}</div>` : ''}
                ${q.vaLogic.outlier ? `<div><strong>Why the odd sentence breaks it:</strong> ${esc(q.vaLogic.outlier)}</div>` : ''}
              </div>
            ` : ''}
            ${q.distractorAnalysis && !att.isCorrect && q.distractorAnalysis[att.userAnswer] ? `
              <div class="mentor-note amber small">
                <strong>Why your chosen option is incorrect:</strong> ${esc(q.distractorAnalysis[att.userAnswer])}
              </div>
            ` : ''}
          </div>
        </details>

        ${q.fastMethod ? `
          <details class="disclosure">
            <summary>Fast solving method</summary>
            <div class="disclosure-body">${esc(q.fastMethod)}</div>
          </details>
        ` : ''}

        ${q.temptingTrap ? `
          <details class="disclosure">
            <summary>Why the most tempting wrong option traps students</summary>
            <div class="disclosure-body">${esc(q.temptingTrap)}</div>
          </details>
        ` : ''}

        ${q.distractorAnalysis ? `
          <details class="disclosure">
            <summary>Option-by-option elimination breakdown</summary>
            <div class="disclosure-body stack-sm">
              ${Object.entries(q.distractorAnalysis).map(([idx, why]) => `
                <div><strong>Option ${['A','B','C','D'][idx]}:</strong> ${esc(why)}</div>
              `).join('')}
            </div>
          </details>
        ` : ''}
      </div>
    `;
  }

  // ---------------- PRACTICE / TEST RUNNER ----------------

  function renderPracticeRunner() {
    const sess = ui.practiceSession;
    if (!sess || sess.queueIds.length === 0) {
      return `
        <div class="card">
          <h2>No questions queued</h2>
          <p class="muted">Return home or pick a topic to begin.</p>
          <button class="btn btn-primary" data-nav="home">Go Home</button>
        </div>
      `;
    }

    if (sess.showSummary) {
      return renderSessionSummary(sess);
    }

    const qId = sess.queueIds[sess.index];
    const q = getQuestionById(qId);
    if (!q) {
      return `<div class="card"><p>Question not found.</p><button class="btn" data-nav="home">Home</button></div>`;
    }

    const att = sess.answers[q.id];
    const dilrSet = q.setId ? (window.DILR_SETS || []).find(s => s.id === q.setId) : null;
    const rcPassage = q.passageId ? (window.VARC_PASSAGES || []).find(p => p.id === q.passageId) : null;

    const desktopOpen = window.innerWidth > 960 ? 'open' : '';

    return `
      <div class="top-bar">
        <button class="btn btn-sm" data-nav="home">← Save &amp; Exit</button>
        <div class="meta-row">
          <span class="chip lavender">${esc(sess.title)}</span>
          <span class="chip">${sess.index + 1} / ${sess.queueIds.length}</span>
          <span class="chip calm-hide" id="session-timer-display">${formatTime(sess.elapsedSec)}</span>
        </div>
      </div>

      ${dilrSet ? `
        <details class="disclosure mb-2" ${desktopOpen}>
          <summary>Context: ${esc(dilrSet.title)} (Data &amp; Clues)</summary>
          <div class="disclosure-body">
            <p style="margin-top:0;">${esc(dilrSet.prompt)}</p>
            ${dilrSet.table ? `
              <div class="table-scroll">
                <table class="data-table">
                  <thead><tr>${dilrSet.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                  <tbody>${dilrSet.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
                </table>
              </div>
            ` : ''}
            <ul class="recall-list small">
              ${dilrSet.clues.map(c => `<li>${esc(c)}</li>`).join('')}
            </ul>
          </div>
        </details>
      ` : ''}

      ${rcPassage ? `
        <details class="disclosure mb-2" ${desktopOpen}>
          <summary>Passage: ${esc(rcPassage.title)}</summary>
          <div class="disclosure-body">
            <div class="passage-box" style="border:none; padding:6px 0;">
              ${rcPassage.paragraphs.map((p, i) => `<p><span class="para-tag">[P${i + 1}]</span>${esc(p)}</p>`).join('')}
            </div>
          </div>
        </details>
      ` : ''}

      <div class="card question-card">
        <div class="meta-row">
          <span class="chip">${esc(q.section)}</span>
          <span class="chip">${esc(getTopicLabel(q.topicId))}</span>
          <span class="chip">${esc(q.difficulty)}</span>
          ${att && att.isReinforcement ? `<span class="chip amber">Simpler reinforcement</span>` : ''}
        </div>

        <div class="question-stem">${esc(q.stem)}</div>

        ${renderQuestionInput(q, att, 'practice')}
        ${att ? renderPostAnswerFeedback(q, att, 'practice') : ''}

        <div class="row-between mt-3">
          <button class="btn btn-sm" ${sess.index === 0 ? 'disabled' : ''} data-practice-step="-1">← Previous</button>
          ${sess.index < sess.queueIds.length - 1
            ? `<button class="btn btn-primary" data-practice-step="1">${att ? 'Next question →' : 'Skip →'}</button>`
            : `<button class="btn btn-primary" data-action="finish-practice">Finish &amp; Review →</button>`
          }
        </div>
      </div>
    `;
  }

  function renderSessionSummary(sess) {
    const items = sess.queueIds.map(id => ({ q: getQuestionById(id), att: sess.answers[id] })).filter(x => x.q);
    const attempted = items.filter(x => x.att);
    const correct = attempted.filter(x => x.att.isCorrect);
    const missed = attempted.filter(x => !x.att.isCorrect);

    // CAT scoring: +3 correct, -1 wrong MCQ, 0 wrong TITA / unattempted
    let catScore = 0;
    attempted.forEach(({ q, att }) => {
      if (att.isCorrect) catScore += 3;
      else if (q.type === 'mcq') catScore -= 1;
    });
    const maxScore = items.length * 3;
    const accuracy = attempted.length ? Math.round((correct.length / attempted.length) * 100) : 0;

    const missedTopicIds = [...new Set(missed.map(m => m.q.topicId))];
    const nextAction = missedTopicIds.length > 0
      ? { label: `Revise ${getTopicLabel(missedTopicIds[0])}`, action: 'revise-missed-topic', topicId: missedTopicIds[0] }
      : { label: 'Review Flashcards', action: 'open-flashcards' };

    return `
      <div class="page-header">
        <div class="eyebrow">Session Complete</div>
        <h1>${esc(sess.title)}</h1>
      </div>

      <div class="mentor-note sage mb-2">
        ${missed.length === 0
          ? 'Clean run. Your recall and decision-making are steady.'
          : 'Good check. Every missed question here is one trap you will not fall into tomorrow.'}
      </div>

      <div class="grid-3 calm-hide mb-2">
        <div class="card">
          <div class="small muted">CAT-style score</div>
          <h2 style="margin:4px 0 0;">${catScore} / ${maxScore}</h2>
        </div>
        <div class="card">
          <div class="small muted">Accuracy</div>
          <h2 style="margin:4px 0 0;">${accuracy}% (${correct.length}/${attempted.length})</h2>
        </div>
        <div class="card">
          <div class="small muted">Time spent</div>
          <h2 style="margin:4px 0 0;">${formatTime(sess.elapsedSec)}</h2>
        </div>
      </div>

      <div class="card">
        <h3>Questions Missed (${missed.length})</h3>
        ${missed.length === 0
          ? '<p class="small muted" style="margin:0;">None missed in this session.</p>'
          : `<div class="stack-sm mt-1">
              ${missed.map(({ q, att }) => `
                <div class="priority-row">
                  <div>
                    <div style="font-weight:600; font-size:13.5px;">${esc(getTopicLabel(q.topicId))}</div>
                    <div class="small muted">${esc(q.stem.slice(0, 110))}${q.stem.length > 110 ? '...' : ''}</div>
                    <div class="small mt-1">Correct: <strong>${esc(q.answerText)}</strong>${att.reason ? ` · Reason ${att.reason}` : ''}</div>
                  </div>
                </div>
              `).join('')}
            </div>`
        }
      </div>

      <div class="card mt-2">
        <h3>Topics to Revise</h3>
        ${missedTopicIds.length === 0
          ? '<p class="small muted" style="margin:0;">All checked topics held firm.</p>'
          : `<div class="meta-row mt-1">${missedTopicIds.map(tid => `<span class="chip rose">${esc(getTopicLabel(tid))}</span>`).join('')}</div>`
        }
        <div class="row-between mt-3">
          <div>
            <div class="small muted">Recommended next step</div>
            <strong>${esc(nextAction.label)}</strong>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn" data-nav="home">Back to Home</button>
            <button class="btn btn-primary" data-summary-next="${nextAction.action}" data-topic="${nextAction.topicId || ''}">${esc(nextAction.label)}</button>
          </div>
        </div>
      </div>
    `;
  }

  // ---------------- FLASHCARDS STUDIO ----------------

  function renderFlashcards() {
    if (ui.flashQueue.length === 0) initFlashcardQueue(ui.flashDeck || 'ALL');
    const cardId = ui.flashQueue[ui.flashIndex];
    const card = (window.FLASHCARDS || []).find(c => c.id === cardId);
    const difficultCount = getDifficultFlashcards(state, 10).filter(c => c.st && c.st.reviewAgainCount > 0).length;

    const decks = [
      { id: 'ALL', label: `All (${window.FLASHCARDS.length})` },
      { id: 'QA', label: 'QA Formulas' },
      { id: 'DILR', label: 'DILR Strategy' },
      { id: 'VARC', label: 'VARC Traps' },
      { id: 'DIFFICULT', label: `Difficult Top 10${difficultCount ? ` (${difficultCount})` : ''}` }
    ];

    return `
      <div class="top-bar">
        <div>
          <div class="eyebrow">Spaced Retrieval</div>
          <h1>Flashcards</h1>
        </div>
        <button class="btn btn-soft" data-open-deck="DIFFICULT">Revise my difficult flashcards</button>
      </div>

      <div class="group-tabs">
        ${decks.map(d => `
          <button class="tab-btn ${ui.flashDeck === d.id ? 'active' : ''}" data-open-deck="${d.id}">
            ${esc(d.label)}
          </button>
        `).join('')}
      </div>

      ${card ? `
        <div class="flashcard-stage">
          <div class="flashcard-box ${!ui.flashRevealed ? 'tappable' : ''}" ${!ui.flashRevealed ? 'data-flash="reveal" role="button" tabindex="0"' : ''}>
            <div>
              <div class="row-between">
                <span class="chip lavender">${esc(card.section)} · ${esc(card.topicName)}</span>
                <span class="small muted">Card ${ui.flashIndex + 1} of ${ui.flashQueue.length}</span>
              </div>
              <div class="flashcard-front-q">${esc(card.front)}</div>
            </div>

            ${ui.flashRevealed ? `
              <div class="flashcard-answer">
                <div class="flashcard-formula">${esc(card.backFormula)}</div>
                <p style="margin:0 0 8px; font-size:14.5px;">${esc(card.backExplanation)}</p>
                <div class="small muted"><strong>Tiny example:</strong> ${esc(card.backExample)}</div>
              </div>
            ` : `
              <div style="padding-top:14px;">
                <button class="btn btn-primary btn-block" data-flash="reveal">Tap card or reveal answer</button>
              </div>
            `}
          </div>

          <div class="flashcard-controls sticky-mobile-actions">
            <button class="btn" data-flash="again" style="border-color: var(--amber-border); background: var(--surface-amber); color: var(--amber);">
              Review again
            </button>
            <button class="btn" data-flash="known" style="border-color: var(--sage-border); background: var(--surface-sage); color: var(--sage);">
              I know this
            </button>
            <button class="btn" data-flash="next">Next card →</button>
          </div>
          <p class="small muted mt-2" style="text-align:center;">
            "Review again" returns in 2–3 cards. Keys: Space · 1 · 2.
          </p>
        </div>
      ` : '<div class="card">No flashcards found in this filter.</div>'}
    `;
  }

  // ---------------- MISTAKE NOTEBOOK ----------------

  function renderMistakes() {
    const allMistakes = state.mistakes || [];
    const filtered = ui.mistakeFilter === 'ALL'
      ? allMistakes
      : allMistakes.filter(m => m.section === ui.mistakeFilter || m.reason === ui.mistakeFilter);

    return `
      <div class="top-bar">
        <div>
          <div class="eyebrow">Auto-Generated From Attempts</div>
          <h1>Mistake Notebook</h1>
        </div>
        <button class="btn btn-primary" ${allMistakes.length === 0 ? 'disabled' : ''} data-action="revise-mistakes">
          Revise my mistakes
        </button>
      </div>

      ${allMistakes.length === 0 ? `
        <div class="card">
          <h3>Your mistake notebook is clean</h3>
          <p class="small muted" style="margin:0;">Whenever you miss a question in QA, DILR, or VARC, it will be saved here with your mistake reason and the fast solving approach so you can revise it before exam day.</p>
        </div>
      ` : `
        <div class="group-tabs">
          ${['ALL', 'QA', 'DILR', 'VARC', 'A', 'B', 'C', 'D', 'E'].map(f => `
            <button class="tab-btn ${ui.mistakeFilter === f ? 'active' : ''}" data-mistake-filter="${f}">
              ${f === 'ALL' ? `All (${allMistakes.length})` : (MISTAKE_REASONS[f] ? `Reason ${f}` : f)}
            </button>
          `).join('')}
        </div>

        <div class="stack-md">
          ${filtered.map(m => `
            <div class="card">
              <div class="row-between">
                <div class="meta-row">
                  <span class="chip lavender">${esc(m.section)}</span>
                  <span class="chip">${esc(m.topicName)}</span>
                  <span class="chip amber">Reason ${esc(m.reason)}: ${esc(m.reasonLabel)}</span>
                </div>
                ${m.resolved ? '<span class="chip sage">Revisited</span>' : ''}
              </div>
              <p class="mt-2" style="margin-bottom:10px; font-weight:500;">${esc(m.stem)}</p>
              <div class="small muted">Your answer: <strong>${esc(m.userAnswerText)}</strong> · Correct answer: <strong style="color:var(--sage);">${esc(m.correctAnswerText)}</strong></div>
              <div class="mentor-note mt-2 small">
                <strong>Correct solving approach:</strong> ${esc(m.approach)}
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  // ---------------- YOUR FINAL REVISION PLAN ----------------

  function renderSprintPlan() {
    const plans = {
      'sprint-30': {
        id: 'sprint-30',
        title: '30-minute sprint',
        desc: 'A short confidence-building revision across core recall and mixed checks.',
        totalMin: 30,
        blocks: [
          { id: 'b1', title: 'QA High-Yield Formulas', mins: 10, desc: 'Quick flashcard retrieval on Arithmetic & Algebra.', launch: { type: 'deck', deck: 'QA' } },
          { id: 'b2', title: '1 Quick DILR Set', mins: 10, desc: 'Practice crisp constraint locking without rushing.', launch: { type: 'nav', nav: 'dilr' } },
          { id: 'b3', title: 'Quick Confidence Check', mins: 10, desc: '5 mixed questions to end on steady ground.', launch: { type: 'quick-confidence' } }
        ]
      },
      'sprint-60': {
        id: 'sprint-60',
        title: '60-minute sprint',
        desc: 'A balanced session covering all three sections and mistake consolidation.',
        totalMin: 60,
        blocks: [
          { id: 'b1', title: 'Quantitative Aptitude', mins: 25, desc: 'Adaptive QA practice targeting weak & partial topics.', launch: { type: 'practice', section: 'QA', count: 8 } },
          { id: 'b2', title: 'DILR', mins: 15, desc: 'Complete 1–2 sets with "How should I approach this set?" guidance.', launch: { type: 'nav', nav: 'dilr' } },
          { id: 'b3', title: 'VARC', mins: 15, desc: '1 RC passage or 4 VA logic questions.', launch: { type: 'nav', nav: 'varc' } },
          { id: 'b4', title: 'Mistake Notebook & Formula Recall', mins: 5, desc: 'Revisit saved errors or difficult flashcards.', launch: { type: 'mistakes-or-flash' } }
        ]
      },
      'sprint-90': {
        id: 'sprint-90',
        title: '90-minute sprint',
        desc: 'A deeper final revision with adaptive questions and a 15-question check.',
        totalMin: 90,
        blocks: [
          { id: 'b1', title: 'QA Deep Adaptive Block', mins: 35, desc: 'Targeted revision across Arithmetic, Algebra, Number System & Geometry.', launch: { type: 'practice', section: 'QA', count: 10 } },
          { id: 'b2', title: 'DILR Set Pair', mins: 25, desc: 'Solve 2 contrasting sets (DI table + LR arrangement).', launch: { type: 'nav', nav: 'dilr' } },
          { id: 'b3', title: 'VARC Comprehension & VA', mins: 20, desc: '1 RC passage + Para Jumbles / Odd Sentence Out.', launch: { type: 'nav', nav: 'varc' } },
          { id: 'b4', title: 'Difficult Flashcards & Mistake Review', mins: 10, desc: 'Clear your top-10 tricky formulas and saved mistakes.', launch: { type: 'deck', deck: 'DIFFICULT' } }
        ]
      }
    };

    const plan = plans[ui.sprintActiveId] || plans['sprint-60'];
    const prog = state.sprintProgress[plan.id] || { completedBlocks: [], elapsedSec: 0 };

    return `
      <div class="page-header">
        <div class="eyebrow">Structured Calm Revision</div>
        <h1>Your final revision plan</h1>
        <p class="subtitle">Pause or resume anytime. Skip any block you already feel solid on.</p>
      </div>

      <div class="group-tabs">
        ${Object.values(plans).map(p => `
          <button class="tab-btn ${ui.sprintActiveId === p.id ? 'active' : ''}" data-sprint-select="${p.id}">
            ${esc(p.title)}
          </button>
        `).join('')}
      </div>

      <div class="card mb-2">
        <div class="row-between">
          <div>
            <h2 style="margin-bottom:4px;">${esc(plan.title)}</h2>
            <p class="small muted" style="margin:0;">${esc(plan.desc)}</p>
          </div>
          <div class="calm-hide" style="display:flex; align-items:center; gap:10px;">
            <strong id="sprint-timer-display" style="font-family: var(--font-mono); font-size:18px;">${formatTime(prog.elapsedSec)}</strong>
            <button class="btn btn-sm ${ui.sprintRunning ? '' : 'btn-primary'}" data-sprint-toggle="${plan.id}">
              ${ui.sprintRunning ? 'Pause' : (prog.elapsedSec > 0 ? 'Resume' : 'Start timer')}
            </button>
          </div>
        </div>
      </div>

      <div class="stack-sm">
        ${plan.blocks.map(b => {
          const isDone = prog.completedBlocks.includes(b.id);
          return `
            <div class="sprint-block ${isDone ? 'done' : ''}">
              <div>
                <div class="meta-row">
                  <strong>${esc(b.title)}</strong>
                  <span class="chip calm-hide">${b.mins} min</span>
                  ${isDone ? '<span class="chip sage">Completed</span>' : ''}
                </div>
                <div class="small muted mt-1">${esc(b.desc)}</div>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button class="btn btn-sm" data-sprint-done="${plan.id}:${b.id}">${isDone ? 'Undo' : 'Mark done'}</button>
                <button class="btn btn-sm btn-primary" data-sprint-launch='${JSON.stringify(b.launch)}'>Open</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ---------------- BEFORE YOU ENTER THE EXAM ----------------

  function renderExamDay() {
    return `
      <div class="page-header">
        <div class="eyebrow">Exam-Day Strategy</div>
        <h1>Before you enter the exam</h1>
        <p class="subtitle">Simple, steady anchors for 29 November 2026.</p>
      </div>

      <div class="mentor-note mb-2" style="font-size:16px;">
        <strong>"You do not need to solve everything. You need to make good decisions."</strong>
      </div>

      <div class="card mb-2">
        <h3>CAT 2026 Structure &amp; Marking</h3>
        <ul class="recall-list">
          <li><strong>3 Timed Sections:</strong> VARC (40 minutes) → DILR (40 minutes) → QA (40 minutes). Total: 120 minutes.</li>
          <li><strong>Marking:</strong> +3 for every correct answer, −1 for every wrong MCQ, 0 penalty for wrong TITA or unanswered questions.</li>
          <li>Note: Question counts per section are not assumed fixed in advance — stay flexible and manage time by minutes, not by chasing a preset number.</li>
        </ul>
      </div>

      <div class="grid-3">
        <div class="card">
          <h3>VARC</h3>
          <ul class="recall-list small">
            <li>Read actively.</li>
            <li>Identify the author's central argument.</li>
            <li>Avoid unsupported inferences.</li>
            <li>Do not get emotionally attached to an answer option.</li>
          </ul>
        </div>

        <div class="card">
          <h3>DILR</h3>
          <ul class="recall-list small">
            <li>Scan all sets first.</li>
            <li>Select a set with manageable structure.</li>
            <li>Build an organised table.</li>
            <li>Avoid getting trapped in one set.</li>
          </ul>
        </div>

        <div class="card">
          <h3>QA</h3>
          <ul class="recall-list small">
            <li>Scan the questions in rounds.</li>
            <li>Solve familiar questions first.</li>
            <li>Avoid lengthy calculations when a simpler method exists.</li>
            <li>Do not spend excessive time on one question.</li>
          </ul>
        </div>
      </div>

      <div class="mentor-note sage mt-3">
        You have prepared for this. Let's trust your preparation.
      </div>
    `;
  }

  // ---------------- MAIN RENDER & EVENT WIRING ----------------

  function render() {
    syncCalmMode();
    updateActiveNav();
    renderMentorRail();

    let html = '';
    if (ui.view === 'home') html = renderHome();
    else if (ui.view === 'qa') html = renderQaHub();
    else if (ui.view === 'qa-topic') html = renderQaTopicRecall();
    else if (ui.view === 'dilr') html = renderDilrHub();
    else if (ui.view === 'dilr-set') html = renderDilrSet();
    else if (ui.view === 'varc') html = renderVarcHub();
    else if (ui.view === 'varc-rc') html = renderVarcRc();
    else if (ui.view === 'varc-va') html = renderVarcVa();
    else if (ui.view === 'practice') html = renderPracticeRunner();
    else if (ui.view === 'flashcards') html = renderFlashcards();
    else if (ui.view === 'mistakes') html = renderMistakes();
    else if (ui.view === 'sprint-plan') html = renderSprintPlan();
    else if (ui.view === 'exam-day') html = renderExamDay();
    else html = renderHome();

    viewRoot.innerHTML = html;
  }

  function showMicroQuizPrompt() {
    openModal(`
      <h2 id="modal-title">Quick Retention Check (3 Questions)</h2>
      <p class="muted">You just worked through 5 questions. Take a 3-minute, 3-question Micro Quiz on the concepts you recently revised to lock them in.</p>
      <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:18px;">
        <button class="btn" id="modal-dismiss-micro">Not right now</button>
        <button class="btn btn-primary" id="modal-start-micro">Start Micro Quiz</button>
      </div>
    `);
  }

  function handleAnswerSubmit(qId, ctx) {
    const q = getQuestionById(qId);
    if (!q) return;
    ui._pendingChoice = ui._pendingChoice || {};
    const pending = ui._pendingChoice[qId] || { value: '', confidence: 'high' };

    if (q.type === 'tita') {
      const inp = document.getElementById(`tita-field-${qId}`);
      if (inp) pending.value = inp.value;
    }

    if (pending.value === '' || pending.value === undefined || pending.value === null) {
      openModal(`
        <h3 id="modal-title">Select or enter an answer first</h3>
        <p class="small muted">Attempt the question before revealing the solution.</p>
        <div style="display:flex; justify-content:flex-end; margin-top:14px;">
          <button class="btn btn-primary" data-close-modal="1">Got it</button>
        </div>
      `);
      return;
    }

    const isCorrect = checkAnswer(q, pending.value);
    const timeSpentSec = Math.round((Date.now() - ui.questionTimerStart) / 1000);
    ui.questionTimerStart = Date.now();

    const adaptiveRes = recordAttempt(state, {
      question: q,
      userAnswer: pending.value,
      isCorrect,
      confidence: pending.confidence,
      timeSpentSec,
      reason: isCorrect ? null : 'B'
    });

    if (isCorrect) {
      resolveMistakeIfCorrect(state, q.id);
    }

    if (q.section === 'QA') {
      state.reviewedTopics = state.reviewedTopics || {};
      state.reviewedTopics[q.topicId] = Date.now();
    }
    recordActivityAndSync(`${q.section}: ${getTopicLabel(q.topicId)} — ${isCorrect ? 'Correct' : 'Reviewed'}`, 'question');

    const attRecord = {
      userAnswer: pending.value,
      isCorrect,
      confidence: pending.confidence,
      reason: isCorrect ? null : 'B',
      microRevisionTriggered: adaptiveRes.triggerMicroRevision
    };

    if (ctx === 'dilr') {
      ui.dilrAttempted[q.id] = attRecord;
      const set = (window.DILR_SETS || []).find(s => s.id === q.setId);
      if (set && set.questions.every(sq => Boolean(ui.dilrAttempted[sq.id]))) {
        ui.pendingLoveNoteAfterReaction = { reason: 'section', label: set.title };
      }
    } else if (ctx === 'rc') {
      ui.varcAttempted[q.id] = attRecord;
      const p = (window.VARC_PASSAGES || []).find(x => x.id === q.passageId);
      if (p && p.questions.every(pq => Boolean(ui.varcAttempted[pq.id]))) {
        ui.pendingLoveNoteAfterReaction = { reason: 'section', label: p.title };
      }
    } else if (ctx === 'va') {
      ui.varcAttempted[q.id] = attRecord;
      if ((window.VA_QUESTIONS || []).every(vq => Boolean(ui.varcAttempted[vq.id]))) {
        ui.pendingLoveNoteAfterReaction = { reason: 'section', label: 'Verbal Ability' };
      }
    } else if (ctx === 'practice' && ui.practiceSession) {
      ui.practiceSession.answers[q.id] = attRecord;

      // Adaptive rule: when wrong, insert 1 simpler reinforcement question immediately next + revisit later
      if (!isCorrect && adaptiveRes.reinforcementQuestionId) {
        const nextIdx = ui.practiceSession.index + 1;
        if (!ui.practiceSession.queueIds.includes(adaptiveRes.reinforcementQuestionId)) {
          ui.practiceSession.queueIds.splice(nextIdx, 0, adaptiveRes.reinforcementQuestionId);
        }
      }
      saveActiveSessionToStorage();
    }

    delete ui._pendingChoice[qId];
    render();

    // Queue Micro Quiz after closing the reaction sticker popup when triggered
    if (ctx === 'practice' && ui.practiceSession && ['adaptive', 'topic-practice', 'mistake-revision'].includes(ui.practiceSession.mode) && adaptiveRes.shouldOfferMicroQuiz) {
      state.adaptiveState.questionsSinceMicroQuiz = 0;
      window.SprintStorage.saveState(state);
      ui.pendingMicroQuizAfterReaction = true;
    }

    if (!isCorrect) {
      showReactionPopup('wrong', `Correct answer: ${q.answerText}. Let's tag why and lock the concept.`);
    } else if (pending.confidence === 'low') {
      showReactionPopup('unsure', 'Got it right even while unsure — we will revisit this later.');
    } else {
      showReactionPopup('correct', getEncouragingFeedback(true, q.topicId));
    }
  }

  // Global Delegated Click Listener
  document.addEventListener('click', (e) => {
    const target = e.target.closest('button, [data-nav], [data-flash]');
    if (!target) return;

    if (target.dataset.closeModal) {
      closeModal();
      return;
    }

    if (target.id === 'modal-dismiss-micro') {
      closeModal();
      return;
    }

    if (target.id === 'modal-start-micro') {
      closeModal();
      startPracticeSession({
        mode: 'micro-quiz',
        title: 'Micro Quiz (3 Questions)',
        queueIds: buildMicroQuizQueue(state)
      });
      return;
    }

    if (target.id === 'confirm-reset-yes') {
      state = window.SprintStorage.resetAll();
      ui.dilrAttempted = {};
      ui.varcAttempted = {};
      ui.practiceSession = null;
      ui.flashQueue = [];
      ui.remoteSnapshot = null;
      closeModal();
      if (window.LiveSync) {
        const zeroSnap = computeRevisionSnapshot(state);
        zeroSnap.reset = true;
        window.LiveSync.publish(zeroSnap);
      }
      navigate('home');
      return;
    }

    if (target.dataset.markTopic) {
      const tid = target.dataset.markTopic;
      state.reviewedTopics = state.reviewedTopics || {};
      if (state.reviewedTopics[tid]) {
        delete state.reviewedTopics[tid];
        recordActivityAndSync(`Unmarked Quick Recall: ${getTopicLabel(tid)}`, 'recall');
      } else {
        state.reviewedTopics[tid] = Date.now();
        recordActivityAndSync(`Quick Recall reviewed: ${getTopicLabel(tid)}`, 'recall');
      }
      render();
      return;
    }

    if (target.dataset.action === 'toggle-watch-mode') {
      state.watchMode = !state.watchMode;
      window.SprintStorage.saveState(state);
      if (window.LiveSync) window.LiveSync.setWatchMode(state.watchMode);
      render();
      return;
    }

    if (target.dataset.action === 'copy-watch-link') {
      const url = `${window.location.origin}${window.location.pathname}?watch=1&room=${encodeURIComponent(state.syncRoom || window.LiveSync.DEFAULT_ROOM)}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      ui.copySuccess = true;
      render();
      setTimeout(() => { ui.copySuccess = false; render(); }, 2500);
      return;
    }

    if (target.dataset.nav) {
      navigate(target.dataset.nav);
      return;
    }

    if (target.dataset.qaGroup) {
      ui.qaGroup = target.dataset.qaGroup;
      render();
      return;
    }

    if (target.dataset.topicRecall) {
      ui.qaTopicId = target.dataset.topicRecall;
      ui.view = 'qa-topic';
      render();
      return;
    }

    if (target.dataset.topicPractice) {
      const tid = target.dataset.topicPractice;
      startPracticeSession({
        mode: 'topic-practice',
        title: `Practice: ${getTopicLabel(tid)}`,
        section: 'QA',
        topicId: tid,
        count: 5
      });
      return;
    }

    if (target.dataset.topicTest) {
      const tid = target.dataset.topicTest;
      startPracticeSession({
        mode: 'topic-test',
        title: `Topic Test: ${getTopicLabel(tid)}`,
        section: 'QA',
        topicId: tid,
        queueIds: buildTopicTestQueue(tid)
      });
      return;
    }

    if (target.dataset.quickPractice) {
      const sec = target.dataset.quickPractice;
      startPracticeSession({
        mode: 'adaptive',
        title: `Quick ${sec} Practice`,
        section: sec,
        count: 6
      });
      return;
    }

    if (target.dataset.openDeck) {
      initFlashcardQueue(target.dataset.openDeck);
      ui.view = 'flashcards';
      render();
      return;
    }

    if (target.dataset.reviseTopic) {
      const tid = target.dataset.reviseTopic;
      const sec = target.dataset.reviseSec;
      if (sec === 'QA') {
        ui.qaTopicId = tid;
        ui.view = 'qa-topic';
        render();
      } else {
        startPracticeSession({
          mode: 'topic-practice',
          title: `Revision: ${getTopicLabel(tid)}`,
          section: sec,
          topicId: tid,
          count: 4
        });
      }
      return;
    }

    if (target.dataset.action === 'start-quick-confidence') {
      startPracticeSession({
        mode: 'quick-confidence',
        title: 'Quick Confidence Check (5 Questions)',
        queueIds: buildConfidenceCheckQueue(state, 5)
      });
      return;
    }

    if (target.dataset.action === 'resume-session') {
      resumeSavedSession();
      return;
    }

    if (target.dataset.action === 'discard-session') {
      state.activeSession = null;
      window.SprintStorage.saveState(state);
      render();
      return;
    }

    if (target.dataset.openDilr) {
      ui.dilrSetId = target.dataset.openDilr;
      ui.dilrQIndex = 0;
      ui.questionTimerStart = Date.now();
      ui.view = 'dilr-set';
      render();
      return;
    }

    if (target.dataset.dilrJump !== undefined) {
      ui.dilrQIndex = Number(target.dataset.dilrJump);
      ui.questionTimerStart = Date.now();
      render();
      return;
    }

    if (target.dataset.dilrStep !== undefined) {
      const set = (window.DILR_SETS || []).find(s => s.id === ui.dilrSetId);
      if (set) {
        ui.dilrQIndex = Math.max(0, Math.min(set.questions.length - 1, ui.dilrQIndex + Number(target.dataset.dilrStep)));
        ui.questionTimerStart = Date.now();
        render();
      }
      return;
    }

    if (target.dataset.openRc) {
      ui.varcPassageId = target.dataset.openRc;
      ui.varcQIndex = 0;
      ui.questionTimerStart = Date.now();
      ui.view = 'varc-rc';
      render();
      return;
    }

    if (target.dataset.rcJump !== undefined) {
      ui.varcQIndex = Number(target.dataset.rcJump);
      ui.questionTimerStart = Date.now();
      render();
      return;
    }

    if (target.dataset.rcStep !== undefined) {
      const p = (window.VARC_PASSAGES || []).find(x => x.id === ui.varcPassageId);
      if (p) {
        ui.varcQIndex = Math.max(0, Math.min(p.questions.length - 1, ui.varcQIndex + Number(target.dataset.rcStep)));
        ui.questionTimerStart = Date.now();
        render();
      }
      return;
    }

    if (target.dataset.openVa !== undefined) {
      ui.varcVaIndex = Number(target.dataset.openVa) || 0;
      ui.questionTimerStart = Date.now();
      ui.view = 'varc-va';
      render();
      return;
    }

    if (target.dataset.vaJump !== undefined) {
      ui.varcVaIndex = Number(target.dataset.vaJump);
      ui.questionTimerStart = Date.now();
      render();
      return;
    }

    if (target.dataset.vaStep !== undefined) {
      const list = window.VA_QUESTIONS || [];
      ui.varcVaIndex = Math.max(0, Math.min(list.length - 1, ui.varcVaIndex + Number(target.dataset.vaStep)));
      ui.questionTimerStart = Date.now();
      render();
      return;
    }

    if (target.dataset.selectOpt !== undefined) {
      const qId = target.dataset.qid;
      ui._pendingChoice = ui._pendingChoice || {};
      const cur = ui._pendingChoice[qId] || { value: '', confidence: 'high' };
      cur.value = Number(target.dataset.selectOpt);
      ui._pendingChoice[qId] = cur;
      render();
      return;
    }

    if (target.dataset.setConf) {
      const qId = target.dataset.qid;
      ui._pendingChoice = ui._pendingChoice || {};
      const cur = ui._pendingChoice[qId] || { value: '', confidence: 'high' };
      const inp = document.getElementById(`tita-field-${qId}`);
      if (inp) cur.value = inp.value;
      cur.confidence = target.dataset.setConf;
      ui._pendingChoice[qId] = cur;
      render();
      return;
    }

    if (target.dataset.submitQ) {
      handleAnswerSubmit(target.dataset.submitQ, target.dataset.ctx);
      return;
    }

    if (target.dataset.pickReason) {
      const reason = target.dataset.pickReason;
      const qId = target.dataset.qid;
      const ctx = target.dataset.ctx;
      const micro = updateMistakeReason(state, qId, reason);
      const bucket = ctx === 'dilr' ? ui.dilrAttempted : (ctx === 'rc' || ctx === 'va' ? ui.varcAttempted : (ui.practiceSession ? ui.practiceSession.answers : null));
      if (bucket && bucket[qId]) {
        bucket[qId].reason = reason;
        if (micro) bucket[qId].microRevisionTriggered = true;
      }
      if (ctx === 'practice') saveActiveSessionToStorage();
      render();
      return;
    }

    if (target.dataset.practiceStep !== undefined && ui.practiceSession) {
      const next = ui.practiceSession.index + Number(target.dataset.practiceStep);
      ui.practiceSession.index = Math.max(0, Math.min(ui.practiceSession.queueIds.length - 1, next));
      ui.questionTimerStart = Date.now();
      saveActiveSessionToStorage();
      render();
      return;
    }

    if (target.dataset.action === 'finish-practice' && ui.practiceSession) {
      ui.practiceSession.showSummary = true;
      const items = ui.practiceSession.queueIds.map(id => ({ q: getQuestionById(id), att: ui.practiceSession.answers[id] })).filter(x => x.att);
      const correct = items.filter(x => x.att.isCorrect).length;
      state.quizResults.push({
        id: `quiz-${Date.now()}`,
        mode: ui.practiceSession.mode,
        label: ui.practiceSession.title,
        total: ui.practiceSession.queueIds.length,
        correct,
        accuracy: items.length ? Math.round((correct / items.length) * 100) : 0,
        timestamp: Date.now()
      });
      saveActiveSessionToStorage();
      render();
      if (items.length > 0) {
        const isFull = ui.practiceSession.mode === 'final-confidence';
        showLoveNoteModal(isFull ? 'full' : 'section', ui.practiceSession.title);
      }
      return;
    }

    if (target.dataset.summaryNext) {
      const act = target.dataset.summaryNext;
      if (act === 'revise-missed-topic' && target.dataset.topic) {
        const tid = target.dataset.topic;
        const q = getAllQuestions().find(x => x.topicId === tid);
        if (q && q.section === 'QA') {
          ui.qaTopicId = tid;
          ui.view = 'qa-topic';
          render();
        } else {
          startPracticeSession({
            mode: 'topic-practice',
            title: `Revise: ${getTopicLabel(tid)}`,
            section: q ? q.section : 'ALL',
            topicId: tid,
            count: 4
          });
        }
      } else {
        initFlashcardQueue('ALL');
        ui.view = 'flashcards';
        render();
      }
      return;
    }

    if (target.dataset.flash) {
      handleFlashcardAction(target.dataset.flash);
      return;
    }

    if (target.dataset.mistakeFilter) {
      ui.mistakeFilter = target.dataset.mistakeFilter;
      render();
      return;
    }

    if (target.dataset.action === 'revise-mistakes') {
      const qIds = buildMistakeRevisionQueue(state, 8);
      if (qIds.length > 0) {
        startPracticeSession({
          mode: 'mistake-revision',
          title: 'Personalised Mistake Revision',
          queueIds: qIds
        });
      }
      return;
    }

    if (target.dataset.sprintSelect) {
      ui.sprintActiveId = target.dataset.sprintSelect;
      render();
      return;
    }

    if (target.dataset.sprintToggle) {
      const pid = target.dataset.sprintToggle;
      ui.sprintRunning = !ui.sprintRunning;
      if (ui.sprintInterval) clearInterval(ui.sprintInterval);
      if (ui.sprintRunning) {
        ui.sprintInterval = setInterval(() => {
          const prog = state.sprintProgress[pid] || { completedBlocks: [], elapsedSec: 0 };
          prog.elapsedSec += 1;
          state.sprintProgress[pid] = prog;
          if (prog.elapsedSec % 5 === 0) window.SprintStorage.saveState(state);
          const el = document.getElementById('sprint-timer-display');
          if (el) el.textContent = formatTime(prog.elapsedSec);
        }, 1000);
      } else {
        window.SprintStorage.saveState(state);
      }
      render();
      return;
    }

    if (target.dataset.sprintDone) {
      const [pid, bid] = target.dataset.sprintDone.split(':');
      const prog = state.sprintProgress[pid] || { completedBlocks: [], elapsedSec: 0 };
      const expectedCounts = { 'sprint-30': 3, 'sprint-60': 4, 'sprint-90': 4 };
      const planLabels = {
        'sprint-30': '30-minute sprint',
        'sprint-60': '60-minute sprint',
        'sprint-90': '90-minute sprint'
      };
      let justMarkedDone = false;
      if (prog.completedBlocks.includes(bid)) {
        prog.completedBlocks = prog.completedBlocks.filter(x => x !== bid);
      } else {
        prog.completedBlocks.push(bid);
        justMarkedDone = true;
      }
      state.sprintProgress[pid] = prog;
      recordActivityAndSync(`Sprint block ${justMarkedDone ? 'completed' : 'reopened'}`, 'sprint');
      render();
      if (justMarkedDone && prog.completedBlocks.length >= (expectedCounts[pid] || 4)) {
        const allPlansDone = Object.entries(expectedCounts).every(([k, cnt]) => {
          const p = state.sprintProgress[k];
          return p && (p.completedBlocks || []).length >= cnt;
        });
        state.loveNoteShownSprint = true;
        window.SprintStorage.saveState(state);
        showLoveNoteModal(allPlansDone ? 'full' : 'section', planLabels[pid] || 'this sprint');
      }
      return;
    }

    if (target.dataset.sprintLaunch) {
      const cfg = JSON.parse(target.dataset.sprintLaunch);
      if (cfg.type === 'nav') navigate(cfg.nav);
      else if (cfg.type === 'deck') {
        initFlashcardQueue(cfg.deck);
        ui.view = 'flashcards';
        render();
      } else if (cfg.type === 'quick-confidence') {
        startPracticeSession({
          mode: 'quick-confidence',
          title: 'Quick Confidence Check (5 Questions)',
          queueIds: buildConfidenceCheckQueue(state, 5)
        });
      } else if (cfg.type === 'practice') {
        startPracticeSession({
          mode: 'sprint-block',
          title: `Sprint Block: ${cfg.section}`,
          section: cfg.section,
          count: cfg.count
        });
      } else if (cfg.type === 'mistakes-or-flash') {
        if (state.mistakes.length > 0) navigate('mistakes');
        else {
          initFlashcardQueue('QA');
          ui.view = 'flashcards';
          render();
        }
      }
    }
  });

  // Input changes (TITA typing & DILR scratchpad & Calm mode toggles)
  document.addEventListener('input', (e) => {
    if (e.target.dataset.titaQid) {
      const qId = e.target.dataset.titaQid;
      ui._pendingChoice = ui._pendingChoice || {};
      const cur = ui._pendingChoice[qId] || { value: '', confidence: 'high' };
      cur.value = e.target.value;
      ui._pendingChoice[qId] = cur;
    }
    if (e.target.id === 'dilr-scratchpad' && ui.dilrSetId) {
      ui.dilrScratch[ui.dilrSetId] = e.target.value;
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'home-calm-toggle') {
      toggleCalmMode();
    }
  });

  // Keyboard shortcuts in Flashcards view
  document.addEventListener('keydown', (e) => {
    if (ui.view !== 'flashcards') return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.code === 'Space') {
      e.preventDefault();
      handleFlashcardAction('reveal');
    } else if (e.key === '1') {
      handleFlashcardAction('known');
    } else if (e.key === '2') {
      handleFlashcardAction('again');
    }
  });

  // Static Shell Controls
  document.getElementById('mobile-menu-btn').addEventListener('click', openSidebar);
  document.getElementById('mobile-close-btn').addEventListener('click', closeSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);
  sidebarCalmToggle.addEventListener('change', toggleCalmMode);
  mobileCalmBtn.addEventListener('click', toggleCalmMode);

  document.getElementById('reset-progress-btn').addEventListener('click', () => {
    openModal(`
      <h2 id="modal-title">Reset all saved progress?</h2>
      <p class="small muted">This clears your saved question attempts, mistake notebook, flashcard ratings, and active revision session from this browser.</p>
      <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:18px;">
        <button class="btn" data-close-modal="1">Cancel</button>
        <button class="btn" id="confirm-reset-yes" style="background:var(--rose); color:#fff; border-color:var(--rose);">Yes, reset progress</button>
      </div>
    `);
  });

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  // Boot + Real-Time Sync
  (function initSyncAndBoot() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('watch')) {
      state.watchMode = params.get('watch') === '1' || params.get('watch') === 'true';
    }
    if (params.get('room')) {
      state.syncRoom = params.get('room');
    }
    window.SprintStorage.saveState(state);

    if (window.LiveSync) {
      window.LiveSync.init({
        roomCode: state.syncRoom,
        isWatch: state.watchMode,
        onRemoteUpdate: (snap) => {
          ui.remoteSnapshot = snap;
          renderMentorRail();
          if (ui.view === 'home' && modalBackdrop.hidden) {
            render();
          }
          if (snap.pct >= 100 && state.watchMode && !state.loveNoteShownFull) {
            state.loveNoteShownFull = true;
          }
        },
        onStatusChange: (text, isConn) => {
          ui.syncStatus = text;
          ui.syncConnected = isConn;
          if (isConn && !state.watchMode) {
            const localSnap = computeRevisionSnapshot(state);
            if (localSnap.totalRevised > 0) {
              window.LiveSync.publish(localSnap);
            }
          }
          renderMentorRail();
          if (ui.view === 'home' && modalBackdrop.hidden) {
            render();
          }
        }
      });
    }
    render();
  })();
})();
