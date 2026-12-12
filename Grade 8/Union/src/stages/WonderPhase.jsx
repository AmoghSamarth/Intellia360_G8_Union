import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { CORE_FEEDBACK_MESSAGES } from '../data/feedbackData.js';
import { WONDER_QUESTIONS } from '../data/storyData.js';
import { narrateFeedback, narrateHint, narrateQuestion, stopNarration } from '../audio.js';

export function WonderPhase({ muted, onNext }) {
  const [qIdx, setQIdx] = useState(0);
  const [guesses, setGuesses] = useState({});
  const current = WONDER_QUESTIONS[qIdx];
  const chosenOption = guesses[current.id];

  const isCorrectChoice = chosenOption != null && chosenOption === current.correctIdx;

  useEffect(() => {
    narrateQuestion(current.id, current.question, !muted);
    return () => stopNarration();
  }, [current.id, current.question, muted]);

  const handleSelectPrediction = (optIdx) => {
    if (chosenOption === optIdx) return;
    setGuesses((prev) => ({ ...prev, [current.id]: optIdx }));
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

  return (
    <PhaseShell>
      <div className="w-full max-w-3xl max-h-[92vh] glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto overflow-y-auto cosmic-scroll">
        {/* Glowing Phase Band */}
        <div className="phase-band phase-band--wonder shrink-0" />

        <div className="flex items-center gap-2 mb-1.5 shrink-0">
          <span className="text-2xl sm:text-3xl">🔮</span>
          <span className="text-purple-300 font-display font-800 text-xs sm:text-sm tracking-wider uppercase">
            Phase 1: Wonder & Curiosity
          </span>
        </div>

        <h2 className="text-main-heading text-purple-200 mb-3 max-w-2xl shrink-0">
          Why Don&apos;t Lists Always Add Up?
        </h2>

        {/* 5 Curiosity Question Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3 shrink-0">
          {WONDER_QUESTIONS.map((item, idx) => {
            const answered = guesses[item.id] === item.correctIdx;
            const active = idx === qIdx;
            return (
              <button
                key={item.id}
                onClick={() => setQIdx(idx)}
                className={`px-3 py-1 rounded-full font-display font-900 text-xs sm:text-sm transition cursor-pointer border ${
                  active
                    ? 'bg-purple-500 text-white border-white shadow-[0_0_14px_rgba(192,132,252,0.75)] scale-105'
                    : answered
                      ? 'bg-emerald-950/70 text-emerald-300 border-emerald-400/50 hover:border-emerald-300'
                      : 'bg-[#14082c]/80 text-slate-300 border-purple-400/30 hover:border-purple-300'
                }`}
              >
                {answered ? '✓ ' : ''}Hook {idx + 1}: {item.badge}
              </button>
            );
          })}
        </div>

        {/* Feature Curiosity Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-4 sm:p-5 mb-3 flex flex-col items-center shadow-xl">
          <div className="text-number text-amber-300 text-2xl sm:text-4xl mb-2">
            {current.statHighlight}
          </div>
          <p className="text-body text-slate-100 max-w-2xl mb-2.5">
            {current.question}
          </p>
          <div className="mb-2.5">
            <QuestionReplayButton
              muted={muted}
              onReplay={() => narrateQuestion(current.id, current.question, true)}
            />
          </div>

          {/* Interactive Intuition Prediction Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full mt-1">
            {current.quickOptions.map((opt, idx) => {
              const isPicked = chosenOption === idx;
              const isRight = idx === current.correctIdx;
              let chipClass =
                'bg-[#14082c]/90 border border-purple-400/30 text-slate-200 hover:border-amber-300';
              if (chosenOption != null) {
                if (isCorrectChoice && isRight) {
                  chipClass = 'bg-emerald-700/80 border-2 border-emerald-300 text-white';
                } else if (isPicked && !isRight) {
                  chipClass = 'bg-rose-800/80 border-2 border-rose-300 text-white';
                } else if (isCorrectChoice) {
                  chipClass = 'bg-[#14082c]/50 border border-white/10 text-slate-400 opacity-60';
                }
              }
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectPrediction(idx)}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${chipClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {chosenOption != null && (
            <div
              className={`mt-3 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold fade-in-up flex items-center justify-between gap-2 w-full ${
                isCorrectChoice
                  ? 'bg-emerald-500/15 border border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-500/15 border border-rose-400/50 text-rose-200'
              }`}
            >
              <span className="text-left">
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

        {/* Mascot Thinking Bubble */}
        <div className="flex items-center gap-3 bg-[#14082c]/80 border border-purple-500/30 rounded-full px-4 sm:px-5 py-2 mb-4 max-w-2xl shrink-0">
          <div className="w-8 h-8 rounded-full bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-sm shrink-0">
            🤖
          </div>
          <p className="text-slate-200 text-xs sm:text-sm font-bold text-left flex-1">
            {current.hint}
          </p>
          <QuestionReplayButton
            muted={muted}
            label="Hint"
            onReplay={() => narrateHint(current.hint, true)}
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {qIdx < WONDER_QUESTIONS.length - 1 && (
            <button
              onClick={() => setQIdx((i) => i + 1)}
              className="btn-secondary text-sm sm:text-base py-2.5 px-6"
            >
              Next Hook ({qIdx + 2}/5)
            </button>
          )}
          <button onClick={onNext} className="btn-gold flex items-center gap-2">
            <span>Explore the Story</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </PhaseShell>
  );
}
