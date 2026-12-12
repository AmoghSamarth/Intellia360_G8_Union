import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { CORE_FEEDBACK_MESSAGES } from '../data/feedbackData.js';
import { WONDER_QUESTIONS } from '../data/storyData.js';
import { narrateFeedback, narrateHint, narrateQuestion, stopNarration } from '../audio.js';

export function WonderPhase({ muted, guesses: propGuesses, onSelectGuess, onNext }) {
  const [qIdx, setQIdx] = useState(0);
  const [localGuesses, setLocalGuesses] = useState({});
  const [showHint, setShowHint] = useState(false);

  const guesses = propGuesses || localGuesses;
  const current = WONDER_QUESTIONS[qIdx];
  const chosenOption = guesses[current.id];
  const isCorrectChoice = chosenOption != null && chosenOption === current.correctIdx;

  useEffect(() => {
    setShowHint(false);
    narrateQuestion(current.id, current.question, !muted);
    return () => stopNarration();
  }, [current.id, current.question, muted]);

  const handleSelectPrediction = (optIdx) => {
    if (chosenOption === optIdx) return;
    if (onSelectGuess) {
      onSelectGuess(current.id, optIdx);
    } else {
      setLocalGuesses((prev) => ({ ...prev, [current.id]: optIdx }));
    }
    const isRight = optIdx === current.correctIdx;
    narrateFeedback({
      feedbackText: isRight
        ? CORE_FEEDBACK_MESSAGES.wonder_correct
        : CORE_FEEDBACK_MESSAGES.wonder_wrong,
      explanationText: isRight ? current.reflectionNote : null,
      category: isRight ? 'correct' : 'wrong',
      autoplay: !muted,
    });
  };

  const handleToggleHint = () => {
    const next = !showHint;
    setShowHint(next);
    if (next && !muted) {
      narrateHint(current.hint, true);
    }
  };

  return (
    <PhaseShell>
      <div className="w-full max-w-3xl glass-card items-center text-center fade-in-up z-20 my-auto gap-4 sm:gap-5">
        <div className="w-full flex flex-col items-center">
          <div className="phase-band phase-band--wonder" />
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-purple-400/40 text-purple-200 font-display text-sm mb-2">
            <span>🔮</span>
            <span>Phase 1: Wonder &amp; Curiosity</span>
          </div>
          <h2 className="text-main-heading text-purple-100">Why Don&apos;t Lists Always Add Up?</h2>
        </div>

        {/* Compact Sequence Stepper (One Idea at a Time) */}
        <div className="w-full flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl surface-panel">
          <span className="text-supporting font-800 text-slate-200">
            Mystery {qIdx + 1} of {WONDER_QUESTIONS.length} ·{' '}
            <span className="text-purple-300">{current.badge}</span>
          </span>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Wonder mysteries">
            {WONDER_QUESTIONS.map((item, idx) => {
              const solved = guesses[item.id] === item.correctIdx;
              const active = idx === qIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setQIdx(idx)}
                  aria-label={`Mystery ${idx + 1}: ${item.badge}`}
                  className={`w-9 h-9 rounded-full font-display text-sm transition cursor-pointer border flex items-center justify-center ${
                    active
                      ? 'bg-purple-500 text-white border-white shadow-[0_0_12px_rgba(192,132,252,0.7)] scale-105'
                      : solved
                        ? 'bg-emerald-900/80 text-emerald-200 border-emerald-400/60'
                        : 'bg-[#1a0a39] text-slate-300 border-purple-400/35 hover:border-purple-300'
                  }`}
                >
                  {solved && !active ? '✓' : idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Focused Question Card */}
        <div className="w-full bg-[#23164e]/95 border border-purple-400/35 rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-4 shadow-xl">
          {/* Highlighted Mathematical Clue */}
          <div className="inline-flex items-center justify-center px-5 py-2 rounded-2xl bg-[#1a0a39] border border-amber-400/40">
            <span className="text-number text-amber-300">{current.statHighlight}</span>
          </div>

          <p className="text-body text-[17px] sm:text-[18px] text-slate-100 max-w-2xl leading-relaxed">
            {current.question}
          </p>

          {/* Compact Utility Row: Audio Replay + Progressive Hint Toggle */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <QuestionReplayButton
              muted={muted}
              label="Listen"
              onReplay={() => narrateQuestion(current.id, current.question, true)}
            />
            <button
              type="button"
              onClick={handleToggleHint}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13.5px] sm:text-sm font-display border transition cursor-pointer ${
                showHint
                  ? 'bg-amber-950/90 border-amber-400/70 text-amber-200'
                  : 'bg-[#1a0a39] hover:bg-[#2a1760] border-purple-400/40 text-purple-200 hover:text-white'
              }`}
            >
              <span>💡</span>
              <span>{showHint ? 'Hide Clue' : 'Need a Clue?'}</span>
            </button>
          </div>

          {/* Progressively Disclosed Hint */}
          {showHint && (
            <div className="w-full px-4 py-3 rounded-xl bg-amber-950/75 border border-amber-400/50 text-amber-100 text-[14.5px] sm:text-[15px] font-bold flex items-center justify-between gap-3 text-left fade-in-up">
              <span>🤖 {current.hint}</span>
              <QuestionReplayButton
                muted={muted}
                label=""
                onReplay={() => narrateHint(current.hint, true)}
              />
            </div>
          )}

          {/* Answer Prediction Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full pt-1">
            {current.quickOptions.map((opt, idx) => {
              const isPicked = chosenOption === idx;
              const isRight = idx === current.correctIdx;
              let chipClass =
                'bg-[#1a0a39]/90 border border-purple-400/35 text-slate-100 hover:border-amber-300 hover:bg-[#261254]';
              if (chosenOption != null) {
                if (isCorrectChoice && isRight) {
                  chipClass =
                    'bg-emerald-700/85 border-2 border-emerald-300 text-white shadow-md';
                } else if (isPicked && !isRight) {
                  chipClass = 'bg-rose-800/85 border-2 border-rose-300 text-white';
                } else if (isCorrectChoice) {
                  chipClass = 'bg-[#1a0a39]/50 border border-white/10 text-slate-400 opacity-60';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPrediction(idx)}
                  className={`min-h-[54px] px-4 py-3 rounded-xl text-[14.5px] sm:text-[15.5px] font-extrabold leading-snug transition cursor-pointer flex items-center justify-center text-center ${chipClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Spoken-Matched Feedback Banner */}
          {chosenOption != null && (
            <div
              className={`w-full px-4 py-3 rounded-xl text-[14.5px] sm:text-[15.5px] font-extrabold fade-in-up flex items-center justify-between gap-3 ${
                isCorrectChoice
                  ? 'bg-emerald-950/85 border border-emerald-400/60 text-emerald-200'
                  : 'bg-rose-950/85 border border-rose-400/60 text-rose-200'
              }`}
            >
              <span className="text-left leading-snug flex-1">
                {isCorrectChoice
                  ? `✅ ${CORE_FEEDBACK_MESSAGES.wonder_correct} 💡 ${current.reflectionNote}`
                  : `⚠ ${CORE_FEEDBACK_MESSAGES.wonder_wrong}`}
              </span>
              <QuestionReplayButton
                muted={muted}
                label=""
                onReplay={() =>
                  narrateFeedback({
                    feedbackText: isCorrectChoice
                      ? CORE_FEEDBACK_MESSAGES.wonder_correct
                      : CORE_FEEDBACK_MESSAGES.wonder_wrong,
                    explanationText: isCorrectChoice ? current.reflectionNote : null,
                    category: isCorrectChoice ? 'correct' : 'wrong',
                    autoplay: true,
                  })
                }
              />
            </div>
          )}
        </div>

        {/* Clean Action Footer */}
        <div className="w-full flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            {qIdx > 0 && (
              <button
                type="button"
                onClick={() => setQIdx((i) => i - 1)}
                className="btn-secondary text-[15px] px-5"
              >
                ← Back
              </button>
            )}
            {qIdx < WONDER_QUESTIONS.length - 1 && (
              <button
                type="button"
                onClick={() => setQIdx((i) => i + 1)}
                className="btn-secondary text-[15px] px-5"
              >
                Next Mystery ({qIdx + 2}/{WONDER_QUESTIONS.length}) →
              </button>
            )}
          </div>

          <button type="button" onClick={onNext} className="btn-gold ml-auto">
            <span>Explore the Story</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </PhaseShell>
  );
}
