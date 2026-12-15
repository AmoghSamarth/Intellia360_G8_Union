import { REFLECT_RECAP_QUESTIONS, STORY_SLIDES, WONDER_QUESTIONS } from '../data/storyData.js';

export const PROGRESS_STORAGE_KEY = 'union_quest_progress_v1';

/**
 * Progression and reward calculation helpers matching Intellia360 game rules.
 */
export function calculateWorldStars(correctCount) {
  if (correctCount >= 8) return 3;
  if (correctCount >= 6) return 2;
  if (correctCount >= 4) return 1;
  return 0;
}

export function isWorldUnlocked(worldResults, worldIndex) {
  if (worldIndex === 0) return true;
  const prev = worldResults[worldIndex - 1];
  return prev != null && prev > 0;
}

export function areAllWorldsCompleted(worldResults) {
  return Array.isArray(worldResults) && worldResults.length === 10 && worldResults.every((r) => r != null && r > 0);
}

export function countCompletedActivities(completedActivities = {}) {
  return Object.values(completedActivities).filter(Boolean).length;
}

export const DEFAULT_PROGRESS = () => ({
  phase: 'intro',
  xp: 0,
  bestStreak: 0,
  activeWorld: 0,
  wonder: {
    started: false,
    guesses: {},
  },
  story: {
    started: false,
    viewedSlides: [],
    reachedEnd: false,
  },
  simulate: {
    started: false,
    completedActivities: {},
  },
  practice: {
    started: false,
    worldResults: Array(10).fill(null),
  },
  reflect: {
    started: false,
    recapAnswers: {},
    reflectionText: '',
    confidence: null,
    submitted: false,
  },
});

export function normalizeProgress(raw) {
  const base = DEFAULT_PROGRESS();
  if (!raw || typeof raw !== 'object') return base;

  const validPhases = new Set([
    'intro',
    'wonder',
    'story',
    'simulate',
    'practice-worlds',
    'practice-quiz',
    'reflect',
  ]);

  const rawPhase = validPhases.has(raw.phase) ? raw.phase : 'intro';
  const normalizedPhase = rawPhase === 'practice-quiz' ? 'practice-worlds' : rawPhase;

  const rawWorlds = Array.isArray(raw.practice?.worldResults)
    ? raw.practice.worldResults.slice(0, 10)
    : [];
  while (rawWorlds.length < 10) rawWorlds.push(null);

  const viewedSlides = Array.isArray(raw.story?.viewedSlides)
    ? [...new Set(raw.story.viewedSlides.filter((n) => Number.isInteger(n) && n >= 0 && n < STORY_SLIDES.length))]
    : [];

  return {
    phase: normalizedPhase,
    xp: typeof raw.xp === 'number' && raw.xp >= 0 ? raw.xp : 0,
    bestStreak: typeof raw.bestStreak === 'number' && raw.bestStreak >= 0 ? raw.bestStreak : 0,
    activeWorld:
      typeof raw.activeWorld === 'number' && raw.activeWorld >= 0 && raw.activeWorld < 10
        ? raw.activeWorld
        : 0,
    wonder: {
      started: Boolean(raw.wonder?.started),
      guesses: raw.wonder?.guesses && typeof raw.wonder.guesses === 'object' ? { ...raw.wonder.guesses } : {},
    },
    story: {
      started: Boolean(raw.story?.started) || viewedSlides.length > 0,
      viewedSlides,
      reachedEnd: Boolean(raw.story?.reachedEnd),
    },
    simulate: {
      started: Boolean(raw.simulate?.started),
      completedActivities:
        raw.simulate?.completedActivities && typeof raw.simulate.completedActivities === 'object'
          ? { ...raw.simulate.completedActivities }
          : {},
    },
    practice: {
      started: Boolean(raw.practice?.started) || rawWorlds.some((r) => r != null),
      worldResults: rawWorlds,
    },
    reflect: {
      started: Boolean(raw.reflect?.started),
      recapAnswers:
        raw.reflect?.recapAnswers && typeof raw.reflect.recapAnswers === 'object'
          ? { ...raw.reflect.recapAnswers }
          : {},
      reflectionText: typeof raw.reflect?.reflectionText === 'string' ? raw.reflect.reflectionText : '',
      confidence: typeof raw.reflect?.confidence === 'string' ? raw.reflect.confidence : null,
      submitted: Boolean(raw.reflect?.submitted),
    },
  };
}

export function loadProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_PROGRESS();
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return DEFAULT_PROGRESS();
  }
}

export function saveProgress(progress) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function clearProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Computes genuine 3-state section statuses: 'not_started' | 'in_progress' | 'completed'.
 * Never marks a section completed solely from navigation or initial mount.
 */
export function getSectionStatuses(progress) {
  const p = progress || DEFAULT_PROGRESS();

  // 1. Wonder: completed only when ALL 5 Wonder questions are answered correctly
  const wonderSolvedCount = WONDER_QUESTIONS.filter(
    (q) => p.wonder.guesses[q.id] === q.correctIdx
  ).length;
  const wonderAttemptedCount = WONDER_QUESTIONS.filter(
    (q) => p.wonder.guesses[q.id] != null
  ).length;
  const wonderStatus =
    wonderSolvedCount === WONDER_QUESTIONS.length
      ? 'completed'
      : p.wonder.started || wonderAttemptedCount > 0
        ? 'in_progress'
        : 'not_started';

  // 2. Story: completed only when ALL 8 slides have been viewed AND the student completed Story
  const viewedCount = p.story.viewedSlides.length;
  const storyStatus =
    viewedCount === STORY_SLIDES.length && p.story.reachedEnd
      ? 'completed'
      : p.story.started || viewedCount > 0
        ? 'in_progress'
        : 'not_started';

  // 3. Simulate: completed only when all 3 stations × 3 activities (9 total) are completed
  const simDoneCount = countCompletedActivities(p.simulate.completedActivities);
  const simulateStatus =
    simDoneCount === 9
      ? 'completed'
      : p.simulate.started || simDoneCount > 0
        ? 'in_progress'
        : 'not_started';

  // 4. Practice: completed only when all 10 worlds have been successfully finished (>= 1 star each)
  const worldsCompletedCount = p.practice.worldResults.filter((r) => r != null && r > 0).length;
  const practiceStatus =
    areAllWorldsCompleted(p.practice.worldResults)
      ? 'completed'
      : p.practice.started || worldsCompletedCount > 0 || p.practice.worldResults.some((r) => r != null)
        ? 'in_progress'
        : 'not_started';

  // 5. Reflect: completed only when all 5 recap questions are solved, reflection (>= 15 chars) + confidence are filled, AND submitted
  const recapSolvedCount = REFLECT_RECAP_QUESTIONS.filter(
    (q) => p.reflect.recapAnswers[q.id] === q.correctIndex
  ).length;
  const recapAttemptedCount = REFLECT_RECAP_QUESTIONS.filter(
    (q) => p.reflect.recapAnswers[q.id] != null
  ).length;
  const hasReflectionContent = p.reflect.reflectionText.trim().length >= 15 && Boolean(p.reflect.confidence);
  const reflectComplete =
    Boolean(p.reflect.submitted) &&
    recapSolvedCount === REFLECT_RECAP_QUESTIONS.length &&
    hasReflectionContent;
  const reflectStatus = reflectComplete
    ? 'completed'
    : p.reflect.started ||
        recapAttemptedCount > 0 ||
        p.reflect.reflectionText.trim().length > 0 ||
        Boolean(p.reflect.confidence)
      ? 'in_progress'
      : 'not_started';

  return {
    wonder: wonderStatus,
    story: storyStatus,
    simulate: simulateStatus,
    practice: practiceStatus,
    reflect: reflectStatus,
  };
}

export function hasAnyProgress(progress) {
  const statuses = getSectionStatuses(progress);
  return Object.values(statuses).some((s) => s !== 'not_started') || (progress?.xp || 0) > 0;
}
