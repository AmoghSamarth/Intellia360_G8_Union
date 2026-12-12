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
    <div className="fixed inset-0 bg-[#30264A]/55 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto fade-in-up">
      <div
        className={`w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col items-center text-center border-2 transition-all duration-200 my-auto bg-white ${
          isCorrect
            ? 'border-[#4CAF82] shadow-[0_20px_50px_rgba(76,175,130,0.28)]'
            : 'border-[#E87575] shadow-[0_20px_50px_rgba(232,117,117,0.28)]'
        }`}
      >
        <div
          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-4xl sm:text-5xl mb-3 border-2 ${
            isCorrect
              ? 'bg-[#ECFDF5] border-[#4CAF82]/50'
              : 'bg-[#FEF2F2] border-[#E87575]/50'
          }`}
        >
          {isCorrect ? '🎉' : '🤔'}
        </div>

        <h3
          className={`font-display text-2xl sm:text-[28px] mb-2 leading-tight ${
            isCorrect ? 'text-[#21734E]' : 'text-[#B53B3B]'
          }`}
        >
          {popupState.title}
        </h3>

        {isCorrect && popupState.feedbackMsg && popupState.feedbackMsg !== popupState.text && (
          <p className="font-800 text-[15px] sm:text-base text-[#21734E] leading-snug max-w-sm mb-1.5">
            {popupState.feedbackMsg}
          </p>
        )}

        <p className="font-bold text-[15px] sm:text-[17px] text-[#30264A] leading-relaxed max-w-sm mb-4">
          {popupState.text}
        </p>

        {!isCorrect && activeHintText && (
          <div className="w-full mb-4 px-4 py-3 rounded-2xl bg-[#FFFBEB] border border-[#F4C95D] text-[#30264A] text-[14px] sm:text-[15px] font-bold text-left leading-relaxed">
            <span className="font-900 text-[#9A6B0A]">
              💡 Hint {hintLevel}/{hints.length}:
            </span>{' '}
            {activeHintText}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1 w-full">
          {!muted && audioState.playing && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EDE5FF] text-[13px] font-800 text-[#5F3BB0] animate-pulse">
              <Volume2 className="w-4 h-4" />
              <span>Playing...</span>
            </span>
          )}

          {onReplay && (
            <button
              type="button"
              disabled={muted}
              onClick={onReplay}
              className="btn-secondary px-4 py-2 text-[14px] sm:text-[15px]"
            >
              <Volume2 className="w-4 h-4 text-[#7953C7]" />
              <span>Replay</span>
            </button>
          )}

          {!isCorrect && hints.length > 0 && onUnlockOrReplayHint && (
            <button
              type="button"
              onClick={onUnlockOrReplayHint}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#E7B33D] text-[14px] sm:text-[15px] font-display text-[#30264A] cursor-pointer transition"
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
              className="btn-gold px-6 py-2 text-[15px] sm:text-base"
            >
              Continue →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
