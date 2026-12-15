export {
  VOICE_ID,
  ELEVENLABS_MODEL,
  STYLE_SETTINGS,
  audioMuted,
  subscribeAudioState,
  setMuted,
  getAudioUrl,
  preloadNarration,
  speakSegment,
  narrate,
  buildQuestionSegment,
  narrateQuestion,
  buildFeedbackSegment,
  buildHintSegment,
  narrateFeedback,
  narrateHint,
  narrateEncouragement,
  narrateAchievement,
  narrateCompletion,
  pauseNarration,
  resumeNarration,
  replayNarration,
  stopNarration,
  audioManager,
} from './utils/audioManager.js';

export const say = (text) => ({ text, style: 'statement' });
export const ask = (text) => ({ text, style: 'question' });
export const cheer = (text) => ({ text, style: 'celebration' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct = (text) => ({ text, style: 'encouragement' });
