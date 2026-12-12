import React, { useEffect, useRef, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { FeedbackModal } from '../components/shared/FeedbackModal.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { VennDiagram } from '../components/VennDiagram.jsx';
import { PRACTICE_WORLDS } from '../data/practiceData.js';
import { makeQuestion } from '../utils/questionGenerator.js';
import { validatePracticeAnswer } from '../utils/answerValidation.js';
import { areAllWorldsCompleted, calculateWorldStars, isWorldUnlocked } from '../utils/progressManager.js';
import { AUDIO_MAP } from '../data/audioMap.js';
import { CORE_FEEDBACK_MESSAGES } from '../data/feedbackData.js';
import {
  narrate,
  narrateEncouragement,
  narrateFeedback,
  narrateHint,
  narrateQuestion,
  stopNarration,
} from '../audio.js';

/* =========================================================================
   PRACTICE WORLD SELECT GRID (REFLECT UNLOCKS WHEN ALL 10 WORLDS COMPLETED)
   ========================================================================= */
export function PracticeWorldSelect({ worldResults, onPlay, onGoReflect }) {
  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const allWorldsCompleted = areAllWorldsCompleted(worldResults);

  return (
    <PhaseShell>
      <div className="w-full max-w-5xl max-h-[94vh] glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-4 sm:py-5 px-4 sm:px-6 overflow-hidden">
        <div className="phase-band phase-band--play mb-2 shrink-0" />

        {/* Header Row */}
        <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-3xl sm:text-4xl">🎮</span>
            <div className="text-left">
              <h2 className="text-section-heading text-emerald-200 text-xl sm:text-3xl font-900">
                Union Quest Game Worlds
              </h2>
              <span className="text-xs sm:text-sm font-extrabold text-emerald-300">
                10 Worlds · Guided → Independent → Timed → Boss Battle (Need 4/10 to Unlock Next)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#14082c]/90 border-2 border-emerald-400/40 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-lg">
              <span className="text-amber-400 text-lg">⭐</span>
              <span className="font-display font-900 text-white text-sm sm:text-base">
                {totalStars} / 30
              </span>
            </div>

            {allWorldsCompleted && (
              <button
                onClick={onGoReflect}
                className="btn-gold text-sm sm:text-base font-900 px-5 py-2 shadow-lg cursor-pointer animate-bounce"
              >
                Go to Reflect 📝
              </button>
            )}
          </div>
        </div>

        {/* 10 Worlds Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full my-auto flex-1 min-h-0 overflow-y-auto cosmic-scroll p-1">
          {PRACTICE_WORLDS.map((w, idx) => {
            const unlocked = isWorldUnlocked(worldResults, idx);
            const stars = worldResults[idx];

            return (
              <button
                key={w.id}
                disabled={!unlocked}
                onClick={() => unlocked && onPlay(idx)}
                className={`p-3 sm:p-4 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all duration-300 min-h-[144px] sm:min-h-[168px] ${
                  unlocked
                    ? 'bg-[#14082c]/95 border-emerald-400/50 hover:border-emerald-300 hover:scale-[1.03] cursor-pointer shadow-xl'
                    : 'bg-[#100724]/45 border-white/10 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="w-full flex items-center justify-between text-[11px] sm:text-xs font-black text-slate-300">
                  <span className="bg-white/10 px-2 py-0.5 rounded-md">W{idx + 1}</span>
                  <span className="text-emerald-300 font-mono font-bold">{w.range}</span>
                </div>

                <span className="text-3xl sm:text-5xl my-1 drop-shadow-md">
                  {unlocked ? w.icon : '🔒'}
                </span>

                <div className="flex flex-col items-center">
                  <span className="font-display font-900 text-white text-sm sm:text-base leading-tight">
                    {w.name}
                  </span>
                  <span className="text-[10px] font-bold text-cyan-300 mt-0.5">
                    {w.modeLabel}
                  </span>
                </div>

                <div className="mt-1">
                  {unlocked ? (
                    stars != null && stars > 0 ? (
                      <span className="text-amber-400 text-sm sm:text-base tracking-widest font-black">
                        {'★'.repeat(stars)}
                        {'☆'.repeat(3 - stars)}
                      </span>
                    ) : (
                      <span className="text-emerald-400 text-xs font-900">Play →</span>
                    )
                  ) : (
                    <span className="text-slate-400 text-[11px] font-extrabold">
                      Locked (4/10)
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </PhaseShell>
  );
}

/* =========================================================================
   PRACTICE QUIZ RUNNER (GUIDED / INDEPENDENT / TIMED / BOSS BATTLE)
   ========================================================================= */
export function PracticeQuiz({ worldIndex, muted, addXp, onFinish }) {
  const world = PRACTICE_WORLDS[worldIndex];
  const isGuided = world.mode === 'guided';
  const isTimed = world.mode === 'timed';
  const isBoss = world.mode === 'boss';
  const xpReward = world.xpPerCorrect || 10;

  const [qIndex, setQIndex] = useState(0);
  const [qData, setQData] = useState(() => makeQuestion(worldIndex));
  const [submitted, setSubmitted] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [multiPicked, setMultiPicked] = useState([]);
  const [numAnswer, setNumAnswer] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [popupState, setPopupState] = useState(null);
  const [timeLeft, setTimeLeft] = useState(world.timeLimit || 25);

  const timerRef = useRef(null);
  const countdownRef = useRef(null);
  const advanceCancelledRef = useRef(false);
  const pendingResultRef = useRef(null);

  useEffect(() => {
    setQData(makeQuestion(worldIndex));
    setSubmitted(false);
    setSelectedIdx(null);
    setMultiPicked([]);
    setNumAnswer('');
    setHintLevel(0);
    setPopupState(null);
    setTimeLeft(world.timeLimit || 25);
    advanceCancelledRef.current = false;
    pendingResultRef.current = null;

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
      stopNarration();
    };
  }, [qIndex, worldIndex, world.timeLimit]);

  // Play question audio cleanly only when the active question prompt or mute state changes
  useEffect(() => {
    if (lives > 0 && qData?.prompt && !submitted) {
      narrateQuestion(qData.prompt, qData.prompt, !muted);
    }
    return () => stopNarration();
  }, [qData.prompt, muted, lives, submitted]);

  // Play encouragement audio on Out of Hearts screen
  useEffect(() => {
    if (lives <= 0) {
      narrateEncouragement(CORE_FEEDBACK_MESSAGES.practice_out_of_hearts, !muted);
    }
  }, [lives, muted]);

  // Timed Mode countdown
  useEffect(() => {
    if (!isTimed || submitted || lives <= 0 || popupState) return;
    countdownRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(countdownRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [isTimed, submitted, lives, popupState, qIndex]);

  // Trigger timeout penalty when countdown hits 0
  useEffect(() => {
    if (isTimed && timeLeft === 0 && !submitted && lives > 0 && !popupState) {
      finalizeAnswer(false, "⏰ Time's up! ");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, isTimed, submitted, lives, popupState]);

  const restartQuiz = () => {
    setQIndex(0);
    setLives(3);
    setStreak(0);
    setCorrectCount(0);
    setSubmitted(false);
    setSelectedIdx(null);
    setMultiPicked([]);
    setNumAnswer('');
    setHintLevel(0);
    setPopupState(null);
    setTimeLeft(world.timeLimit || 25);
    setQData(makeQuestion(worldIndex));
  };

  const advanceAfterFeedback = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    stopNarration();
    setPopupState(null);
    const pending = pendingResultRef.current;
    pendingResultRef.current = null;
    if (!pending) return;
    if (pending.updatedLives > 0) {
      if (qIndex < 9) {
        setQIndex((i) => i + 1);
      } else {
        onFinish(worldIndex, calculateWorldStars(pending.updatedCorrectCount));
      }
    }
  };

  const finalizeAnswer = async (isCorrect, prefix = '') => {
    setSubmitted(true);
    advanceCancelledRef.current = false;
    let updatedLives = lives;
    let updatedCorrectCount = correctCount;
    let feedbackMsg = '';
    let bonusMsg = null;

    if (isCorrect) {
      updatedCorrectCount = correctCount + 1;
      const nextStreak = streak + 1;
      setCorrectCount(updatedCorrectCount);
      setStreak(nextStreak);
      addXp(xpReward);
      if (nextStreak === 3) bonusMsg = CORE_FEEDBACK_MESSAGES.practice_streak_3;
      else if (nextStreak === 5) bonusMsg = CORE_FEEDBACK_MESSAGES.practice_streak_5;
      feedbackMsg = isBoss
        ? CORE_FEEDBACK_MESSAGES.practice_boss_hit
        : CORE_FEEDBACK_MESSAGES.practice_correct;
      setPopupState({
        type: 'correct',
        title: isBoss ? 'Boss Hit! ⚔️' : 'Correct! 🎉',
        text: qData.explanation,
        feedbackMsg,
        hint: qData.hint,
        hints: qData.hints,
      });
    } else {
      updatedLives = lives - 1;
      setLives(updatedLives);
      setStreak(0);
      feedbackMsg = prefix
        ? CORE_FEEDBACK_MESSAGES.practice_timeout
        : CORE_FEEDBACK_MESSAGES.practice_wrong;
      setPopupState({
        type: 'incorrect',
        title: prefix ? "Time's Up!" : 'Not quite!',
        text: feedbackMsg,
        feedbackMsg,
        hint: qData.hint,
        hints: qData.hints,
      });
    }

    pendingResultRef.current = { updatedLives, updatedCorrectCount };

    const finishedAudio = await narrateFeedback({
      feedbackText: feedbackMsg,
      explanationText: isCorrect ? qData.explanation : null,
      bonusText: bonusMsg,
      category: isCorrect ? 'correct' : 'wrong',
      autoplay: !muted,
    });

    if (advanceCancelledRef.current) return;
    const delayMs = finishedAudio ? 850 : 1600;
    timerRef.current = setTimeout(() => {
      if (!advanceCancelledRef.current) {
        advanceAfterFeedback();
      }
    }, delayMs);
  };

  const handleMcqClick = (idx) => {
    if (submitted || lives <= 0 || popupState) return;
    setSelectedIdx(idx);
    const ok = validatePracticeAnswer(qData, idx);
    finalizeAnswer(ok);
  };

  const handleMultiSubmit = () => {
    if (submitted || lives <= 0 || popupState || multiPicked.length === 0) return;
    const ok = validatePracticeAnswer(qData, multiPicked);
    finalizeAnswer(ok);
  };

  const handleNumericSubmit = (e) => {
    e?.preventDefault();
    if (submitted || lives <= 0 || popupState || numAnswer.trim() === '') return;
    const ok = validatePracticeAnswer(qData, numAnswer);
    finalizeAnswer(ok);
  };

  const isGameOver = lives <= 0;
  const progressPercent = Math.round(((qIndex + 1) / 10) * 100);
  const bossHpRemaining = Math.max(0, 10 - correctCount);

  const hintsList = qData.hints || (qData.hint ? [qData.hint] : []);
  const canUseCardHints = (isGuided || lives < 3) && hintsList.length > 0;

  const handleProgressiveHint = () => {
    advanceCancelledRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (hintsList.length === 0) return;

    if (hintLevel < hintsList.length) {
      const nextLevel = hintLevel + 1;
      setHintLevel(nextLevel);
      if (!muted) narrateHint(hintsList[nextLevel - 1], true);
    } else if (!muted) {
      narrateHint(hintsList[hintLevel - 1], true);
    }
  };

  return (
    <PhaseShell>
      {!isGameOver && (
        <FeedbackModal
          popupState={popupState}
          muted={muted}
          hintLevel={hintLevel}
          onReplay={() => {
            advanceCancelledRef.current = true;
            if (timerRef.current) clearTimeout(timerRef.current);
            if (!popupState) return;
            narrateFeedback({
              feedbackText: popupState.feedbackMsg,
              explanationText: popupState.type === 'correct' ? qData.explanation : null,
              category: popupState.type === 'correct' ? 'correct' : 'wrong',
              autoplay: true,
            });
          }}
          onUnlockOrReplayHint={handleProgressiveHint}
          onContinue={advanceAfterFeedback}
        />
      )}

      <div className="w-full max-w-4xl max-h-[93vh] flex flex-col items-center text-center fade-in-up z-20 my-auto overflow-hidden">
        {/* Top Row: Back to Worlds + Mode Pill */}
        <div className="w-full flex items-center justify-between mb-2 shrink-0 px-1">
          <button
            onClick={() => onFinish(worldIndex, null)}
            className="bg-[#1c0e3a]/90 hover:bg-[#2e175c] border border-purple-400/40 text-slate-200 font-display font-900 text-xs sm:text-sm px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-md transition"
          >
            <span>← Worlds</span>
          </button>

          <span className="bg-[#14082c]/90 border border-cyan-400/40 text-cyan-300 font-display font-900 text-xs px-3.5 py-1 rounded-full">
            {world.modeLabel}
          </span>
        </div>

        {/* Main Quiz Card */}
        <div className="w-full bg-[#150a36]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center relative overflow-y-auto cosmic-scroll">
          {/* Top World Header Pill */}
          <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 text-white font-display font-900 text-base sm:text-xl px-6 py-1.5 rounded-full shadow-[0_0_25px_rgba(244,63,94,0.75)] mb-3 flex items-center gap-2 shrink-0">
            <span>{world.icon}</span>
            <span>{world.name}</span>
          </div>

          {/* Stats Bar */}
          <div className="w-full flex items-center justify-between px-2 sm:px-10 mb-2.5 shrink-0">
            <div className="bg-[#10072a] border border-purple-400/30 rounded-full px-4 py-1.5 flex items-center gap-1.5 shadow-inner">
              <span className="text-amber-400 text-sm sm:text-base">⭐</span>
              <span className="font-display font-900 text-white text-xs sm:text-sm">
                {correctCount * xpReward} XP
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((h) => (
                <span key={h} className="text-xl sm:text-2xl drop-shadow-[0_0_12px_rgba(239,68,68,0.75)]">
                  {h <= lives ? '❤️' : '🖤'}
                </span>
              ))}
            </div>

            {isTimed ? (
              <div
                className={`border rounded-full px-4 py-1.5 flex items-center gap-1.5 font-display font-900 text-xs sm:text-sm ${
                  timeLeft <= 7
                    ? 'bg-rose-950 border-rose-400 text-rose-200 animate-pulse'
                    : 'bg-[#10072a] border-cyan-400/40 text-cyan-300'
                }`}
              >
                <span>⏱️</span>
                <span>{timeLeft}s</span>
              </div>
            ) : (
              <div className="bg-[#10072a] border border-purple-400/30 rounded-full px-4 py-1.5 flex items-center gap-1.5 shadow-inner">
                <span className="text-amber-400 text-sm sm:text-base">🔥</span>
                <span className="font-display font-900 text-amber-300 text-xs sm:text-sm">
                  {streak}x
                </span>
              </div>
            )}
          </div>

          {/* Boss HP or Standard Question Progress Bar */}
          <div className="w-full flex items-center justify-between text-xs font-display font-900 text-slate-300 px-1 mb-1 shrink-0">
            <span>{isBoss ? `👑 Union Boss HP: ${bossHpRemaining}/10` : `Question ${qIndex + 1}/10`}</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-purple-950/80 rounded-full mb-5 overflow-hidden border border-purple-500/20 shrink-0">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isBoss
                  ? 'bg-gradient-to-r from-amber-400 to-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.85)]'
                  : 'bg-cyan-400 shadow-[0_0_14px_rgba(56,189,248,0.85)]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {isGameOver ? (
            <div className="w-full my-auto flex flex-col items-center justify-center gap-4 py-6 shrink-0 fade-in-up">
              <span className="text-6xl drop-shadow-lg">🥺</span>
              <h3 className="font-display font-900 text-rose-500 text-3xl">Out of Hearts!</h3>
              <p className="font-extrabold text-slate-200 text-sm sm:text-base max-w-lg text-center leading-relaxed">
                SetBot says: &ldquo;No worries! Review your union rules and try again to master {world.name}!&rdquo;
              </p>

              <div className="flex items-center gap-4 mt-2">
                <button onClick={restartQuiz} className="btn-gold text-sm sm:text-base px-6 py-2.5 flex items-center gap-2">
                  <span>🔁</span>
                  <span>Retry World</span>
                </button>
                <button
                  onClick={() => onFinish(worldIndex, 0)}
                  className="bg-[#1c0d3a] hover:bg-[#2e175c] border border-purple-400/40 text-slate-200 font-display font-900 text-sm sm:text-base px-6 py-2.5 rounded-full flex items-center gap-2 cursor-pointer transition"
                >
                  <span>🚪</span>
                  <span>Quit World</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-3.5 flex-1 min-h-0">
              {/* Inner Question Box with Concept Tag Pill */}
              <div className="w-full bg-[#0c0520] border-2 border-purple-400/30 rounded-3xl p-4 sm:p-5 flex flex-col items-center relative shadow-inner mt-2">
                <div className="bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-display font-900 text-xs px-5 py-1 rounded-full shadow-[0_0_18px_rgba(250,204,21,0.7)] absolute -top-3.5 tracking-wider uppercase">
                  ✦ {qData.tag}
                </div>

                {qData.diagramData && (
                  <div className="my-1.5 shrink-0">
                    <VennDiagram diagramData={qData.diagramData} width={285} height={155} />
                  </div>
                )}

                <p className="font-display font-900 text-white text-base sm:text-xl max-w-3xl text-center leading-snug mt-2">
                  {qData.prompt}
                </p>

                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  <QuestionReplayButton
                    muted={muted}
                    onReplay={() => narrateQuestion(qData.prompt, qData.prompt, true)}
                  />
                  {canUseCardHints && (
                    <button
                      onClick={handleProgressiveHint}
                      className="bg-purple-900/70 hover:bg-purple-800 border border-purple-400/50 text-purple-200 font-display font-900 text-xs px-3.5 py-1 rounded-full cursor-pointer transition"
                    >
                      💡{' '}
                      {hintLevel === 0
                        ? isGuided
                          ? 'Guided Hint'
                          : 'Unlock Hint'
                        : hintLevel < hintsList.length
                          ? `Next Hint (${hintLevel + 1}/${hintsList.length})`
                          : `Replay Hint (${hintLevel}/${hintsList.length})`}
                    </button>
                  )}
                </div>

                {canUseCardHints && hintLevel > 0 && (
                  <div className="mt-2 flex flex-col gap-1.5 w-full max-w-xl">
                    {hintsList.slice(0, hintLevel).map((hText, hIdx) => (
                      <div
                        key={hIdx}
                        className="flex items-center justify-between gap-2 text-xs sm:text-sm text-amber-200 font-bold bg-amber-950/70 border border-amber-400/40 px-3 py-1.5 rounded-xl text-left"
                      >
                        <span>
                          💡 Hint {hIdx + 1}: {hText}
                        </span>
                        <QuestionReplayButton
                          muted={muted}
                          label=""
                          onReplay={() => narrateHint(hText, true)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Format 1 & 2: MCQ / Venn Pick (2x2 Grid) */}
              {(qData.format === 'mcq' || qData.format === 'venn_pick') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  {qData.options.map((opt, idx) => {
                    let btnStyle =
                      'bg-[#14082e]/95 border-2 border-purple-400/30 text-white hover:border-cyan-400 hover:bg-[#1f0f45]';
                    if (submitted) {
                      if (idx === qData.correctIndex) {
                        btnStyle =
                          'bg-emerald-600 text-white border-2 border-emerald-300 font-900 shadow-[0_0_20px_rgba(52,211,153,0.65)] scale-[1.02]';
                      } else if (idx === selectedIdx) {
                        btnStyle = 'bg-rose-600 text-white border-2 border-rose-300 font-900 animate-shake';
                      } else {
                        btnStyle = 'bg-[#100724]/40 border-2 border-white/10 text-slate-400 opacity-40';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={submitted}
                        onClick={() => handleMcqClick(idx)}
                        className={`py-3 sm:py-4 px-5 rounded-2xl font-display font-900 text-base sm:text-lg transition-all duration-200 cursor-pointer text-center shadow-lg ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Format 3: Multi-Select Element Picker */}
              {qData.format === 'multi_select' && (
                <div className="w-full flex flex-col items-center gap-3">
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {qData.choices.map((ch) => {
                      const picked = multiPicked.includes(ch);
                      let cls =
                        'bg-[#14082e] border-2 border-purple-400/40 text-white hover:border-cyan-400';
                      if (picked) {
                        cls = 'bg-cyan-400 text-slate-950 border-2 border-white shadow-md scale-105';
                      }
                      if (submitted) {
                        if (qData.correctElements.includes(ch)) {
                          cls = 'bg-emerald-600 text-white border-2 border-emerald-300';
                        } else if (picked) {
                          cls = 'bg-rose-600 text-white border-2 border-rose-300';
                        }
                      }
                      return (
                        <button
                          key={ch}
                          disabled={submitted}
                          onClick={() =>
                            setMultiPicked((prev) =>
                              prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch]
                            )
                          }
                          className={`min-w-[48px] px-4 py-2.5 rounded-xl font-display font-900 text-base sm:text-lg cursor-pointer transition ${cls}`}
                        >
                          {ch}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    disabled={submitted || multiPicked.length === 0}
                    onClick={handleMultiSubmit}
                    className="btn-gold text-sm sm:text-base px-8 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Check Set ✨
                  </button>
                </div>
              )}

              {/* Format 4: Numeric Input */}
              {qData.format === 'numeric_input' && (
                <form
                  onSubmit={handleNumericSubmit}
                  className="w-full flex flex-wrap items-center justify-center gap-3"
                >
                  <input
                    type="number"
                    disabled={submitted}
                    placeholder="Enter number"
                    value={numAnswer}
                    onChange={(e) => setNumAnswer(e.target.value)}
                    className="bg-[#14082c] border-2 border-cyan-400/70 rounded-xl px-5 py-3 text-white font-display font-900 text-lg text-center outline-none focus:border-amber-400 w-44 shadow-inner"
                  />
                  <button
                    type="submit"
                    disabled={submitted || numAnswer.trim() === ''}
                    className="btn-gold text-sm sm:text-base px-7 py-3 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Submit ✨
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </PhaseShell>
  );
}
