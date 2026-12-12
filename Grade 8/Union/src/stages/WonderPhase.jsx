import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { CORE_FEEDBACK_MESSAGES } from '../data/feedbackData.js';
import { WONDER_QUESTIONS } from '../data/storyData.js';
import { narrateFeedback, narrateHint, narrateQuestion, stopNarration } from '../audio.js';

export function WonderPhase({ muted, onNext }) {
  const [qIdx, setQIdx] = useState(0);
  const [guesses, setGuesses] = useState({});
  const [showHint, setShowHint] = useState(false);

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
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EDE5FF] text-[#5F3BB0] font-body font-800 text-sm mb-2">
            <span>🔮</span>
            <span>Wonder &amp; Curiosity</span>
          </div>
          <h2 className="text-main-heading">Why Don&apos;t Lists Always Add Up?</h2>
        </div>

        {/* Compact Sequence Stepper (One Idea at a Time) */}
        <div className="w-full flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl surface-panel">
          <span className="text-supporting font-800 text-[#30264A]">
            Mystery {qIdx + 1} of {WONDER_QUESTIONS.length} ·{' '}
            <span className="text-[#7953C7]">{current.badge}</span>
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
                      ? 'bg-[#7953C7] text-white border-[#5F3BB0] shadow-sm scale-105'
                      : solved
                        ? 'bg-[#ECFDF5] text-[#21734E] border-[#4CAF82]'
                        : 'bg-white text-[#665B7D] border-[#DDD1FF] hover:border-[#7953C7]'
                  }`}
                >
                  {solved && !active ? '✓' : idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Focused Question Card */}
        <div className="w-full bg-white border border-[#DDD1FF] rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-4 shadow-soft">
          {/* Highlighted Mathematical Clue */}
          <div className="inline-flex items-center justify-center px-5 py-2 rounded-2xl surface-lavender">
            <span className="text-number text-[#5F3BB0]">{current.statHighlight}</span>
          </div>

          <p className="text-body text-[17px] sm:text-[18px] text-[#30264A] max-w-2xl leading-relaxed">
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
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13.5px] sm:text-[14px] font-800 border transition cursor-pointer ${
                showHint
                  ? 'bg-[#FFFBEB] border-[#F4C95D] text-[#30264A]'
                  : 'bg-[#F7F4FF] hover:bg-[#EDE5FF] border-[#DDD1FF] text-[#665B7D] hover:text-[#30264A]'
              }`}
            >
              <span>💡</span>
              <span>{showHint ? 'Hide Clue' : 'Need a Clue?'}</span>
            </button>
          </div>

          {/* Progressively Disclosed Hint */}
          {showHint && (
            <div className="w-full px-4 py-3 rounded-xl bg-[#FFFBEB] border border-[#F4C95D] text-[#30264A] text-[14.5px] sm:text-[15px] font-bold flex items-center justify-between gap-3 text-left fade-in-up">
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
                'bg-[#F7F4FF] border border-[#DDD1FF] text-[#30264A] hover:border-[#7953C7] hover:bg-[#EDE5FF]';
              if (chosenOption != null) {
                if (isCorrectChoice && isRight) {
                  chipClass =
                    'bg-[#ECFDF5] border-2 border-[#4CAF82] text-[#21734E] shadow-sm';
                } else if (isPicked && !isRight) {
                  chipClass = 'bg-[#FEF2F2] border-2 border-[#E87575] text-[#B53B3B]';
                } else if (isCorrectChoice) {
                  chipClass = 'bg-[#F7F4FF] border border-[#DDD1FF] text-[#665B7D] opacity-65';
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
                  ? 'bg-[#ECFDF5] border border-[#4CAF82] text-[#21734E]'
                  : 'bg-[#FEF2F2] border border-[#E87575] text-[#B53B3B]'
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
