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
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto fade-in-up">
      <div
        className={`w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col items-center text-center border-2 border-white/25 transition-all duration-300 my-auto ${
          isCorrect
            ? 'bg-gradient-to-b from-emerald-500 via-green-600 to-emerald-700 text-white shadow-[0_0_50px_rgba(52,211,153,0.6)]'
            : 'bg-gradient-to-b from-rose-500 via-red-600 to-rose-700 text-white shadow-[0_0_50px_rgba(244,63,94,0.6)]'
        }`}
      >
        <span className="text-6xl sm:text-7xl mb-2.5 drop-shadow-lg animate-bounce">
          {isCorrect ? '🎉' : '🥺'}
        </span>
        <h3 className="font-display text-2xl sm:text-[28px] text-white mb-2 leading-tight">
          {popupState.title}
        </h3>
        {isCorrect && popupState.feedbackMsg && popupState.feedbackMsg !== popupState.text && (
          <p className="font-extrabold text-[15px] sm:text-base text-emerald-100 leading-snug max-w-sm mb-1.5">
            {popupState.feedbackMsg}
          </p>
        )}
        <p className="font-extrabold text-[15px] sm:text-[17px] text-slate-100 leading-relaxed max-w-sm mb-4">
          {popupState.text}
        </p>

        {!isCorrect && activeHintText && (
          <div className="w-full mb-4 px-4 py-2.5 rounded-xl bg-black/35 border border-amber-200/40 text-amber-100 text-[14px] sm:text-[15px] font-bold text-left">
            💡 Hint {hintLevel}/{hints.length}: {activeHintText}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2 mt-1 w-full">
          {!muted && audioState.playing && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 text-xs font-bold text-amber-200 animate-pulse">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Playing...</span>
            </span>
          )}

          {onReplay && (
            <button
              type="button"
              disabled={muted}
              onClick={onReplay}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-black/30 hover:bg-black/45 border border-white/25 text-sm font-display text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <Volume2 className="w-4 h-4 text-amber-300" />
              <span>Replay</span>
            </button>
          )}

          {!isCorrect && hints.length > 0 && onUnlockOrReplayHint && (
            <button
              type="button"
              onClick={onUnlockOrReplayHint}
              className="min-h-[42px] inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-amber-400/25 hover:bg-amber-400/40 border border-amber-200/50 text-sm font-display text-amber-100 cursor-pointer transition"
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
              className="min-h-[42px] px-5 py-1.5 rounded-full bg-white text-slate-950 hover:bg-amber-200 text-sm sm:text-base font-display shadow-md cursor-pointer transition"
            >
              Continue →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
