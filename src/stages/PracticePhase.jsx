import React, { useEffect, useRef, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { FeedbackModal } from '../components/shared/FeedbackModal.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { VennDiagram } from '../components/VennDiagram.jsx';
import { PRACTICE_WORLDS } from '../data/practiceData.js';
import { makeQuestion } from '../utils/questionGenerator.js';
import { validatePracticeAnswer } from '../utils/answerValidation.js';
import { areAllWorldsCompleted, calculateWorldStars, isWorldUnlocked } from '../utils/progressManager.js';
import { CORE_FEEDBACK_MESSAGES } from '../data/feedbackData.js';
import {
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
      <div className="w-full max-w-5xl glass-card items-center text-center fade-in-up z-20 my-auto gap-4 sm:gap-5">
        <div className="phase-band phase-band--play mb-0" />

        {/* Header Row */}
        <div className="w-full flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-left">
            <span className="text-3xl sm:text-4xl">🎮</span>
            <div>
              <h2 className="text-section-heading text-emerald-200">
                Union Quest Game Worlds
              </h2>
              <p className="text-supporting text-emerald-300 mt-0.5">
                10 Worlds · Guided → Independent → Timed → Boss Battle (Need 4/10 to Unlock Next)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="bg-[#1a0a39]/90 border-2 border-emerald-400/45 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-lg">
              <span className="text-amber-400 text-lg">⭐</span>
              <span className="font-display text-white text-base">
                {totalStars} / 30
              </span>
            </div>

            {allWorldsCompleted && (
              <button onClick={onGoReflect} className="btn-gold px-5 py-2 animate-bounce">
                Go to Reflect 📝
              </button>
            )}
          </div>
        </div>

        {/* 10 Worlds Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 w-full">
          {PRACTICE_WORLDS.map((w, idx) => {
            const unlocked = isWorldUnlocked(worldResults, idx);
            const stars = worldResults[idx];

            return (
              <button
                key={w.id}
                disabled={!unlocked}
                onClick={() => unlocked && onPlay(idx)}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all duration-300 min-h-[164px] ${
                  unlocked
                    ? 'bg-[#1a0a39]/95 border-emerald-400/50 hover:border-emerald-300 hover:scale-[1.02] cursor-pointer shadow-xl'
                    : 'bg-[#140933]/45 border-white/10 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="w-full flex items-center justify-between text-[13px] font-black text-slate-300">
                  <span className="bg-white/10 px-2.5 py-0.5 rounded-md">W{idx + 1}</span>
                  <span className="text-emerald-300 font-mono">{w.range}</span>
                </div>

                <span className="text-4xl my-2 drop-shadow-md">
                  {unlocked ? w.icon : '🔒'}
                </span>

                <div className="flex flex-col items-center">
                  <span className="font-display text-white text-[17px] leading-tight">
                    {w.name}
                  </span>
                  <span className="text-[13px] font-bold text-cyan-300 mt-0.5">
                    {w.modeLabel}
                  </span>
                </div>

                <div className="mt-2">
                  {unlocked ? (
                    stars != null && stars > 0 ? (
                      <span className="text-amber-400 text-base tracking-widest font-black">
                        {'★'.repeat(stars)}
                        {'☆'.repeat(3 - stars)}
                      </span>
                    ) : (
                      <span className="text-emerald-400 text-sm font-900">Play →</span>
                    )
                  ) : (
                    <span className="text-slate-400 text-[13px] font-extrabold">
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

  useEffect(() => {
    if (lives > 0 && qData?.prompt && !submitted) {
      narrateQuestion(qData.prompt, qData.prompt, !muted);
    }
    return () => stopNarration();
  }, [qData.prompt, muted, lives, submitted]);

  useEffect(() => {
    if (lives <= 0) {
      narrateEncouragement(CORE_FEEDBACK_MESSAGES.practice_out_of_hearts, !muted);
    }
  }, [lives, muted]);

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

  useEffect(() => {
    if (isTimed && timeLeft === 0 && !submitted && lives > 0 && !popupState) {
      finalizeAnswer(false, "Time's Up! ");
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

      <div className="w-full max-w-4xl flex flex-col items-center text-center fade-in-up z-20 my-auto gap-3">
        {/* Top Row: Back to Worlds + Mode Pill */}
        <div className="w-full flex items-center justify-between gap-2 px-1">
          <button
            onClick={() => onFinish(worldIndex, null)}
            className="btn-secondary min-h-[40px] px-4 py-1.5 text-sm"
          >
            ← Worlds
          </button>

          <span className="bg-[#1a0a39]/90 border border-cyan-400/45 text-cyan-300 font-display text-sm px-4 py-1.5 rounded-full">
            {world.modeLabel}
          </span>
        </div>

        {/* Main Quiz Card */}
        <div className="w-full bg-[#1b0e43]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center relative gap-3.5">
          {/* Top World Header Pill */}
          <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 text-white font-display text-base sm:text-xl px-6 py-1.5 rounded-full shadow-[0_0_24px_rgba(244,63,94,0.65)] flex items-center gap-2">
            <span>{world.icon}</span>
            <span>{world.name}</span>
          </div>

          {/* Stats Bar */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 px-1 sm:px-8">
            <div className="bg-[#11072d] border border-purple-400/35 rounded-full px-4 py-1.5 flex items-center gap-1.5 shadow-inner">
              <span className="text-amber-400 text-base">⭐</span>
              <span className="font-display text-white text-sm sm:text-base">
                {correctCount * xpReward} XP
              </span>
            </div>

            <div className="flex items-center gap-1.5" aria-label={`${lives} of 3 hearts remaining`}>
              {[1, 2, 3].map((h) => (
                <span key={h} className="text-xl sm:text-2xl drop-shadow-[0_0_12px_rgba(239,68,68,0.7)]">
                  {h <= lives ? '❤️' : '🖤'}
                </span>
              ))}
            </div>

            {isTimed ? (
              <div
                className={`border rounded-full px-4 py-1.5 flex items-center gap-1.5 font-display text-sm sm:text-base ${
                  timeLeft <= 7
                    ? 'bg-rose-950 border-rose-400 text-rose-200 animate-pulse'
                    : 'bg-[#11072d] border-cyan-400/45 text-cyan-300'
                }`}
              >
                <span>⏱️</span>
                <span>{timeLeft}s</span>
              </div>
            ) : (
              <div className="bg-[#11072d] border border-purple-400/35 rounded-full px-4 py-1.5 flex items-center gap-1.5 shadow-inner">
                <span className="text-amber-400 text-base">🔥</span>
                <span className="font-display text-amber-300 text-sm sm:text-base">
                  {streak}x
                </span>
              </div>
            )}
          </div>

          {/* Boss HP or Progress Bar */}
          <div className="w-full">
            <div className="w-full flex items-center justify-between text-supporting text-sm font-800 text-slate-300 px-1 mb-1.5">
              <span>{isBoss ? `👑 Union Boss HP: ${bossHpRemaining}/10` : `Question ${qIndex + 1} of 10`}</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="w-full h-2.5 bg-purple-950/85 rounded-full overflow-hidden border border-purple-400/25">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isBoss
                    ? 'bg-gradient-to-r from-amber-400 to-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.85)]'
                    : 'bg-cyan-400 shadow-[0_0_14px_rgba(56,189,248,0.8)]'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {isGameOver ? (
            <div className="w-full flex flex-col items-center justify-center gap-4 py-6 fade-in-up">
              <span className="text-6xl drop-shadow-lg">🥺</span>
              <h3 className="text-section-heading text-rose-400">Out of Hearts!</h3>
              <p className="text-body text-slate-200 max-w-lg text-center">
                SetBot says: &ldquo;No worries! Review your union rules and try again to master {world.name}!&rdquo;
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
                <button onClick={restartQuiz} className="btn-gold px-6 py-2.5">
                  <span>🔁</span>
                  <span>Retry World</span>
                </button>
                <button onClick={() => onFinish(worldIndex, 0)} className="btn-secondary px-6 py-2.5">
                  <span>🚪</span>
                  <span>Quit World</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-4 mt-2">
              {/* Inner Question Box */}
              <div className="w-full bg-[#11072d] border-2 border-purple-400/35 rounded-3xl p-5 sm:p-6 pt-7 flex flex-col items-center relative shadow-inner">
                <div className="bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-display text-[13.5px] px-5 py-1 rounded-full shadow-[0_0_18px_rgba(250,204,21,0.65)] absolute -top-3.5 tracking-wide">
                  ✦ {qData.tag}
                </div>

                {qData.diagramData && (
                  <div className="my-2">
                    <VennDiagram diagramData={qData.diagramData} width={300} height={165} />
                  </div>
                )}

                <p className="text-question text-white max-w-3xl text-center mt-1">
                  {qData.prompt}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                  <QuestionReplayButton
                    muted={muted}
                    onReplay={() => narrateQuestion(qData.prompt, qData.prompt, true)}
                  />
                  {canUseCardHints && (
                    <button
                      onClick={handleProgressiveHint}
                      className="min-h-[38px] bg-purple-900/75 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-display text-sm px-4 py-1.5 rounded-full cursor-pointer transition"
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
                  <div className="mt-3 flex flex-col gap-2 w-full max-w-xl">
                    {hintsList.slice(0, hintLevel).map((hText, hIdx) => (
                      <div
                        key={hIdx}
                        className="flex items-center justify-between gap-2 text-[14.5px] text-amber-200 font-bold bg-amber-950/70 border border-amber-400/45 px-3.5 py-2 rounded-xl text-left"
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

              {/* Format 1 & 2: MCQ / Venn Pick */}
              {(qData.format === 'mcq' || qData.format === 'venn_pick') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  {qData.options.map((opt, idx) => {
                    let btnStyle =
                      'bg-[#1a0a39]/95 border-2 border-purple-400/35 text-white hover:border-cyan-400 hover:bg-[#261254]';
                    if (submitted) {
                      if (idx === qData.correctIndex) {
                        btnStyle =
                          'bg-emerald-600 text-white border-2 border-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.6)] scale-[1.01]';
                      } else if (idx === selectedIdx) {
                        btnStyle = 'bg-rose-600 text-white border-2 border-rose-300 animate-shake';
                      } else {
                        btnStyle = 'bg-[#140933]/40 border-2 border-white/10 text-slate-400 opacity-45';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={submitted}
                        onClick={() => handleMcqClick(idx)}
                        className={`min-h-[54px] py-3 sm:py-4 px-5 rounded-2xl font-display text-[16px] sm:text-lg transition-all duration-200 cursor-pointer text-center shadow-lg ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Format 3: Multi-Select Element Picker */}
              {qData.format === 'multi_select' && (
                <div className="w-full flex flex-col items-center gap-3.5">
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {qData.choices.map((ch) => {
                      const picked = multiPicked.includes(ch);
                      let cls =
                        'bg-[#1a0a39] border-2 border-purple-400/40 text-white hover:border-cyan-400';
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
                          className={`min-w-[52px] min-h-[48px] px-4 py-2 rounded-xl font-display text-[17px] cursor-pointer transition ${cls}`}
                        >
                          {ch}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    disabled={submitted || multiPicked.length === 0}
                    onClick={handleMultiSubmit}
                    className="btn-gold px-8 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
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
                    className="bg-[#1a0a39] border-2 border-cyan-400/70 rounded-xl px-5 py-2.5 text-white font-display text-lg text-center outline-none focus:border-amber-400 w-44 shadow-inner min-h-[48px]"
                  />
                  <button
                    type="submit"
                    disabled={submitted || numAnswer.trim() === ''}
                    className="btn-gold px-7 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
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
