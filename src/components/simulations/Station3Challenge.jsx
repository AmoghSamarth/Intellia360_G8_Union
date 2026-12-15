import React, { useState } from 'react';
import { SIM_FEEDBACK_MESSAGES } from '../../data/feedbackData.js';
import { STATION_3_ACTIVITIES } from '../../data/simulationData.js';
import { QuestionReplayButton } from '../shared/QuestionReplayButton.jsx';
import { VennDiagram } from '../VennDiagram.jsx';
import { formatRoster } from '../../utils/setOperations.js';
import { validateNumericInput, validateSetChoice } from '../../utils/answerValidation.js';
import { narrateFeedback, narrateHint } from '../../audio.js';

export function Station3Challenge({ actIdx, muted, onCompleteActivity }) {
  // 3A state
  const [selected3A, setSelected3A] = useState([]);
  const [feedback3A, setFeedback3A] = useState(null);
  const [showHint3A, setShowHint3A] = useState(false);

  // 3B state
  const [selected3B, setSelected3B] = useState([]);
  const [feedback3B, setFeedback3B] = useState(null);
  const [showHint3B, setShowHint3B] = useState(false);

  // 3C state
  const [roster3C, setRoster3C] = useState([]);
  const [count3C, setCount3C] = useState('');
  const [decision3C, setDecision3C] = useState(null);
  const [feedback3C, setFeedback3C] = useState(null);
  const [showHint3C, setShowHint3C] = useState(false);

  const toggleItem = (list, setList, val) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  // =========================================================================
  // ACTIVITY 3A: ROSTER RECONSTRUCTION CHALLENGE
  // =========================================================================
  if (actIdx === 0) {
    const cfg = STATION_3_ACTIVITIES.act3A;

    const handleCheck3A = () => {
      const res = validateSetChoice(selected3A, cfg.expected);
      if (res.valid) {
        onCompleteActivity('3A');
        const msg = SIM_FEEDBACK_MESSAGES.sim3a_complete;
        setFeedback3A({ ok: true, msg });
        narrateFeedback({ feedbackText: msg, category: 'correct', autoplay: !muted });
      } else if (res.extra.length > 0) {
        const msg = `Careful! ${res.extra.join(', ')} sit(s) in the outer Universe box outside both circles, so remove them from A ∪ B.`;
        setFeedback3A({ ok: false, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      } else {
        const msg = `You are missing ${res.missing.length} element(s) that sit inside Circle A, the overlap, or Circle B.`;
        setFeedback3A({ ok: false, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      }
    };

    return (
      <div className="flex flex-col items-center gap-4 bg-[#23164e]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl justify-between">
        <div className="flex flex-col md:flex-row items-center justify-center gap-5 w-full">
          <VennDiagram diagramData={{ mode: 'overlapping', ...cfg.venn }} width={300} height={165} />

          <div className="flex flex-col items-center md:items-start gap-2.5">
            <span className="text-label text-cyan-300">Select elements in A ∪ B:</span>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start max-w-xs">
              {cfg.bank.map((letter) => {
                const picked = selected3A.includes(letter);
                return (
                  <button
                    key={letter}
                    onClick={() => {
                      setFeedback3A(null);
                      toggleItem(selected3A, setSelected3A, letter);
                    }}
                    className={`w-11 h-11 rounded-xl font-display text-base cursor-pointer transition border-2 ${
                      picked
                        ? 'bg-amber-400 text-slate-950 border-white shadow-md scale-105'
                        : 'bg-[#1a0a39] text-white border-purple-400/45 hover:border-cyan-400'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
            <div className="text-[15px] font-display text-amber-300 bg-[#1a0a39] px-4 py-2 rounded-xl border border-amber-400/35">
              Your A ∪ B = {formatRoster(selected3A)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button onClick={handleCheck3A} className="btn-gold px-7 py-2">
            Check Answer ✨
          </button>
          <button
            onClick={() => {
              const next = !showHint3A;
              setShowHint3A(next);
              if (next && !muted) narrateHint(cfg.hint, true);
            }}
            className="min-h-[42px] bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer"
          >
            💡 Hint
          </button>
        </div>

        {showHint3A && (
          <div className="p-3 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-[14.5px] font-bold w-full text-left flex items-center justify-between gap-2">
            <span>💡 {cfg.hint}</span>
            <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
          </div>
        )}
        {feedback3A && (
          <div
            className={`p-3.5 rounded-xl text-[14.5px] sm:text-[15.5px] font-900 w-full text-left border fade-in-up flex items-center justify-between gap-2 ${
              feedback3A.ok
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
                : 'bg-rose-950/90 text-rose-300 border-rose-400/60'
            }`}
          >
            <span className="flex-1">{feedback3A.msg}</span>
            <QuestionReplayButton
              muted={muted}
              label=""
              onReplay={() =>
                narrateFeedback({
                  feedbackText: feedback3A.msg,
                  category: feedback3A.ok ? 'correct' : 'wrong',
                  autoplay: true,
                })
              }
            />
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // ACTIVITY 3B: REVERSE-ENGINEER SET B
  // =========================================================================
  if (actIdx === 1) {
    const cfg = STATION_3_ACTIVITIES.act3B;

    const handleCheck3B = () => {
      const res = validateSetChoice(selected3B, cfg.expectedB);
      if (res.valid) {
        onCompleteActivity('3B');
        const msg = SIM_FEEDBACK_MESSAGES.sim3b_complete;
        setFeedback3B({ ok: true, msg });
        narrateFeedback({ feedbackText: msg, category: 'correct', autoplay: !muted });
      } else if (selected3B.some((n) => cfg.setA.includes(n))) {
        const msg = SIM_FEEDBACK_MESSAGES.sim3b_wrong_disjoint;
        setFeedback3B({ ok: false, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      } else if (selected3B.includes(12)) {
        const msg = SIM_FEEDBACK_MESSAGES.sim3b_wrong_outside;
        setFeedback3B({ ok: false, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      } else {
        const msg = SIM_FEEDBACK_MESSAGES.sim3b_wrong_missing;
        setFeedback3B({ ok: false, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      }
    };

    return (
      <div className="flex flex-col items-center gap-4 bg-[#23164e]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl justify-between">
        <div className="w-full bg-[#1a0a39]/90 border border-purple-400/35 rounded-2xl p-4 flex flex-col items-center gap-2 text-center">
          <span className="px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[13.5px] font-black">
            Constraint: A and B are Disjoint (No Overlap)
          </span>
          <div className="font-display text-base sm:text-xl text-white mt-1 flex flex-wrap justify-center gap-x-2 gap-y-1">
            <span className="text-cyan-300">A = {formatRoster(cfg.setA)}</span>
            <span className="text-amber-300">∪</span>
            <span className="text-purple-300">B = {formatRoster(selected3B, '{ ? }')}</span>
            <span>=</span>
            <span className="text-emerald-300">{formatRoster(cfg.unionAB)}</span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2.5">
          <span className="text-label text-cyan-300">
            Select the exact elements of Set B:
          </span>
          <div className="flex flex-wrap justify-center gap-2.5">
            {cfg.candidates.map((num) => {
              const picked = selected3B.includes(num);
              return (
                <button
                  key={num}
                  onClick={() => {
                    setFeedback3B(null);
                    toggleItem(selected3B, setSelected3B, num);
                  }}
                  className={`w-12 h-12 rounded-xl font-display text-lg cursor-pointer transition border-2 ${
                    picked
                      ? 'bg-purple-500 text-white border-white shadow-md scale-105'
                      : 'bg-[#1a0a39] text-white border-purple-400/45 hover:border-cyan-400'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button onClick={handleCheck3B} className="btn-gold px-7 py-2">
            Check Answer ✨
          </button>
          <button
            onClick={() => {
              const next = !showHint3B;
              setShowHint3B(next);
              if (next && !muted) narrateHint(cfg.hint, true);
            }}
            className="min-h-[42px] bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer"
          >
            💡 Hint
          </button>
        </div>

        {showHint3B && (
          <div className="p-3 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-[14.5px] font-bold w-full text-left flex items-center justify-between gap-2">
            <span>💡 {cfg.hint}</span>
            <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
          </div>
        )}
        {feedback3B && (
          <div
            className={`p-3.5 rounded-xl text-[14.5px] sm:text-[15.5px] font-900 w-full text-left border fade-in-up flex items-center justify-between gap-2 ${
              feedback3B.ok
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
                : 'bg-rose-950/90 text-rose-300 border-rose-400/60'
            }`}
          >
            <span className="flex-1">{feedback3B.msg}</span>
            <QuestionReplayButton
              muted={muted}
              label=""
              onReplay={() =>
                narrateFeedback({
                  feedbackText: feedback3B.msg,
                  category: feedback3B.ok ? 'correct' : 'wrong',
                  autoplay: true,
                })
              }
            />
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // ACTIVITY 3C: REAL-WORLD UNION CAPACITY PLANNER
  // =========================================================================
  const cfg = STATION_3_ACTIVITIES.act3C;

  const handleVerify3C = () => {
    const rosterCheck = validateSetChoice(roster3C, cfg.expectedRoster);
    const numCheck = validateNumericInput(count3C, cfg.expectedCount);

    if (rosterCheck.valid && numCheck.valid && decision3C === cfg.expectedDecision) {
      onCompleteActivity('3C');
      const msg = SIM_FEEDBACK_MESSAGES.sim3c_complete;
      setFeedback3C({ ok: true, msg });
      narrateFeedback({ feedbackText: msg, category: 'correct', autoplay: !muted });
    } else if (rosterCheck.valid && (numCheck.isEmpty || decision3C == null)) {
      const msg = SIM_FEEDBACK_MESSAGES.sim3c_roster_partial;
      setFeedback3C({ ok: true, msg });
      narrateFeedback({ feedbackText: msg, category: 'partial', autoplay: !muted });
    } else if (!rosterCheck.valid) {
      const msg = rosterCheck.extra.includes('Kai')
        ? SIM_FEEDBACK_MESSAGES.sim3c_wrong_kai
        : SIM_FEEDBACK_MESSAGES.sim3c_wrong_roster;
      setFeedback3C({ ok: false, msg });
      narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
    } else if (!numCheck.valid) {
      const msg =
        Number(count3C) === 8
          ? SIM_FEEDBACK_MESSAGES.sim3c_wrong_double
          : SIM_FEEDBACK_MESSAGES.sim3c_wrong_count;
      setFeedback3C({ ok: false, msg });
      narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
    } else {
      const msg = SIM_FEEDBACK_MESSAGES.sim3c_wrong_limit;
      setFeedback3C({ ok: false, msg });
      narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
    }
  };

  return (
    <div className="flex flex-col items-center gap-3.5 bg-[#23164e]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl justify-between">
      {/* Group Rosters & Room Meter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full text-center text-[14px] font-extrabold">
        <div className="bg-[#1a0a39] border border-cyan-400/40 rounded-xl p-2.5">
          <span className="text-cyan-300 block text-[13px] mb-0.5">Group A</span>
          {formatRoster(cfg.groupA)}
        </div>
        <div className="bg-[#1a0a39] border border-purple-400/40 rounded-xl p-2.5">
          <span className="text-purple-300 block text-[13px] mb-0.5">Group B</span>
          {formatRoster(cfg.groupB)}
        </div>
        <div className="bg-[#1a0a39] border border-amber-400/40 rounded-xl p-2.5">
          <span className="text-amber-300 block text-[13px] mb-0.5">Room Capacity</span>
          Max {cfg.roomCapacity} seats ({roster3C.length}/{cfg.roomCapacity} selected)
        </div>
      </div>

      {/* Step 1: Select Roster */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-label text-cyan-300">
          Step 1: Select unique students in A ∪ B
        </span>
        <div className="flex flex-wrap justify-center gap-2">
          {cfg.allCandidates.map((name) => {
            const picked = roster3C.includes(name);
            return (
              <button
                key={name}
                onClick={() => {
                  setFeedback3C(null);
                  toggleItem(roster3C, setRoster3C, name);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full font-display text-[14.5px] cursor-pointer transition border ${
                  picked
                    ? 'bg-emerald-500 text-slate-950 border-white shadow-sm'
                    : 'bg-[#1a0a39] text-slate-100 border-purple-400/45 hover:border-cyan-400'
                }`}
              >
                {picked ? '✓ ' : ''}
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2 & 3: Numeric Count + Capacity Decision */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
        <input
          type="number"
          min="0"
          max="20"
          placeholder="Unique count"
          value={count3C}
          onChange={(e) => {
            setFeedback3C(null);
            setCount3C(e.target.value);
          }}
          className="min-h-[42px] bg-[#1a0a39] border-2 border-cyan-400/60 rounded-xl px-3.5 py-1.5 text-white font-display text-[15px] text-center outline-none focus:border-amber-400 w-36"
        />

        <button
          onClick={() => {
            setFeedback3C(null);
            setDecision3C('fits');
          }}
          className={`min-h-[42px] px-4 py-1.5 rounded-xl font-display text-[14.5px] cursor-pointer border ${
            decision3C === 'fits'
              ? 'bg-emerald-600 text-white border-emerald-300'
              : 'bg-[#1a0a39] text-slate-100 border-white/25'
          }`}
        >
          Fits (≤ 7)
        </button>

        <button
          onClick={() => {
            setFeedback3C(null);
            setDecision3C('over');
          }}
          className={`min-h-[42px] px-4 py-1.5 rounded-xl font-display text-[14.5px] cursor-pointer border ${
            decision3C === 'over'
              ? 'bg-rose-600 text-white border-rose-300'
              : 'bg-[#1a0a39] text-slate-100 border-white/25'
          }`}
        >
          Too Many (&gt; 7)
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button onClick={handleVerify3C} className="btn-gold px-6 py-2">
          Verify Plan ✨
        </button>
        <button
          onClick={() => {
            const next = !showHint3C;
            setShowHint3C(next);
            if (next && !muted) narrateHint(cfg.hint, true);
          }}
          className="min-h-[42px] bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer"
        >
          💡 Hint
        </button>
      </div>

      {showHint3C && (
        <div className="p-3 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-[14.5px] font-bold w-full text-left flex items-center justify-between gap-2">
          <span>💡 {cfg.hint}</span>
          <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
        </div>
      )}
      {feedback3C && (
        <div
          className={`p-3.5 rounded-xl text-[14.5px] sm:text-[15.5px] font-900 w-full text-left border fade-in-up flex items-center justify-between gap-2 ${
            feedback3C.ok
              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
              : 'bg-rose-950/90 text-rose-300 border-rose-400/60'
          }`}
        >
          <span className="flex-1">{feedback3C.msg}</span>
          <QuestionReplayButton
            muted={muted}
            label=""
            onReplay={() =>
              narrateFeedback({
                feedbackText: feedback3C.msg,
                category: feedback3C.ok ? 'correct' : 'wrong',
                autoplay: true,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
