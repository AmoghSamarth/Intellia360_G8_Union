import { AUDIO_MAP } from './data/audioMap.js';
import { resolveFeedbackAudio } from './utils/feedbackAudioMap.js';
import { resolveQuestionAudio } from './utils/questionAudioMap.js';
import { formatMathForSpeech } from './utils/ttsTextFormatter.js';

/* =========================================================================
   ELEVENLABS AUDIO ENGINE ("Alice" Educator Pipeline — No Web Speech Fallback)
   Voice: Alice (Xb7hH8MSUJpSbSDYk0k2) | Model: eleven_multilingual_v2
   ========================================================================= */

export const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
export const ELEVENLABS_MODEL = 'eleven_multilingual_v2';

export const STYLE_SETTINGS = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  correct: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  wrong: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  hint: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  explanation: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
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

  // 1. Check generated feedbackAudioMap by ID or exact text
  const fMapped = resolveFeedbackAudio(text);
  if (fMapped?.file && !missingFilesCache.has(fMapped.file)) {
    return fMapped.file;
  }

  // 2. Check generated questionAudioMap by ID or exact text
  const qMapped = resolveQuestionAudio(text);
  if (qMapped?.file && !missingFilesCache.has(qMapped.file)) {
    return qMapped.file;
  }

  // 3. Check general AUDIO_MAP by key or exact text
  const mapped = AUDIO_MAP[text];
  if (mapped?.file && !missingFilesCache.has(mapped.file)) {
    return mapped.file;
  }

  // 4. Check in-memory cache for dynamic text
  const spokenText = formatMathForSpeech(text);
  const cacheKey = `${style}::${spokenText}`;
  if (dynamicAudioCache.has(cacheKey)) {
    return dynamicAudioCache.get(cacheKey);
  }

  if (!ttsEndpointAvailable) {
    return null;
  }

  // 5. Secure server-side endpoint (/api/tts) — API key stays strictly server-side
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
  const seg = buildQuestionSegment(idOrText, exactTextFallback);
  return narrate(seg, autoplay);
}

export function buildFeedbackSegment(idOrText, category = 'explanation') {
  const mapped = resolveFeedbackAudio(idOrText);
  if (mapped?.file) {
    return { text: mapped.text || idOrText, file: mapped.file, style: mapped.category || category };
  }
  return { text: String(idOrText || ''), style: category };
}

/**
 * Plays feedback immediately (stopping any active question/audio),
 * and queues an optional explanation right after the feedback finishes.
 */
export function narrateFeedback({
  feedbackText,
  explanationText = null,
  category = 'correct',
  autoplay = true,
}) {
  const segments = [];
  if (feedbackText) {
    segments.push(buildFeedbackSegment(feedbackText, category));
  }
  if (explanationText && explanationText.trim() !== String(feedbackText || '').trim()) {
    segments.push(buildFeedbackSegment(explanationText, 'explanation'));
  }
  return narrate(segments, autoplay);
}

export function narrateHint(hintText, autoplay = true) {
  if (!hintText) return Promise.resolve(false);
  return narrate(buildFeedbackSegment(hintText, 'hint'), autoplay);
}

export function narrateEncouragement(textOrId, autoplay = true) {
  if (!textOrId) return Promise.resolve(false);
  return narrate(buildFeedbackSegment(textOrId, 'encouragement'), autoplay);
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

export const say = (text) => ({ text, style: 'statement' });
export const ask = (text) => ({ text, style: 'question' });
export const cheer = (text) => ({ text, style: 'celebration' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct = (text) => ({ text, style: 'encouragement' });
