window.SprintStorage = (function () {
  const STORAGE_KEY = 'preeti_cat_sprint_v1';

  function defaultState() {
    return {
      version: 1,
      calmMode: false,
      attempts: [],
      mistakes: [],
      topicStats: {},
      flashcards: {},
      quizResults: [],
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
    const fresh = defaultState();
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
