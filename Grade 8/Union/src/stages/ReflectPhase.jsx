import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { BgSymbols } from '../components/TopNav.jsx';
import { CORE_FEEDBACK_MESSAGES } from '../data/feedbackData.js';
import { REFLECT_HINTS } from '../utils/hintInventory.js';
import {
  CONFIDENCE_LEVELS,
  KEY_TAKEAWAYS,
  REFLECT_RECAP_QUESTIONS,
} from '../data/storyData.js';
import { PRACTICE_WORLDS } from '../data/practiceData.js';
import {
  narrateCompletion,
  narrateFeedback,
  narrateHint,
  narrateQuestion,
  stopNarration,
} from '../audio.js';

export function ReflectPhase({ xp, stars, bestStreak, worldResults, muted, onComplete }) {
  const [reflectionText, setReflectionText] = useState('');
  const [confidence, setConfidence] = useState(null);
  const [recapIdx, setRecapIdx] = useState(0);
  const [recapAnswers, setRecapAnswers] = useState({});
  const [reflectHintLevel, setReflectHintLevel] = useState(0);
  const minLength = 15;

  const activeRecap = REFLECT_RECAP_QUESTIONS[recapIdx];
  const recapSolvedCount = REFLECT_RECAP_QUESTIONS.filter(
    (q) => recapAnswers[q.id] === q.correctIndex
  ).length;
  const hasInteractedRecapRef = useRef(false);
  const reflectionPromptText =
    "In your own words, explain to SetBot what A ∪ B means and give one real-world example where overlapping items shouldn't be counted twice!";

  useEffect(() => {
    narrateQuestion('reflect_prompt', reflectionPromptText, !muted);
    return () => stopNarration();
  }, [muted]);

  useEffect(() => {
    if (!hasInteractedRecapRef.current) return;
    narrateQuestion(`reflect_${activeRecap.id}`, activeRecap.question, !muted);
  }, [activeRecap.id, activeRecap.question, muted]);

  const handleSubmit = () => {
    if (!muted) {
      narrateCompletion(CORE_FEEDBACK_MESSAGES.reflect_done, true);
    }
    try {
      confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 } });
    } catch {
      // ignore confetti canvas issues
    }
    onComplete(confidence);
  };

  const charCount = reflectionText.trim().length;
  const canComplete = charCount >= minLength && Boolean(confidence);

  return (
    <PhaseShell>
      <div className="w-full max-w-4xl max-h-[93vh] bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto cosmic-scroll">
        <div className="phase-band phase-band--reflect mb-2 shrink-0" />

        <h2 className="font-display font-900 text-2xl sm:text-3xl text-white mb-3 flex items-center gap-2.5 shrink-0">
          <span className="text-3xl sm:text-4xl">🏆</span>
          <span>Reflect &amp; Scoreboard</span>
        </h2>

        {/* Score Cards */}
        <div className="grid grid-cols-3 gap-3 w-full mb-3 shrink-0">
          <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center text-center shadow-lg">
            <span className="text-xl sm:text-2xl">✨</span>
            <span className="font-display font-900 text-2xl sm:text-3xl text-amber-400">{xp}</span>
            <span className="text-xs sm:text-sm font-900 text-slate-200">Total XP</span>
          </div>

          <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center text-center shadow-lg">
            <span className="text-xl sm:text-2xl">⭐</span>
            <span className="font-display font-900 text-2xl sm:text-3xl text-amber-400">
              {stars} / 30
            </span>
            <span className="text-xs sm:text-sm font-900 text-slate-200">Stars</span>
          </div>

          <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center text-center shadow-lg">
            <span className="text-xl sm:text-2xl">🔥</span>
            <span className="font-display font-900 text-2xl sm:text-3xl text-amber-400">
              {bestStreak}
            </span>
            <span className="text-xs sm:text-sm font-900 text-slate-200">Best Stars</span>
          </div>
        </div>

        {/* World Results Strip */}
        <div className="w-full flex flex-col items-center mb-3 shrink-0">
          <span className="text-xs font-900 text-amber-400 tracking-wider uppercase mb-1.5">
            WORLD RESULTS
          </span>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 w-full">
            {PRACTICE_WORLDS.map((w, idx) => {
              const res = worldResults[idx];
              return (
                <div
                  key={w.id}
                  className="bg-[#1a0e42]/80 border border-purple-400/30 rounded-xl p-1.5 flex flex-col items-center justify-between text-center"
                >
                  <span className="text-[11px] font-black text-slate-200">W{idx + 1}</span>
                  <span className="text-xs font-900 text-amber-400">
                    {res != null && res > 0 ? `${res}★` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Takeaways + 5 Recap Questions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full mb-3 shrink-0">
          {/* Key Takeaways */}
          <div className="bg-[#12072c]/90 border border-purple-400/30 rounded-2xl p-3 text-left flex flex-col gap-1.5">
            <span className="text-xs font-black text-cyan-300 uppercase">Key Takeaways</span>
            {KEY_TAKEAWAYS.map((tip, i) => (
              <div key={i} className="text-xs sm:text-sm font-extrabold text-slate-100 flex items-start gap-1.5">
                <span className="text-amber-400">✦</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>

          {/* 5 Interactive Recap Questions */}
          <div className="bg-[#12072c]/90 border border-purple-400/30 rounded-2xl p-3 text-left flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-emerald-300 uppercase">
                Quick Recap ({recapSolvedCount}/5 Correct)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (reflectHintLevel < REFLECT_HINTS.length) {
                      const next = reflectHintLevel + 1;
                      setReflectHintLevel(next);
                      if (!muted) narrateHint(REFLECT_HINTS[next - 1], true);
                    } else if (!muted) {
                      narrateHint(REFLECT_HINTS[reflectHintLevel - 1], true);
                    }
                  }}
                  className="px-2 py-0.5 rounded-full bg-purple-900/70 hover:bg-purple-800 border border-purple-400/40 text-[10px] font-black text-purple-200 cursor-pointer"
                >
                  💡{' '}
                  {reflectHintLevel === 0
                    ? 'Hint'
                    : reflectHintLevel < REFLECT_HINTS.length
                      ? `Hint ${reflectHintLevel + 1}/2`
                      : 'Replay Hint'}
                </button>
                <QuestionReplayButton
                  muted={muted}
                  label=""
                  onReplay={() =>
                    narrateQuestion(`reflect_${activeRecap.id}`, activeRecap.question, true)
                  }
                />
                {REFLECT_RECAP_QUESTIONS.map((rq, idx) => (
                  <button
                    key={rq.id}
                    onClick={() => {
                      hasInteractedRecapRef.current = true;
                      setRecapIdx(idx);
                    }}
                    className={`w-6 h-6 rounded-full text-[11px] font-black cursor-pointer transition ${
                      idx === recapIdx
                        ? 'bg-amber-400 text-slate-950'
                        : recapAnswers[rq.id] === rq.correctIndex
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs sm:text-sm font-extrabold text-white leading-snug">
              {activeRecap.question}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {activeRecap.options.map((opt, oIdx) => {
                const chosen = recapAnswers[activeRecap.id];
                const isThis = chosen === oIdx;
                const isRight = oIdx === activeRecap.correctIndex;
                return (
                  <button
                    key={oIdx}
                    onClick={() => {
                      if (recapAnswers[activeRecap.id] === oIdx) return;
                      setRecapAnswers((prev) => ({ ...prev, [activeRecap.id]: oIdx }));
                      const isRight = oIdx === activeRecap.correctIndex;
                      narrateFeedback({
                        feedbackText: isRight
                          ? CORE_FEEDBACK_MESSAGES.reflect_recap_correct
                          : CORE_FEEDBACK_MESSAGES.reflect_recap_wrong,
                        category: isRight ? 'correct' : 'wrong',
                        autoplay: !muted,
                      });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition border ${
                      chosen === activeRecap.correctIndex && isRight
                        ? 'bg-emerald-600 text-white border-emerald-300'
                        : isThis
                          ? 'bg-rose-600 text-white border-rose-300'
                          : 'bg-white/10 text-slate-200 border-white/15 hover:border-cyan-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {reflectHintLevel > 0 && (
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-amber-200 bg-amber-950/60 border border-amber-400/35 px-2.5 py-1 rounded-lg">
                <span>💡 {REFLECT_HINTS[reflectHintLevel - 1]}</span>
                <QuestionReplayButton
                  muted={muted}
                  label=""
                  onReplay={() => narrateHint(REFLECT_HINTS[reflectHintLevel - 1], true)}
                />
              </div>
            )}

            {recapAnswers[activeRecap.id] != null && (
              <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-amber-200 bg-white/5 px-2.5 py-1 rounded-lg">
                <span>
                  {recapAnswers[activeRecap.id] === activeRecap.correctIndex
                    ? CORE_FEEDBACK_MESSAGES.reflect_recap_correct
                    : CORE_FEEDBACK_MESSAGES.reflect_recap_wrong}
                </span>
                <QuestionReplayButton
                  muted={muted}
                  label=""
                  onReplay={() => {
                    const isRight = recapAnswers[activeRecap.id] === activeRecap.correctIndex;
                    narrateFeedback({
                      feedbackText: isRight
                        ? CORE_FEEDBACK_MESSAGES.reflect_recap_correct
                        : CORE_FEEDBACK_MESSAGES.reflect_recap_wrong,
                      category: isRight ? 'correct' : 'wrong',
                      autoplay: true,
                    });
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Confidence Check-In */}
        <div className="w-full flex flex-wrap items-center justify-center gap-2 mb-3 shrink-0">
          <span className="text-xs font-black text-slate-300 uppercase mr-1">Confidence Check-In:</span>
          {CONFIDENCE_LEVELS.map((lvl) => (
            <button
              key={lvl.id}
              onClick={() => setConfidence(lvl.id)}
              className={`px-3.5 py-1.5 rounded-full font-display font-900 text-xs sm:text-sm cursor-pointer transition border-2 ${
                confidence === lvl.id
                  ? 'bg-amber-400 text-slate-950 border-white shadow-md scale-105'
                  : 'bg-[#14082c] text-slate-200 border-purple-400/35 hover:border-amber-300'
              }`}
            >
              {lvl.emoji} {lvl.label}
            </button>
          ))}
        </div>

        {/* Written Reflection Box */}
        <div className="w-full flex items-start gap-3 mb-3 shrink-0">
          <div className="w-12 h-12 rounded-full bg-[#1e0e4a] border-2 border-cyan-400 flex items-center justify-center text-2xl shadow-lg shrink-0 mt-1">
            🤖
          </div>
          <div className="flex-1 flex flex-col text-left">
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <h3 className="font-display font-900 text-sm sm:text-base text-white leading-tight">
                {reflectionPromptText}
              </h3>
              <QuestionReplayButton
                muted={muted}
                onReplay={() => narrateQuestion('reflect_prompt', reflectionPromptText, true)}
              />
            </div>
            <div className="w-full bg-[#0e0626] border-2 border-purple-400/40 rounded-2xl p-3 flex flex-col shadow-inner">
              <textarea
                rows="2"
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Dear SetBot, the union A ∪ B means... For example, if..."
                className="w-full bg-transparent text-sm sm:text-base font-extrabold text-white placeholder-slate-400 outline-none resize-none font-sans"
              />
              <div className="text-[11px] font-black text-slate-300 text-right mt-1">
                {charCount} / {minLength} min chars {!confidence ? '· Select confidence above' : ''}
              </div>
            </div>
          </div>
        </div>

        <button
          disabled={!canComplete}
          onClick={handleSubmit}
          className="btn-gold font-display font-900 text-base sm:text-lg px-8 py-3 rounded-full shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          Complete Lesson! 🎉
        </button>
      </div>
    </PhaseShell>
  );
}

export function CelebrationScreen({ xp, stars, confidence, onRestart }) {
  useEffect(() => {
    try {
      confetti({ particleCount: 160, spread: 95, origin: { y: 0.5 } });
    } catch {
      // ignore
    }
  }, []);

  const confObj = CONFIDENCE_LEVELS.find((c) => c.id === confidence);

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center p-4 relative overflow-hidden select-none z-20">
      <BgSymbols />

      <div className="w-full max-w-md glass-card flex flex-col items-center text-center fade-in-up z-30 my-auto py-6 px-6">
        <span className="text-5xl mb-2 animate-bounce">🎓🏆</span>

        <div className="bg-[#1c0d38] border border-amber-400/40 text-amber-300 text-xs font-bold px-4 py-1 rounded-full mb-2">
          Grade 8 Math Mastered!
        </div>

        <h1 className="font-display font-900 text-2xl sm:text-3xl text-white mb-2">
          Union Quest Complete!
        </h1>

        <p className="text-slate-300 text-xs sm:text-sm mb-4 leading-relaxed">
          Congratulations! You&apos;ve mastered set notation, Venn diagrams, union laws (A ∪ B = B ∪ A, A ∪ Ø = A), and combining rosters without double-counting!
        </p>

        {confObj && (
          <div className="mb-3 px-4 py-1 rounded-full bg-purple-900/60 border border-purple-400/40 text-xs font-extrabold text-purple-200">
            Self-Check: {confObj.emoji} {confObj.label}
          </div>
        )}

        <div className="w-full bg-[#14082c] border border-white/10 rounded-2xl p-4 flex justify-around items-center mb-5">
          <div className="flex flex-col items-center">
            <span className="text-amber-400 font-display font-900 text-lg">{xp} XP</span>
            <span className="text-slate-400 text-[10px]">Total Score</span>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex flex-col items-center">
            <span className="text-amber-300 font-display font-900 text-lg">{stars} ⭐</span>
            <span className="text-slate-400 text-[10px]">Stars Earned</span>
          </div>
        </div>

        <button onClick={onRestart} className="btn-gold text-sm px-8 py-3">
          🔄 Play Module Again
        </button>
      </div>
    </div>
  );
}
