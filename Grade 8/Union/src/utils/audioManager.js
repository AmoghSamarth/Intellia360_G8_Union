import { AUDIO_MAP } from '../data/audioMap.js';
import { resolveFeedbackAudio } from './feedbackAudioMap.js';
import { resolveHintAudio } from './hintAudioMap.js';
import { resolveQuestionAudio } from './questionAudioMap.js';
import { formatMathForSpeech } from './ttsTextFormatter.js';

/* =========================================================================
   CENTRALIZED ELEVENLABS AUDIO MANAGER ("Alice" Educator Pipeline)
   Voice: Alice (Xb7hH8MSUJpSbSDYk0k2) | Model: eleven_multilingual_v2
   - Static MP3 resolution across questions, feedback, and hints
   - Sequential non-overlapping queue with eager i+1 preloading
   - Secure server-side /api/tts fallback for dynamic Practice strings
   - Zero Web Speech API fallback, zero frontend API key exposure
   ========================================================================= */

export const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
export const ELEVENLABS_MODEL = 'eleven_multilingual_v2';

export const STYLE_SETTINGS = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  correct: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  incorrect: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  wrong: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  partial: { stability: 0.18, similarity_boost: 0.52, style: 0.58, use_speaker_boost: true },
  hint: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  explanation: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  achievement: { stability: 0.14, similarity_boost: 0.48, style: 0.70, use_speaker_boost: true },
  completion: { stability: 0.14, similarity_boost: 0.48, style: 0.70, use_speaker_boost: true },
  question: { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis: { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

export let audioMuted = false;
let currentAudioElement = null;
let currentQueue = 0;
let lastSegments = [];
let isPlayingState = false;
let isPausedState = false;
const dynamicAudioCache = new Map();
const missingFilesCache = new Set();
const listeners = new Set();
let ttsEndpointAvailable = true;

function notifyListeners() {
  for (const cb of listeners) {
    try {
      cb({ playing: isPlayingState, paused: isPausedState, muted: audioMuted });
    } catch {
      // ignore listener errors
    }
  }
}

export function subscribeAudioState(cb) {
  listeners.add(cb);
  cb({ playing: isPlayingState, paused: isPausedState, muted: audioMuted });
  return () => listeners.delete(cb);
}

export function setMuted(m) {
  audioMuted = m;
  if (m) stopNarration();
  notifyListeners();
}

export async function getAudioUrl(text, style = 'statement') {
  if (!text) return null;

  // 1. Check generated hintAudioMap
  if (style === 'hint') {
    const hMapped = resolveHintAudio(text);
    if (hMapped?.file && !missingFilesCache.has(hMapped.file)) {
      return hMapped.file;
    }
  }

  // 2. Check generated feedbackAudioMap
  const fMapped = resolveFeedbackAudio(text);
  if (fMapped?.file && !missingFilesCache.has(fMapped.file)) {
    return fMapped.file;
  }

  // 3. Check generated hintAudioMap even if style wasn't explicitly hint
  const hMappedAny = resolveHintAudio(text);
  if (hMappedAny?.file && !missingFilesCache.has(hMappedAny.file)) {
    return hMappedAny.file;
  }

  // 4. Check generated questionAudioMap
  const qMapped = resolveQuestionAudio(text);
  if (qMapped?.file && !missingFilesCache.has(qMapped.file)) {
    return qMapped.file;
  }

  // 5. Check general AUDIO_MAP
  const mapped = AUDIO_MAP[text];
  if (mapped?.file && !missingFilesCache.has(mapped.file)) {
    return mapped.file;
  }

  // 6. Check dynamic memory cache
  const spokenText = formatMathForSpeech(text);
  const cacheKey = `${style}::${spokenText}`;
  if (dynamicAudioCache.has(cacheKey)) {
    return dynamicAudioCache.get(cacheKey);
  }

  if (!ttsEndpointAvailable) {
    return null;
  }

  // 7. Secure server-side endpoint (/api/tts)
  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: spokenText, style }),
    });
    if (response.status === 404 || response.status === 503) {
      ttsEndpointAvailable = false;
      return null;
    }
    if (!response.ok) return null;
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    dynamicAudioCache.set(cacheKey, objectUrl);
    return objectUrl;
  } catch {
    return null;
  }
}

export function preloadNarration(segments) {
  const list = Array.isArray(segments) ? segments : [segments];
  for (const seg of list) {
    if (seg?.file && !missingFilesCache.has(seg.file)) {
      const pre = new Audio();
      pre.preload = 'auto';
      pre.src = seg.file;
    } else if (seg?.text) {
      getAudioUrl(seg.ttsText || seg.text, seg.style);
    }
  }
}

export function speakSegment(seg) {
  return new Promise(async (resolve) => {
    if (audioMuted || !seg || (!seg.text && !seg.file)) return resolve(false);

    let url = seg.file && !missingFilesCache.has(seg.file) ? seg.file : null;
    if (!url) {
      url = await getAudioUrl(seg.ttsText || seg.text, seg.style || 'statement');
    }
    if (!url || audioMuted) return resolve(false);

    try {
      if (currentAudioElement) {
        currentAudioElement.pause();
        currentAudioElement = null;
      }
      const audio = new Audio(url);
      currentAudioElement = audio;
      isPlayingState = true;
      isPausedState = false;
      notifyListeners();

      audio.onended = () => {
        if (currentAudioElement === audio) currentAudioElement = null;
        isPlayingState = false;
        isPausedState = false;
        notifyListeners();
        resolve(true);
      };
      audio.onerror = () => {
        if (seg.file) missingFilesCache.add(seg.file);
        if (currentAudioElement === audio) currentAudioElement = null;
        isPlayingState = false;
        isPausedState = false;
        notifyListeners();
        resolve(false);
      };
      await audio.play().catch(() => {
        // Respect browser autoplay restrictions gracefully without crashing
        if (currentAudioElement === audio) currentAudioElement = null;
        isPlayingState = false;
        isPausedState = false;
        notifyListeners();
        resolve(false);
      });
    } catch {
      isPlayingState = false;
      isPausedState = false;
      notifyListeners();
      resolve(false);
    }
  });
}

export async function narrate(segments, autoplay = true) {
  const segList = (Array.isArray(segments) ? segments : [segments]).filter(Boolean);
  lastSegments = segList;
  if (!autoplay || audioMuted || segList.length === 0) return false;

  stopNarration(false);
  const myQueue = ++currentQueue;

  for (let i = 0; i < segList.length; i++) {
    if (myQueue !== currentQueue || audioMuted) return false;
    if (i + 1 < segList.length) {
      preloadNarration(segList[i + 1]);
    }
    await speakSegment(segList[i]);
  }
  return myQueue === currentQueue && !audioMuted;
}

export function buildQuestionSegment(idOrText, exactTextFallback) {
  const mapped = resolveQuestionAudio(idOrText) || resolveQuestionAudio(exactTextFallback);
  if (mapped?.file) {
    return { text: mapped.text || exactTextFallback, file: mapped.file, style: 'question' };
  }
  const text = exactTextFallback || idOrText;
  return { text, style: 'question' };
}

export function narrateQuestion(idOrText, exactTextFallback, autoplay = true) {
  return narrate(buildQuestionSegment(idOrText, exactTextFallback), autoplay);
}

export function buildFeedbackSegment(idOrText, category = 'explanation') {
  const mapped = resolveFeedbackAudio(idOrText);
  if (mapped?.file) {
    return { text: mapped.text || idOrText, file: mapped.file, style: mapped.category || category };
  }
  return { text: String(idOrText || ''), style: category };
}

export function buildHintSegment(idOrText) {
  const mapped = resolveHintAudio(idOrText);
  if (mapped?.file) {
    return { text: mapped.text || idOrText, file: mapped.file, style: 'hint' };
  }
  return { text: String(idOrText || ''), style: 'hint' };
}

export function narrateFeedback({
  feedbackText,
  explanationText = null,
  bonusText = null,
  category = 'correct',
  bonusCategory = 'encouragement',
  autoplay = true,
}) {
  const normalizedCategory = category === 'wrong' ? 'incorrect' : category;
  const segments = [];
  if (feedbackText) {
    segments.push(buildFeedbackSegment(feedbackText, normalizedCategory));
  }
  if (explanationText && explanationText.trim() !== String(feedbackText || '').trim()) {
    segments.push(buildFeedbackSegment(explanationText, 'explanation'));
  }
  if (bonusText) {
    segments.push(buildFeedbackSegment(bonusText, bonusCategory));
  }
  return narrate(segments, autoplay);
}

export function narrateHint(hintTextOrId, autoplay = true) {
  if (!hintTextOrId) return Promise.resolve(false);
  return narrate(buildHintSegment(hintTextOrId), autoplay);
}

export function narrateEncouragement(textOrId, autoplay = true) {
  if (!textOrId) return Promise.resolve(false);
  return narrate(buildFeedbackSegment(textOrId, 'encouragement'), autoplay);
}

export function narrateAchievement(textOrId, autoplay = true) {
  if (!textOrId) return Promise.resolve(false);
  return narrate(buildFeedbackSegment(textOrId, 'achievement'), autoplay);
}

export function narrateCompletion(textOrId, autoplay = true) {
  if (!textOrId) return Promise.resolve(false);
  return narrate(buildFeedbackSegment(textOrId, 'completion'), autoplay);
}

export function pauseNarration() {
  if (currentAudioElement && !currentAudioElement.paused) {
    currentAudioElement.pause();
    isPausedState = true;
    notifyListeners();
  }
}

export function resumeNarration() {
  if (currentAudioElement && currentAudioElement.paused && !audioMuted) {
    currentAudioElement.play().catch(() => {});
    isPausedState = false;
    notifyListeners();
  }
}

export function replayNarration() {
  if (lastSegments.length > 0 && !audioMuted) {
    narrate(lastSegments, true);
  }
}

export function stopNarration(clearLast = false) {
  currentQueue++;
  if (currentAudioElement) {
    currentAudioElement.pause();
    currentAudioElement.currentTime = 0;
    currentAudioElement = null;
  }
  isPlayingState = false;
  isPausedState = false;
  if (clearLast) lastSegments = [];
  notifyListeners();
}

export const audioManager = {
  playQuestion: narrateQuestion,
  playFeedback: narrateFeedback,
  playHint: narrateHint,
  playEncouragement: narrateEncouragement,
  playAchievement: narrateAchievement,
  playCompletion: narrateCompletion,
  narrate,
  stop: stopNarration,
  pause: pauseNarration,
  resume: resumeNarration,
  replay: replayNarration,
  setMuted,
  subscribe: subscribeAudioState,
};
