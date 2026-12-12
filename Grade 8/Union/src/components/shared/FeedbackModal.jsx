import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { subscribeAudioState } from '../../audio.js';

export function FeedbackModal({
  popupState,
  muted,
  hintLevel = 0,
  onReplay,
  onUnlockOrReplayHint,
  onContinue,
}) {
  const [audioState, setAudioState] = useState({ playing: false, paused: false, muted });

  useEffect(() => subscribeAudioState(setAudioState), []);

  if (!popupState) return null;

  const isCorrect = popupState.type === 'correct';
  const hints = popupState.hints || (popupState.hint ? [popupState.hint] : []);
  const activeHintText = hintLevel > 0 ? hints[Math.min(hintLevel - 1, hints.length - 1)] : null;
  const hasMoreHints = hintLevel < hints.length;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 fade-in-up">
      <div
        className={`w-88 max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col items-center text-center border-4 border-white/20 scale-105 transition-all duration-300 ${
          isCorrect
            ? 'bg-gradient-to-b from-emerald-500 via-green-600 to-emerald-700 text-white shadow-[0_0_50px_rgba(52,211,153,0.7)]'
            : 'bg-gradient-to-b from-rose-500 via-red-600 to-rose-700 text-white shadow-[0_0_50px_rgba(244,63,94,0.7)]'
        }`}
      >
        <span className="text-6xl sm:text-7xl mb-2.5 drop-shadow-lg animate-bounce">
          {isCorrect ? '🎉' : '🥺'}
        </span>
        <h3 className="font-display font-900 text-2xl sm:text-3xl text-white mb-2 leading-tight">
          {popupState.title}
        </h3>
        {isCorrect && popupState.feedbackMsg && popupState.feedbackMsg !== popupState.text && (
          <p className="font-extrabold text-sm sm:text-base text-emerald-100 leading-snug max-w-sm mb-1.5">
            {popupState.feedbackMsg}
          </p>
        )}
        <p className="font-extrabold text-sm sm:text-base text-slate-100 leading-relaxed max-w-sm mb-3">
          {popupState.text}
        </p>

        {!isCorrect && activeHintText && (
          <div className="w-full mb-3 px-3 py-2 rounded-xl bg-black/30 border border-amber-200/40 text-amber-100 text-xs sm:text-sm font-bold text-left">
            💡 Hint {hintLevel}/{hints.length}: {activeHintText}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
          {!muted && audioState.playing && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/25 text-[11px] font-bold text-amber-200 animate-pulse">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Playing...</span>
            </span>
          )}

          {onReplay && (
            <button
              type="button"
              disabled={muted}
              onClick={onReplay}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/30 hover:bg-black/45 border border-white/25 text-xs font-display font-800 text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <Volume2 className="w-3.5 h-3.5 text-amber-300" />
              <span>Replay</span>
            </button>
          )}

          {!isCorrect && hints.length > 0 && onUnlockOrReplayHint && (
            <button
              type="button"
              onClick={onUnlockOrReplayHint}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-400/25 hover:bg-amber-400/40 border border-amber-200/50 text-xs font-display font-800 text-amber-100 cursor-pointer transition"
            >
              <span>
                {hintLevel === 0
                  ? '💡 Show Hint'
                  : hasMoreHints
                    ? `💡 Next Hint (${hintLevel + 1}/${hints.length})`
                    : '💡 Replay Hint'}
              </span>
            </button>
          )}

          {onContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="px-4 py-1.5 rounded-full bg-white text-slate-950 hover:bg-amber-200 text-xs sm:text-sm font-display font-900 shadow-md cursor-pointer transition"
            >
              Continue →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
