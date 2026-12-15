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

export function ReflectPhase({
  xp,
  stars,
  bestStreak,
  worldResults,
  reflectState,
  onUpdateReflect,
  muted,
  onComplete,
}) {
  const [localReflectionText, setLocalReflectionText] = useState('');
  const [localConfidence, setLocalConfidence] = useState(null);
  const [recapIdx, setRecapIdx] = useState(0);
  const [localRecapAnswers, setLocalRecapAnswers] = useState({});
  const [reflectHintLevel, setReflectHintLevel] = useState(0);
  const minLength = 15;

  const reflectionText = reflectState ? reflectState.reflectionText : localReflectionText;
  const confidence = reflectState ? reflectState.confidence : localConfidence;
  const recapAnswers = reflectState ? reflectState.recapAnswers : localRecapAnswers;

  const setReflectionText = (val) => {
    if (onUpdateReflect) onUpdateReflect({ reflectionText: val });
    else setLocalReflectionText(val);
  };

  const setConfidence = (val) => {
    if (onUpdateReflect) onUpdateReflect({ confidence: val });
    else setLocalConfidence(val);
  };

  const setRecapAnswer = (qId, oIdx) => {
    if (onUpdateReflect) {
      onUpdateReflect((prev) => ({
        ...prev,
        recapAnswers: { ...prev.recapAnswers, [qId]: oIdx },
      }));
    } else {
      setLocalRecapAnswers((prev) => ({ ...prev, [qId]: oIdx }));
    }
  };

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
  const allRecapSolved = recapSolvedCount === REFLECT_RECAP_QUESTIONS.length;
  const canComplete = allRecapSolved && charCount >= minLength && Boolean(confidence);

  return (
    <PhaseShell>
      <div className="w-full max-w-5xl glass-card items-center fade-in-up z-20 my-auto gap-4 sm:gap-5">
        <div className="w-full flex flex-col items-center">
          <div className="phase-band phase-band--reflect" />
          <h2 className="text-main-heading flex items-center gap-2.5 text-center">
            <span>🏆</span>
            <span>Reflect &amp; Scoreboard</span>
          </h2>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
          <div className="bg-[#23164e]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 sm:p-4 flex flex-col items-center text-center shadow-lg">
            <span className="text-2xl">✨</span>
            <span className="text-number text-amber-400 mt-0.5">{xp}</span>
            <span className="text-label mt-0.5">Total XP</span>
          </div>

          <div className="bg-[#23164e]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 sm:p-4 flex flex-col items-center text-center shadow-lg">
            <span className="text-2xl">⭐</span>
            <span className="text-number text-amber-400 mt-0.5">{stars} / 30</span>
            <span className="text-label mt-0.5">Stars Earned</span>
          </div>

          <div className="bg-[#23164e]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 sm:p-4 flex flex-col items-center text-center shadow-lg">
            <span className="text-2xl">🔥</span>
            <span className="text-number text-amber-400 mt-0.5">{bestStreak}</span>
            <span className="text-label mt-0.5">Best World Stars</span>
          </div>
        </div>

        {/* World Results Strip */}
        <div className="w-full flex flex-col items-center gap-2">
          <span className="text-label text-amber-300">World Results Overview</span>
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 w-full">
            {PRACTICE_WORLDS.map((w, idx) => {
              const res = worldResults[idx];
              return (
                <div
                  key={w.id}
                  className="bg-[#1d0f49]/85 border border-purple-400/35 rounded-xl p-2 flex flex-col items-center justify-between text-center"
                >
                  <span className="text-[13px] font-black text-slate-200">W{idx + 1}</span>
                  <span className="text-sm font-900 text-amber-400">
                    {res != null && res > 0 ? `${res}★` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Takeaways + Quick Recap */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
          <div className="bg-[#180c3b]/95 border border-purple-400/35 rounded-2xl p-4 sm:p-5 text-left flex flex-col gap-2.5">
            <h3 className="text-card-heading text-cyan-300">Key Takeaways</h3>
            {KEY_TAKEAWAYS.map((tip, i) => (
              <div
                key={i}
                className="text-[15px] sm:text-base font-extrabold text-slate-100 flex items-start gap-2 leading-relaxed"
              >
                <span className="text-amber-400 shrink-0">✦</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>

          {/* 5 Interactive Recap Questions */}
          <div className="bg-[#180c3b]/95 border border-purple-400/35 rounded-2xl p-4 sm:p-5 text-left flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-label text-emerald-300">
                Quick Recap ({recapSolvedCount}/5 Correct)
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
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
                  className="min-h-[34px] px-3 py-1 rounded-full bg-purple-900/75 hover:bg-purple-800 border border-purple-400/45 text-[13px] font-black text-purple-100 cursor-pointer"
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
                    className={`w-8 h-8 rounded-full text-xs font-black cursor-pointer transition ${
                      idx === recapIdx
                        ? 'bg-amber-400 text-slate-950'
                        : recapAnswers[rq.id] === rq.correctIndex
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-body text-[16px] sm:text-[17px] text-white font-extrabold leading-snug">
              {activeRecap.question}
            </p>

            <div className="flex flex-wrap gap-2">
              {activeRecap.options.map((opt, oIdx) => {
                const chosen = recapAnswers[activeRecap.id];
                const isThis = chosen === oIdx;
                const isRight = oIdx === activeRecap.correctIndex;
                return (
                  <button
                    key={oIdx}
                    onClick={() => {
                      if (recapAnswers[activeRecap.id] === oIdx) return;
                      setRecapAnswer(activeRecap.id, oIdx);
                      const ok = oIdx === activeRecap.correctIndex;
                      narrateFeedback({
                        feedbackText: ok
                          ? CORE_FEEDBACK_MESSAGES.reflect_recap_correct
                          : CORE_FEEDBACK_MESSAGES.reflect_recap_wrong,
                        category: ok ? 'correct' : 'wrong',
                        autoplay: !muted,
                      });
                    }}
                    className={`min-h-[42px] px-3.5 py-1.5 rounded-xl text-[14.5px] font-extrabold cursor-pointer transition border ${
                      chosen === activeRecap.correctIndex && isRight
                        ? 'bg-emerald-600 text-white border-emerald-300'
                        : isThis
                          ? 'bg-rose-600 text-white border-rose-300'
                          : 'bg-white/10 text-slate-100 border-white/20 hover:border-cyan-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {reflectHintLevel > 0 && (
              <div className="flex items-center justify-between gap-2 text-[14px] font-bold text-amber-200 bg-amber-950/65 border border-amber-400/40 px-3 py-2 rounded-xl">
                <span>💡 {REFLECT_HINTS[reflectHintLevel - 1]}</span>
                <QuestionReplayButton
                  muted={muted}
                  label=""
                  onReplay={() => narrateHint(REFLECT_HINTS[reflectHintLevel - 1], true)}
                />
              </div>
            )}

            {recapAnswers[activeRecap.id] != null && (
              <div
                className={`flex items-center justify-between gap-2 text-[14px] font-extrabold px-3 py-2 rounded-xl border ${
                  recapAnswers[activeRecap.id] === activeRecap.correctIndex
                    ? 'bg-emerald-950/75 border-emerald-400/50 text-emerald-200'
                    : 'bg-rose-950/75 border-rose-400/50 text-rose-200'
                }`}
              >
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
        <div className="w-full flex flex-wrap items-center justify-center gap-2.5">
          <span className="text-label text-slate-200 mr-1">Confidence Check-In:</span>
          {CONFIDENCE_LEVELS.map((lvl) => (
            <button
              key={lvl.id}
              onClick={() => setConfidence(lvl.id)}
              className={`min-h-[42px] px-4 py-1.5 rounded-full font-display text-[14.5px] sm:text-[15.5px] cursor-pointer transition border-2 ${
                confidence === lvl.id
                  ? 'bg-amber-400 text-slate-950 border-white shadow-md scale-105'
                  : 'bg-[#1a0a39] text-slate-100 border-purple-400/35 hover:border-amber-300'
              }`}
            >
              {lvl.emoji} {lvl.label}
            </button>
          ))}
        </div>

        {/* Written Reflection Box */}
        <div className="w-full flex flex-col sm:flex-row items-start gap-3">
          <div className="w-12 h-12 rounded-full bg-[#241257] border-2 border-cyan-400 flex items-center justify-center text-2xl shadow-lg shrink-0">
            🤖
          </div>
          <div className="flex-1 flex flex-col text-left w-full">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-body text-[16px] sm:text-[17px] text-white font-800 leading-snug">
                {reflectionPromptText}
              </h3>
              <QuestionReplayButton
                muted={muted}
                onReplay={() => narrateQuestion('reflect_prompt', reflectionPromptText, true)}
              />
            </div>
            <div className="w-full bg-[#11072d] border-2 border-purple-400/45 focus-within:border-amber-400 rounded-2xl p-3.5 flex flex-col shadow-inner">
              <textarea
                rows="3"
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Dear SetBot, the union A ∪ B means... For example, if..."
                className="w-full bg-transparent text-[15px] sm:text-base font-extrabold text-white placeholder-slate-400 outline-none resize-y font-body"
              />
              <div className="text-supporting text-[13.5px] text-slate-300 text-right mt-1.5">
                {charCount} / {minLength} min characters {!confidence ? '· Select confidence above' : ''}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            disabled={!canComplete}
            onClick={handleSubmit}
            className="btn-gold px-8 py-3 shadow-[0_0_25px_rgba(250,204,21,0.6)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Complete Lesson! 🎉</span>
          </button>
          {!canComplete && (
            <span className="text-xs font-bold text-slate-300">
              Complete Quick Recap ({recapSolvedCount}/5), select confidence, and write {minLength}+ chars to finish.
            </span>
          )}
        </div>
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
    <div className="flex-1 w-full flex flex-col items-center justify-center p-4 relative select-none z-20">
      <BgSymbols />

      <div className="w-full max-w-md glass-card items-center text-center fade-in-up z-30 my-auto gap-4">
        <span className="text-5xl animate-bounce">🎓🏆</span>

        <div className="bg-[#23164e] border border-amber-400/45 text-amber-300 text-sm font-bold px-4 py-1 rounded-full">
          Grade 8 Math Mastered!
        </div>

        <h1 className="text-main-heading">Union Quest Complete!</h1>

        <p className="text-body text-slate-200 leading-relaxed">
          Congratulations! You&apos;ve mastered set notation, Venn diagrams, union laws (A ∪ B = B ∪ A, A ∪ Ø = A), and combining rosters without double-counting!
        </p>

        {confObj && (
          <div className="px-4 py-1.5 rounded-full bg-purple-900/65 border border-purple-400/45 text-sm font-extrabold text-purple-100">
            Self-Check: {confObj.emoji} {confObj.label}
          </div>
        )}

        <div className="w-full bg-[#1a0a39] border border-white/15 rounded-2xl p-4 flex justify-around items-center">
          <div className="flex flex-col items-center">
            <span className="text-amber-400 font-display text-2xl">{xp} XP</span>
            <span className="text-slate-300 text-sm">Total Score</span>
          </div>
          <div className="h-10 w-px bg-white/15" />
          <div className="flex flex-col items-center">
            <span className="text-amber-300 font-display text-2xl">{stars} ⭐</span>
            <span className="text-slate-300 text-sm">Stars Earned</span>
          </div>
        </div>

        <button onClick={onRestart} className="btn-gold px-8 py-3">
          🔄 Play Module Again
        </button>
      </div>
    </div>
  );
}
