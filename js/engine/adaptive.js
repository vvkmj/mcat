window.AdaptiveEngine = (function () {
  const MISTAKE_REASONS = {
    A: 'I did not know the concept.',
    B: 'I knew the concept but could not apply it.',
    C: 'I made a calculation error.',
    D: 'I misread the question.',
    E: 'I ran out of time.'
  };

  function getAllQuestions() {
    const qa = window.QA_QUESTIONS || [];
    const dilr = (window.DILR_SETS || []).flatMap(s => s.questions.map(q => ({ ...q, setTitle: s.title })));
    const rc = (window.VARC_PASSAGES || []).flatMap(p => p.questions.map(q => ({ ...q, passageTitle: p.title })));
    const va = window.VA_QUESTIONS || [];
    return [...qa, ...dilr, ...rc, ...va];
  }

  function getQuestionById(id) {
    return getAllQuestions().find(q => q.id === id) || null;
  }

  function getTopicLabel(topicId) {
    const qaTopic = (window.QA_TOPICS || []).find(t => t.id === topicId);
    if (qaTopic) return qaTopic.name;
    const map = {
      'dilr-tables': 'Tables & Missing Data',
      'dilr-scheduling': 'Scheduling & Constraints',
      'dilr-tournaments': 'Games & Tournaments',
      'dilr-circular': 'Circular Arrangements',
      'varc-rc-main': 'RC: Main Idea & Purpose',
      'varc-rc-tone': 'RC: Author Tone',
      'varc-rc-func': 'RC: Paragraph Function',
      'varc-rc-inf': 'RC: Inference',
      'varc-rc-sw': 'RC: Strengthen / Weaken',
      'varc-rc-context': 'RC: Meaning in Context',
      'varc-pj': 'VA: Para Jumbles',
      'varc-odd': 'VA: Odd Sentence Out',
      'varc-ps': 'VA: Para Summary',
      'varc-pc': 'VA: Para Completion'
    };
    return map[topicId] || topicId;
  }

  function getAllTopicsForSection(section) {
    if (section === 'QA') {
      return (window.QA_TOPICS || []).map(t => ({ id: t.id, name: t.name, section: 'QA', group: t.group }));
    }
    const questions = getAllQuestions().filter(q => q.section === section);
    const seen = new Map();
    questions.forEach(q => {
      if (!seen.has(q.topicId)) {
        seen.set(q.topicId, { id: q.topicId, name: getTopicLabel(q.topicId), section });
      }
    });
    return Array.from(seen.values());
  }

  function getTopicStatus(state, topicId) {
    const stat = state.topicStats[topicId];
    if (!stat || stat.attempts === 0) return 'partial';
    const hasUnresolvedMistake = state.mistakes.some(m => m.topicId === topicId && !m.resolved);
    const acc = stat.correct / stat.attempts;
    if (acc < 0.7 || stat.recentMisses > 0 || hasUnresolvedMistake) {
      return 'weak';
    }
    if (stat.attempts >= 2 && acc >= 0.8 && stat.streakCorrect >= 2 && (stat.lowConfCorrect || 0) === 0) {
      return 'strong';
    }
    return 'partial';
  }

  function getTopicMasteryPct(state, topicId) {
    const stat = state.topicStats[topicId];
    if (!stat || stat.attempts === 0) return null;
    const rawAcc = stat.correct / stat.attempts;
    const lowConfPenalty = Math.min(0.15, (stat.lowConfCorrect || 0) * 0.05);
    return Math.max(0, Math.min(100, Math.round((rawAcc - lowConfPenalty) * 100)));
  }

  function getSectionMastery(state, section) {
    const attempts = state.attempts.filter(a => a.section === section);
    if (attempts.length === 0) {
      return { attempted: 0, pct: 0, label: 'Not tested yet' };
    }
    const correct = attempts.filter(a => a.correct).length;
    const lowConf = attempts.filter(a => a.correct && a.confidence === 'low').length;
    const pct = Math.max(0, Math.min(100, Math.round(((correct / attempts.length) - (lowConf / attempts.length) * 0.1) * 100)));
    return { attempted: attempts.length, pct, label: `${pct}%` };
  }

  function getWeakestTopics(state, section, limit = 2) {
    const topics = getAllTopicsForSection(section);
    const scored = topics
      .map(t => {
        const stat = state.topicStats[t.id] || { attempts: 0, correct: 0, recentMisses: 0, lowConfCorrect: 0 };
        const status = getTopicStatus(state, t.id);
        const acc = stat.attempts > 0 ? stat.correct / stat.attempts : 0.65;
        // Lower score = higher priority / weaker
        const score = acc - (stat.recentMisses * 0.25) - ((stat.lowConfCorrect || 0) * 0.1) + (stat.attempts === 0 ? 0.2 : 0);
        return { ...t, stat, status, score };
      })
      .filter(t => t.stat.attempts > 0 && (t.stat.correct < t.stat.attempts || (t.stat.lowConfCorrect || 0) > 0 || (t.stat.recentMisses || 0) > 0))
      .sort((a, b) => a.score - b.score);

    if (scored.length === 0) {
      return [];
    }
    return scored.slice(0, limit);
  }

  function getRevisionPriorities(state, limit = 3) {
    const allTopics = [
      ...getAllTopicsForSection('QA'),
      ...getAllTopicsForSection('DILR'),
      ...getAllTopicsForSection('VARC')
    ];

    const attempted = allTopics
      .map(t => {
        const stat = state.topicStats[t.id];
        if (!stat || stat.attempts === 0) return null;
        const status = getTopicStatus(state, t.id);
        const acc = stat.correct / stat.attempts;
        const urgency = (1 - acc) * 100 + (stat.recentMisses * 25) + ((stat.lowConfCorrect || 0) * 15);
        let note = 'Needs reinforcement';
        if (status === 'weak') note = `Missed recently (${stat.correct}/${stat.attempts} correct)`;
        else if (stat.lowConfCorrect > 0) note = 'Correct, but marked low confidence';
        else if (status === 'partial') note = 'Worth one more check';
        return { ...t, status, urgency, note };
      })
      .filter(Boolean)
      .sort((a, b) => b.urgency - a.urgency);

    if (attempted.length >= limit) {
      return attempted.slice(0, limit);
    }

    // Fill remaining slots with high-yield CAT revision priorities (transparently labeled)
    const fallbackIds = ['arith-pct', 'alg-quad', 'ns-rem-cyc'];
    const existingIds = new Set(attempted.map(a => a.id));
    for (const fid of fallbackIds) {
      if (attempted.length >= limit) break;
      if (!existingIds.has(fid)) {
        const t = allTopics.find(x => x.id === fid);
        if (t) {
          attempted.push({
            ...t,
            status: 'partial',
            urgency: 10,
            note: 'High-yield CAT anchor — check with Quick Recall or 1 question'
          });
        }
      }
    }
    return attempted.slice(0, limit);
  }

  function checkAnswer(question, userAnswer) {
    if (question.type === 'mcq') {
      return Number(userAnswer) === Number(question.correctIndex);
    }
    const cleanUser = String(userAnswer ?? '').trim().replace(/,/g, '').toLowerCase();
    const cleanAns = String(question.correctAnswer ?? '').trim().replace(/,/g, '').toLowerCase();
    if (!cleanUser) return false;
    // Numeric equivalence check if both parse cleanly as finite numbers
    if (!isNaN(Number(cleanUser)) && !isNaN(Number(cleanAns))) {
      return Math.abs(Number(cleanUser) - Number(cleanAns)) < 1e-6;
    }
    return cleanUser === cleanAns;
  }

  function formatUserAnswer(question, userAnswer) {
    if (question.type === 'mcq') {
      const idx = Number(userAnswer);
      const label = ['A', 'B', 'C', 'D'][idx] || '';
      const text = question.options && question.options[idx] ? question.options[idx] : '';
      return text ? `${label}. ${text}` : 'No answer';
    }
    return String(userAnswer ?? '').trim() || 'Blank';
  }

  function findSimplerReinforcementId(state, question, excludeIds = []) {
    const all = getAllQuestions();
    const recentlyAttempted = new Set(state.attempts.slice(-8).map(a => a.questionId));
    const excluded = new Set([...excludeIds, question.id]);

    // 1. Easier question in same topic
    const sameTopicEasy = all.find(
      q => q.topicId === question.topicId && !excluded.has(q.id) && q.difficulty === 'easy'
    );
    if (sameTopicEasy) return sameTopicEasy.id;

    // 2. Any other question in same topic
    const sameTopicOther = all.find(
      q => q.topicId === question.topicId && !excluded.has(q.id)
    );
    if (sameTopicOther) return sameTopicOther.id;

    // 3. Easier question in same QA group or same section
    const qaTopic = (window.QA_TOPICS || []).find(t => t.id === question.topicId);
    if (qaTopic) {
      const groupTopicIds = new Set(window.QA_TOPICS.filter(t => t.group === qaTopic.group).map(t => t.id));
      const sameGroupEasy = all.find(
        q => groupTopicIds.has(q.topicId) && !excluded.has(q.id) && !recentlyAttempted.has(q.id) && q.difficulty === 'easy'
      );
      if (sameGroupEasy) return sameGroupEasy.id;
    }

    const sameSectionEasy = all.find(
      q => q.section === question.section && !excluded.has(q.id) && !recentlyAttempted.has(q.id) && q.difficulty === 'easy'
    );
    return sameSectionEasy ? sameSectionEasy.id : null;
  }

  function findFollowUpTopicQuestionId(state, topicId, excludeIds = []) {
    const all = getAllQuestions();
    const excluded = new Set(excludeIds);
    const sameTopic = all.filter(q => q.topicId === topicId && !excluded.has(q.id));
    if (sameTopic.length > 0) return sameTopic[0].id;

    const qaTopic = (window.QA_TOPICS || []).find(t => t.id === topicId);
    if (qaTopic) {
      const groupIds = new Set(window.QA_TOPICS.filter(t => t.group === qaTopic.group).map(t => t.id));
      const sameGroup = all.filter(q => groupIds.has(q.topicId) && !excluded.has(q.id));
      if (sameGroup.length > 0) return sameGroup[0].id;
    }
    return null;
  }

  function recordAttempt(state, { question, userAnswer, isCorrect, confidence, timeSpentSec, reason }) {
    const now = Date.now();
    const entry = {
      id: `att-${now}-${Math.random().toString(36).slice(2, 6)}`,
      questionId: question.id,
      section: question.section,
      topicId: question.topicId,
      difficulty: question.difficulty,
      correct: isCorrect,
      userAnswer,
      confidence: confidence || 'high',
      reason: isCorrect ? null : (reason || null),
      timeSpentSec: timeSpentSec || 0,
      timestamp: now
    };
    state.attempts.push(entry);

    const prev = state.topicStats[question.topicId] || {
      attempts: 0,
      correct: 0,
      lowConfCorrect: 0,
      recentMisses: 0,
      streakCorrect: 0,
      reasonCounts: {},
      microRevisionShown: false,
      lastReviewedAt: now
    };

    prev.attempts += 1;
    prev.lastReviewedAt = now;

    let triggerMicroRevision = false;
    let reinforcementQuestionId = null;

    if (isCorrect) {
      prev.correct += 1;
      prev.streakCorrect += 1;
      if (confidence === 'low') {
        prev.lowConfCorrect = (prev.lowConfCorrect || 0) + 1;
        // Schedule a gentle revisit after 3 questions
        state.adaptiveState.revisitQueue.push({
          topicId: question.topicId,
          excludeId: question.id,
          waitRemaining: 3,
          note: 'Revisit: answered earlier with low confidence'
        });
      } else {
        prev.lowConfCorrect = Math.max(0, (prev.lowConfCorrect || 0) - 1);
        if (prev.streakCorrect >= 2) {
          prev.recentMisses = 0;
        }
      }
    } else {
      prev.streakCorrect = 0;
      prev.recentMisses += 1;
      prev.lastReason = reason || 'B';
      prev.reasonCounts = prev.reasonCounts || {};
      const rKey = reason || 'B';
      prev.reasonCounts[rKey] = (prev.reasonCounts[rKey] || 0) + 1;

      // Repeated mistake on same topic OR same reason >= 2 times triggers dedicated micro-revision
      const totalReasonCount = state.attempts.filter(a => !a.correct && a.reason === rKey).length;
      if (prev.recentMisses >= 2 || prev.reasonCounts[rKey] >= 2 || totalReasonCount >= 3) {
        triggerMicroRevision = true;
      }

      // Queue 1 simpler reinforcement question immediately next, plus delayed revisit after 2-3 questions
      reinforcementQuestionId = findSimplerReinforcementId(state, question);
      if (reinforcementQuestionId) {
        state.adaptiveState.reinforcementQueue.push({
          questionId: reinforcementQuestionId,
          sourceQuestionId: question.id,
          topicId: question.topicId
        });
      }
      state.adaptiveState.revisitQueue.push({
        topicId: question.topicId,
        excludeId: question.id,
        waitRemaining: 3,
        note: 'Retention check on a concept you missed earlier'
      });

      // Save to Mistake Notebook
      const existingIdx = state.mistakes.findIndex(m => m.questionId === question.id);
      const mistakeRecord = {
        id: existingIdx >= 0 ? state.mistakes[existingIdx].id : `mis-${now}`,
        questionId: question.id,
        section: question.section,
        topicId: question.topicId,
        topicName: getTopicLabel(question.topicId),
        stem: question.stem,
        userAnswerText: formatUserAnswer(question, userAnswer),
        correctAnswerText: question.answerText,
        reason: rKey,
        reasonLabel: MISTAKE_REASONS[rKey] || MISTAKE_REASONS.B,
        approach: question.fastMethod || question.solution,
        timestamp: now,
        resolved: false
      };
      if (existingIdx >= 0) {
        state.mistakes[existingIdx] = mistakeRecord;
      } else {
        state.mistakes.unshift(mistakeRecord);
      }
    }

    state.topicStats[question.topicId] = prev;

    // Decrement wait timers on existing revisit items
    state.adaptiveState.revisitQueue.forEach((item, idx) => {
      if (idx < state.adaptiveState.revisitQueue.length - 1 || isCorrect) {
        item.waitRemaining = Math.max(0, item.waitRemaining - 1);
      }
    });

    // Track micro-quiz counter (every 4–6 questions)
    state.adaptiveState.questionsSinceMicroQuiz = (state.adaptiveState.questionsSinceMicroQuiz || 0) + 1;

    window.SprintStorage.saveState(state);

    return {
      triggerMicroRevision,
      reinforcementQuestionId,
      shouldOfferMicroQuiz: state.adaptiveState.questionsSinceMicroQuiz >= 5
    };
  }

  function updateMistakeReason(state, questionId, reason) {
    const m = state.mistakes.find(x => x.questionId === questionId);
    if (m) {
      m.reason = reason;
      m.reasonLabel = MISTAKE_REASONS[reason] || MISTAKE_REASONS.B;
    }
    const lastAtt = [...state.attempts].reverse().find(a => a.questionId === questionId && !a.correct);
    if (lastAtt) {
      lastAtt.reason = reason;
    }
    const stat = state.topicStats[m ? m.topicId : ''];
    let triggerMicroRevision = false;
    if (stat) {
      stat.lastReason = reason;
      stat.reasonCounts = stat.reasonCounts || {};
      stat.reasonCounts[reason] = (stat.reasonCounts[reason] || 0) + 1;
      if (stat.reasonCounts[reason] >= 2 || stat.recentMisses >= 2) {
        triggerMicroRevision = true;
      }
    }
    window.SprintStorage.saveState(state);
    return triggerMicroRevision;
  }

  function resolveMistakeIfCorrect(state, questionId) {
    const m = state.mistakes.find(x => x.questionId === questionId);
    if (m) {
      m.resolved = true;
      window.SprintStorage.saveState(state);
    }
  }

  // Adaptive Queue Builder: 60% weak, 30% partial, 10% strong
  function buildAdaptivePracticeQueue(state, { section = 'ALL', count = 8, targetTopicId = null } = {}) {
    const all = getAllQuestions().filter(q => section === 'ALL' || q.section === section);
    const recentIds = new Set(state.attempts.slice(-4).map(a => a.questionId));
    const lastId = state.attempts.length ? state.attempts[state.attempts.length - 1].questionId : null;

    if (targetTopicId) {
      const topicQs = all.filter(q => q.topicId === targetTopicId);
      const stat = state.topicStats[targetTopicId];
      // Order difficulty based on her current level in this topic
      const diffRank = (stat && stat.streakCorrect >= 2)
        ? { difficult: 0, moderate: 1, easy: 2 }
        : (stat && stat.recentMisses > 0)
          ? { easy: 0, moderate: 1, difficult: 2 }
          : { moderate: 0, easy: 1, difficult: 2 };
      const sorted = [...topicQs].sort((a, b) => (diffRank[a.difficulty] ?? 1) - (diffRank[b.difficulty] ?? 1));
      // Add additional related QA group questions if topic has < count
      if (sorted.length < count) {
        const qaTopic = (window.QA_TOPICS || []).find(t => t.id === targetTopicId);
        if (qaTopic) {
          const groupIds = new Set(window.QA_TOPICS.filter(t => t.group === qaTopic.group).map(t => t.id));
          const extras = all.filter(q => groupIds.has(q.topicId) && q.topicId !== targetTopicId);
          sorted.push(...extras);
        }
      }
      return sorted.slice(0, count).map(q => q.id);
    }

    const picked = [];
    const pickedSet = new Set();

    const addQ = (q) => {
      if (!q || pickedSet.has(q.id)) return false;
      picked.push(q.id);
      pickedSet.add(q.id);
      return true;
    };

    // 1. Drain due revisit items first (avoiding exact same question as last attempt)
    const dueRevisits = state.adaptiveState.revisitQueue.filter(r => r.waitRemaining <= 0);
    for (const rev of dueRevisits) {
      if (picked.length >= Math.min(2, count)) break;
      const cand = all.find(q => q.topicId === rev.topicId && q.id !== rev.excludeId && q.id !== lastId && !pickedSet.has(q.id));
      if (addQ(cand)) {
        state.adaptiveState.revisitQueue = state.adaptiveState.revisitQueue.filter(r => r !== rev);
      }
    }

    // Partition pool by weak / partial / strong
    const buckets = { weak: [], partial: [], strong: [] };
    for (const q of all) {
      if (q.id === lastId) continue;
      const st = getTopicStatus(state, q.topicId);
      buckets[st].push(q);
    }

    // Prefer unattempted / less-recent questions inside each bucket
    const attemptCounts = {};
    state.attempts.forEach(a => {
      attemptCounts[a.questionId] = (attemptCounts[a.questionId] || 0) + 1;
    });
    const sortBucket = (arr, targetDiff) => arr.sort((a, b) => {
      const statA = state.topicStats[a.topicId] || { recentMisses: 0, attempts: 0, correct: 0 };
      const statB = state.topicStats[b.topicId] || { recentMisses: 0, attempts: 0, correct: 0 };
      const missDiff = (statB.recentMisses || 0) - (statA.recentMisses || 0);
      if (missDiff !== 0) return missDiff;
      const recA = recentIds.has(a.id) ? 1 : 0;
      const recB = recentIds.has(b.id) ? 1 : 0;
      if (recA !== recB) return recA - recB;
      const cntDiff = (attemptCounts[a.id] || 0) - (attemptCounts[b.id] || 0);
      if (cntDiff !== 0) return cntDiff;
      const dA = a.difficulty === targetDiff ? 0 : 1;
      const dB = b.difficulty === targetDiff ? 0 : 1;
      return dA - dB;
    });

    sortBucket(buckets.weak, 'easy');
    sortBucket(buckets.partial, 'moderate');
    sortBucket(buckets.strong, 'difficult');

    const weakQuota = Math.round(count * 0.6);
    const partialQuota = Math.round(count * 0.3);
    const strongQuota = Math.max(0, count - weakQuota - partialQuota);

    const pullFrom = (bucket, n) => {
      let taken = 0;
      for (const q of bucket) {
        if (taken >= n || picked.length >= count) break;
        if (addQ(q)) taken += 1;
      }
    };

    pullFrom(buckets.weak, weakQuota);
    pullFrom(buckets.partial, partialQuota);
    pullFrom(buckets.strong, strongQuota);

    // Fill remainder from any remaining questions
    const remainder = [...buckets.weak, ...buckets.partial, ...buckets.strong];
    pullFrom(remainder, count - picked.length);

    window.SprintStorage.saveState(state);
    return picked;
  }

  function buildTopicTestQueue(topicId) {
    // 5 questions: 1 easy, 3 moderate, 1 difficult (from topic first, then group/QA fallback)
    const all = window.QA_QUESTIONS || [];
    const topicQs = all.filter(q => q.topicId === topicId);
    const qaTopic = (window.QA_TOPICS || []).find(t => t.id === topicId);
    const groupIds = qaTopic
      ? new Set(window.QA_TOPICS.filter(t => t.group === qaTopic.group).map(t => t.id))
      : new Set();
    const groupQs = all.filter(q => groupIds.has(q.topicId) && q.topicId !== topicId);
    const pool = [...topicQs, ...groupQs, ...all];

    const selected = [];
    const used = new Set();
    const takeDiff = (diff, target) => {
      let n = 0;
      for (const q of pool) {
        if (n >= target) break;
        if (!used.has(q.id) && q.difficulty === diff) {
          selected.push(q.id);
          used.add(q.id);
          n += 1;
        }
      }
    };

    takeDiff('easy', 1);
    takeDiff('moderate', 3);
    takeDiff('difficult', 1);

    // Fill to 5 if any difficulty slot was short in narrow pool
    for (const q of pool) {
      if (selected.length >= 5) break;
      if (!used.has(q.id)) {
        selected.push(q.id);
        used.add(q.id);
      }
    }
    return selected.slice(0, 5);
  }

  function buildConfidenceCheckQueue(state, totalCount = 5) {
    // 5 = Quick Confidence Check (2 QA, 1 DILR, 2 VARC), 15 = Final Confidence Check (5 QA, 5 DILR, 5 VARC)
    const perSec = totalCount === 15 ? { QA: 5, DILR: 5, VARC: 5 } : { QA: 2, DILR: 1, VARC: 2 };
    const qaIds = buildAdaptivePracticeQueue(state, { section: 'QA', count: perSec.QA });
    const dilrAll = (window.DILR_SETS || []).flatMap(s => s.questions).map(q => q.id);
    const varcAll = [
      ...(window.VARC_PASSAGES || []).flatMap(p => p.questions).map(q => q.id),
      ...(window.VA_QUESTIONS || []).map(q => q.id)
    ];

    const pickUnseen = (ids, n) => {
      const seen = new Set(state.attempts.slice(-10).map(a => a.questionId));
      const fresh = ids.filter(id => !seen.has(id));
      const combined = [...fresh, ...ids.filter(id => seen.has(id))];
      return combined.slice(0, n);
    };

    return [
      ...qaIds,
      ...pickUnseen(dilrAll, perSec.DILR),
      ...pickUnseen(varcAll, perSec.VARC)
    ];
  }

  function buildMicroQuizQueue(state) {
    // 3 questions testing recently revised concepts
    const recentTopicIds = [...new Set(state.attempts.slice(-6).map(a => a.topicId))];
    const all = getAllQuestions();
    const lastId = state.attempts.length ? state.attempts[state.attempts.length - 1].questionId : null;
    const recentAttempted = new Set(state.attempts.slice(-5).map(a => a.questionId));
    const picked = [];

    for (const tid of recentTopicIds) {
      if (picked.length >= 3) break;
      const cand = all.find(q => q.topicId === tid && !recentAttempted.has(q.id) && q.id !== lastId && !picked.includes(q.id));
      if (cand) picked.push(cand.id);
    }

    if (picked.length < 3) {
      const adaptiveFill = buildAdaptivePracticeQueue(state, { count: 3 - picked.length });
      for (const id of adaptiveFill) {
        if (!picked.includes(id) && picked.length < 3) picked.push(id);
      }
    }
    return picked.slice(0, 3);
  }

  function buildMistakeRevisionQueue(state, limit = 8) {
    const unresolved = state.mistakes.filter(m => !m.resolved);
    const source = unresolved.length > 0 ? unresolved : state.mistakes;
    if (source.length === 0) return [];

    const all = getAllQuestions();
    const queue = [];
    const used = new Set();

    // Pair a fresh conceptual twin from the same topic alongside missed questions
    for (const m of source) {
      if (queue.length >= limit) break;
      const twin = all.find(q => q.topicId === m.topicId && q.id !== m.questionId && !used.has(q.id));
      if (twin) {
        queue.push(twin.id);
        used.add(twin.id);
      }
      if (queue.length < limit && !used.has(m.questionId)) {
        queue.push(m.questionId);
        used.add(m.questionId);
      }
    }
    return queue.slice(0, limit);
  }

  // Flashcard Spaced Retrieval
  function rateFlashcard(state, cardId, rating) {
    const prev = state.flashcards[cardId] || {
      knownCount: 0,
      reviewAgainCount: 0,
      struggleScore: 0,
      seenCount: 0,
      lastRatedAt: 0
    };
    prev.seenCount += 1;
    prev.lastRatedAt = Date.now();
    if (rating === 'again') {
      prev.reviewAgainCount += 1;
      prev.struggleScore += 2;
    } else if (rating === 'known') {
      prev.knownCount += 1;
      prev.struggleScore = Math.max(0, prev.struggleScore - 1);
    }
    state.flashcards[cardId] = prev;
    window.SprintStorage.saveState(state);
    return prev;
  }

  function getDifficultFlashcards(state, limit = 10) {
    const cards = window.FLASHCARDS || [];
    const ranked = cards
      .map(c => {
        const st = state.flashcards[c.id] || { reviewAgainCount: 0, struggleScore: 0, knownCount: 0, seenCount: 0 };
        return { ...c, st };
      })
      .filter(c => c.st.reviewAgainCount > 0 || c.st.struggleScore > 0)
      .sort((a, b) => (b.st.struggleScore - a.st.struggleScore) || (b.st.reviewAgainCount - a.st.reviewAgainCount));

    if (ranked.length > 0) return ranked.slice(0, limit);
    // If none rated difficult yet, surface 10 high-yield cards across all 3 sections
    return [
      ...cards.filter(c => c.section === 'QA').slice(0, 6),
      ...cards.filter(c => c.section === 'DILR').slice(0, 2),
      ...cards.filter(c => c.section === 'VARC').slice(0, 2)
    ].slice(0, limit);
  }

  return {
    MISTAKE_REASONS,
    getAllQuestions,
    getQuestionById,
    getTopicLabel,
    getAllTopicsForSection,
    getTopicStatus,
    getTopicMasteryPct,
    getSectionMastery,
    getWeakestTopics,
    getRevisionPriorities,
    checkAnswer,
    formatUserAnswer,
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
  };
})();
