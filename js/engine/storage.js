window.SprintStorage = (function () {
  const STORAGE_KEY = 'preeti_cat_sprint_v1';

  function defaultState() {
    return {
      version: 2,
      calmMode: false,
      watchMode: false,
      syncRoom: 'vvkmj-preeti-cat-2026-sprint',
      attempts: [],
      mistakes: [],
      topicStats: {},
      reviewedTopics: {}, // { [topicId]: timestamp }
      flashcards: {},
      quizResults: [],
      recentFeed: [], // [{ label, kind, at }]
      loveNoteShownFull: false,
      loveNoteShownSprint: false,
      activeSession: null,
      sprintProgress: {
        'sprint-30': { completedBlocks: [], elapsedSec: 0 },
        'sprint-60': { completedBlocks: [], elapsedSec: 0 },
        'sprint-90': { completedBlocks: [], elapsedSec: 0 }
      },
      adaptiveState: {
        questionsSinceMicroQuiz: 0,
        reinforcementQueue: [], // [{ topicId, group, afterCount }]
        revisitQueue: []        // [{ topicId, waitRemaining, reason }]
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        reviewedTopics: { ...(parsed.reviewedTopics || {}) },
        recentFeed: Array.isArray(parsed.recentFeed) ? parsed.recentFeed : [],
        sprintProgress: { ...base.sprintProgress, ...(parsed.sprintProgress || {}) },
        adaptiveState: { ...base.adaptiveState, ...(parsed.adaptiveState || {}) }
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Fail gracefully if storage quota is exceeded
    }
  }

  function resetAll() {
    const prev = loadState();
    const fresh = defaultState();
    fresh.syncRoom = prev.syncRoom || fresh.syncRoom;
    fresh.watchMode = prev.watchMode || false;
    saveState(fresh);
    return fresh;
  }

  return {
    STORAGE_KEY,
    defaultState,
    loadState,
    saveState,
    resetAll
  };
})();
