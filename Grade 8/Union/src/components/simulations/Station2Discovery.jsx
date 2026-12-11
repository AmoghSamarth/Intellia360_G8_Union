import React, { useState } from 'react';
import { CORE_FEEDBACK_MESSAGES, SIM_FEEDBACK_MESSAGES } from '../../data/feedbackData.js';
import { STATION_2_ACTIVITIES } from '../../data/simulationData.js';
import { QuestionReplayButton } from '../shared/QuestionReplayButton.jsx';
import { formatRoster, unionSets } from '../../utils/setOperations.js';
import { validateVennSorting } from '../../utils/answerValidation.js';
import { narrateFeedback, narrateHint, stopNarration } from '../../audio.js';

export function Station2Discovery({ actIdx, muted, onCompleteActivity }) {
  // 2A state
  const [selectedTileId, setSelectedTileId] = useState(null);
  const [placements, setPlacements] = useState({});
  const [sortFeedback, setSortFeedback] = useState(null);
  const [showHint2A, setShowHint2A] = useState(false);

  // 2B state
  const [sharedActive, setSharedActive] = useState(['Sam', 'Priya']);
  const [hasExperimented, setHasExperimented] = useState(false);
  const [ruleChoice, setRuleChoice] = useState(null);
  const [feedback2B, setFeedback2B] = useState(null);
  const [showHint2B, setShowHint2B] = useState(false);

  // 2C state
  const [evaluatedTests, setEvaluatedTests] = useState({});
  const [verdicts, setVerdicts] = useState({});
  const [feedback2C, setFeedback2C] = useState(null);
  const [showHint2C, setShowHint2C] = useState(false);

  // =========================================================================
  // ACTIVITY 2A: INTERACTIVE VENN SORTER
  // =========================================================================
  if (actIdx === 0) {
    const cfg = STATION_2_ACTIVITIES.act2A;
    const inA = (n) => n % 2 === 0;
    const inB = (n) => n % 3 === 0;

    const placedItemsByZone = (zone) =>
      cfg.items.filter((item) => placements[item.id] === zone);

    const unplacedItems = cfg.items.filter((item) => !placements[item.id]);

    const currentUnionValues = cfg.items
      .filter((item) => ['a_only', 'overlap', 'b_only'].includes(placements[item.id]))
      .map((item) => item.value);

    const placeItem = (itemId, zone) => {
      setSortFeedback(null);
      setPlacements((prev) => ({ ...prev, [itemId]: zone }));
      setSelectedTileId(null);
    };

    const removeItem = (itemId) => {
      setSortFeedback(null);
      setPlacements((prev) => {
        const next = { ...prev };
        delete next[itemId];
        return next;
      });
    };

    const handleDropZone = (e, zone) => {
      e.preventDefault();
      const itemId = e.dataTransfer.getData('text/plain') || selectedTileId;
      if (itemId) placeItem(itemId, zone);
    };

    const handleCheckSort = () => {
      const res = validateVennSorting(cfg.items, placements, inA, inB);
      if (!res.allPlaced) {
        const msg = SIM_FEEDBACK_MESSAGES.sim2a_incomplete;
        setSortFeedback({ ok: false, misplaced: [], msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
        return;
      }
      if (res.valid) {
        onCompleteActivity('2A');
        const msg = SIM_FEEDBACK_MESSAGES.sim2a_complete;
        setSortFeedback({ ok: true, misplaced: [], msg });
        narrateFeedback({ feedbackText: msg, category: 'correct', autoplay: !muted });
      } else {
        const msg = `${res.misplacedIds.length} number(s) are in the wrong zone (highlighted red). Ask: even, multiple of 3, both, or neither?`;
        setSortFeedback({ ok: false, misplaced: res.misplacedIds, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      }
    };

    const ZoneBox = ({ zoneId, title, accentClass }) => {
      const zoneItems = placedItemsByZone(zoneId);
      const misplaced = sortFeedback?.misplaced || [];
      return (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDropZone(e, zoneId)}
          onClick={() => selectedTileId && placeItem(selectedTileId, zoneId)}
          className={`rounded-2xl p-2.5 border-2 flex flex-col items-center justify-start min-h-[96px] transition ${accentClass} ${
            selectedTileId ? 'cursor-pointer ring-2 ring-amber-400/70' : ''
          }`}
        >
          <span className="text-[11px] font-black uppercase tracking-wide mb-1.5">{title}</span>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {zoneItems.map((item) => (
              <button
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation();
                  removeItem(item.id);
                }}
                title="Click to return to dock"
                className={`w-7 h-7 rounded-lg font-display font-900 text-xs flex items-center justify-center cursor-pointer transition ${
                  misplaced.includes(item.id)
                    ? 'bg-rose-600 text-white border border-rose-200 animate-shake'
                    : 'bg-white/15 hover:bg-rose-500/50 text-white border border-white/25'
                }`}
              >
                {item.value}
              </button>
            ))}
          </div>
        </div>
      );
    };

    return (
      <div className="flex flex-col items-center gap-2.5 bg-[#1e1342]/95 border-2 border-cyan-400/40 rounded-2xl p-3.5 sm:p-4 shadow-xl flex-1 min-h-0 justify-between overflow-y-auto cosmic-scroll">
        {/* Number Tile Dock */}
        <div className="w-full flex flex-col items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-black text-cyan-300 uppercase">
            {selectedTileId
              ? 'Now tap a Venn box below to place your selected number:'
              : 'Tap or drag each number (1–10) into its Venn region:'}
          </span>
          <div className="flex flex-wrap justify-center gap-1.5 min-h-[34px]">
            {unplacedItems.length > 0 ? (
              unplacedItems.map((item) => (
                <button
                  key={item.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                  onClick={() =>
                    setSelectedTileId((prev) => (prev === item.id ? null : item.id))
                  }
                  className={`w-8 h-8 rounded-lg font-display font-900 text-sm transition cursor-grab active:cursor-grabbing border-2 ${
                    selectedTileId === item.id
                      ? 'bg-amber-400 text-slate-950 border-white scale-110 shadow-md'
                      : 'bg-[#14082c] text-white border-purple-400/40 hover:border-cyan-400'
                  }`}
                >
                  {item.value}
                </button>
              ))
            ) : (
              <span className="text-xs font-extrabold text-emerald-300">
                All 10 tiles placed! Click a placed tile to move it back.
              </span>
            )}
          </div>
        </div>

        {/* 4 Venn Zones */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
          <ZoneBox
            zoneId="a_only"
            title="A Only (Even)"
            accentClass="bg-cyan-950/50 border-cyan-400/60 text-cyan-200"
          />
          <ZoneBox
            zoneId="overlap"
            title="Both (A ∩ B)"
            accentClass="bg-amber-950/45 border-amber-400/70 text-amber-200"
          />
          <ZoneBox
            zoneId="b_only"
            title="B Only (×3)"
            accentClass="bg-purple-950/50 border-purple-400/60 text-purple-200"
          />
          <ZoneBox
            zoneId="outside"
            title="Outside (Neither)"
            accentClass="bg-[#120728]/80 border-white/25 text-slate-300"
          />
        </div>

        {/* Live Union Strip */}
        <div className="w-full bg-[#14082c] border border-cyan-400/35 rounded-xl px-3 py-2 text-center shrink-0">
          <span className="text-xs font-black text-cyan-300 mr-2">Live A ∪ B:</span>
          <span className="font-display font-900 text-sm sm:text-base text-amber-300">
            {formatRoster(currentUnionValues)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
          <button onClick={handleCheckSort} className="btn-gold text-xs sm:text-sm px-6 py-2">
            Check Venn Sort ✨
          </button>
          <button
            onClick={() => {
              const next = !showHint2A;
              setShowHint2A(next);
              if (next && !muted) narrateHint(cfg.hint, true);
            }}
            className="bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-200 font-display font-900 text-xs px-3.5 py-2 rounded-xl cursor-pointer"
          >
            💡 Hint
          </button>
          <button
            onClick={() => {
              stopNarration();
              setPlacements({});
              setSortFeedback(null);
            }}
            className="bg-white/10 hover:bg-white/20 text-slate-200 font-display font-900 text-xs px-3.5 py-2 rounded-xl cursor-pointer"
          >
            Reset
          </button>
        </div>

        {showHint2A && (
          <div className="p-2 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-xs font-bold w-full text-center flex items-center justify-between gap-2">
            <span>💡 {cfg.hint}</span>
            <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
          </div>
        )}
        {sortFeedback && (
          <div
            className={`p-2.5 rounded-xl text-xs sm:text-sm font-900 w-full text-center border fade-in-up flex items-center justify-between gap-2 ${
              sortFeedback.ok
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
                : 'bg-rose-950/90 text-rose-300 border-rose-400/60'
            }`}
          >
            <span className="flex-1">{sortFeedback.msg}</span>
            <QuestionReplayButton
              muted={muted}
              label=""
              onReplay={() =>
                narrateFeedback({
                  feedbackText: sortFeedback.msg,
                  category: sortFeedback.ok ? 'correct' : 'wrong',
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
  // ACTIVITY 2B: THE DOUBLE-COUNT DETECTOR
  // =========================================================================
  if (actIdx === 1) {
    const cfg = STATION_2_ACTIVITIES.act2B;
    const setA = [...cfg.aOnlyBase, ...sharedActive];
    const setB = [...cfg.bOnlyBase, ...sharedActive];
    const union = unionSets(setA, setB);
    const naiveSum = setA.length + setB.length;
    const trueCount = union.length;

    const toggleMember = (name) => {
      setHasExperimented(true);
      setFeedback2B(null);
      setSharedActive((prev) =>
        prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
      );
    };

    const handleLockRule = (choice) => {
      setRuleChoice(choice);
      if (choice === 'overlap') {
        if (!hasExperimented) {
          const msg = SIM_FEEDBACK_MESSAGES.sim2b_need_experiment;
          setFeedback2B({ ok: false, msg });
          narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
          return;
        }
        onCompleteActivity('2B');
        const msg = SIM_FEEDBACK_MESSAGES.sim2b_complete;
        setFeedback2B({ ok: true, msg });
        narrateFeedback({ feedbackText: msg, category: 'correct', autoplay: !muted });
      } else {
        const msg = `Look at the meters: Naive Sum is ${naiveSum}, True Union is ${trueCount}. The difference equals ${sharedActive.length}!`;
        setFeedback2B({ ok: false, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      }
    };

    return (
      <div className="flex flex-col items-center gap-3 bg-[#1e1342]/95 border-2 border-cyan-400/40 rounded-2xl p-4 shadow-xl flex-1 min-h-0 justify-between overflow-y-auto cosmic-scroll">
        {/* Interactive Overlap Toggles */}
        <div className="w-full flex flex-col items-center gap-1.5">
          <span className="text-xs font-black text-cyan-300 uppercase">
            Toggle Shared Students in the Overlap (Both Drama & Band):
          </span>
          <div className="flex flex-wrap justify-center gap-2">
            {cfg.toggleableShared.map((name) => {
              const active = sharedActive.includes(name);
              return (
                <button
                  key={name}
                  onClick={() => toggleMember(name)}
                  className={`px-3.5 py-1.5 rounded-full font-display font-900 text-xs sm:text-sm cursor-pointer transition border-2 ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-white shadow-md'
                      : 'bg-[#14082c] text-slate-300 border-purple-400/30 hover:border-amber-300'
                  }`}
                >
                  {active ? '✓ In Overlap: ' : '+ Add Overlap: '}
                  {name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dual Live Meters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          <div className="bg-[#14082c]/90 border border-rose-400/40 rounded-2xl p-3 text-center">
            <span className="text-[11px] font-black text-rose-300 uppercase">Naive Sum: n(A) + n(B)</span>
            <div className="font-display font-900 text-2xl sm:text-3xl text-rose-300 my-1">
              {setA.length} + {setB.length} = {naiveSum}
            </div>
            <span className="text-[11px] font-bold text-slate-300">
              Counts {sharedActive.length} overlap member(s) twice!
            </span>
          </div>

          <div className="bg-[#14082c]/90 border border-emerald-400/50 rounded-2xl p-3 text-center">
            <span className="text-[11px] font-black text-emerald-300 uppercase">True Union: n(A ∪ B)</span>
            <div className="font-display font-900 text-2xl sm:text-3xl text-amber-300 my-1">
              {trueCount} unique students
            </div>
            <span className="text-[11px] font-bold text-slate-300">
              A ∪ B = {formatRoster(union)}
            </span>
          </div>
        </div>

        {/* Rule Lock-in */}
        <div className="w-full flex flex-col items-center gap-2">
          <span className="text-xs sm:text-sm font-extrabold text-white">
            Lock in the rule: n(A ∪ B) = n(A) + n(B) ...
          </span>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { id: 'overlap', label: 'minus the overlap' },
              { id: 'zero', label: 'minus nothing (always)' },
              { id: 'double', label: 'plus the overlap' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleLockRule(opt.id)}
                className={`px-4 py-2 rounded-xl font-display font-900 text-xs sm:text-sm cursor-pointer transition border-2 ${
                  ruleChoice === opt.id && opt.id === 'overlap'
                    ? 'bg-emerald-600 text-white border-emerald-300'
                    : ruleChoice === opt.id
                      ? 'bg-rose-700 text-white border-rose-300'
                      : 'bg-[#14082c] text-slate-200 border-purple-400/40 hover:border-cyan-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
            <button
              onClick={() => {
                const next = !showHint2B;
                setShowHint2B(next);
                if (next && !muted) narrateHint(cfg.hint, true);
              }}
              className="bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-200 font-display font-900 text-xs px-3.5 py-2 rounded-xl cursor-pointer"
            >
              💡 Hint
            </button>
          </div>
        </div>

        {showHint2B && (
          <div className="p-2 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-xs font-bold w-full text-center flex items-center justify-between gap-2">
            <span>💡 {cfg.hint}</span>
            <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
          </div>
        )}
        {feedback2B && (
          <div
            className={`p-2.5 rounded-xl text-xs sm:text-sm font-900 w-full text-center border fade-in-up flex items-center justify-between gap-2 ${
              feedback2B.ok
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
                : 'bg-rose-950/90 text-rose-300 border-rose-400/60'
            }`}
          >
            <span className="flex-1">{feedback2B.msg}</span>
            <QuestionReplayButton
              muted={muted}
              label=""
              onReplay={() =>
                narrateFeedback({
                  feedbackText: feedback2B.msg,
                  category: feedback2B.ok ? 'correct' : 'wrong',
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
  // ACTIVITY 2C: UNION PROPERTY SANDBOX
  // =========================================================================
  const cfg = STATION_2_ACTIVITIES.act2C;

  const evaluateTest = (id) => {
    setEvaluatedTests((prev) => ({ ...prev, [id]: true }));
  };

  const chooseVerdict = (test, choice) => {
    const isCorrect = choice === 'equal';
    const nextVerdicts = { ...verdicts, [test.id]: isCorrect };
    setVerdicts(nextVerdicts);

    if (!isCorrect) {
      const msg = SIM_FEEDBACK_MESSAGES[`sim2c_wrong_${test.id}`];
      setFeedback2C({ ok: false, msg });
      narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      return;
    }

    const doneCount = cfg.tests.filter((t) => nextVerdicts[t.id] === true).length;
    if (doneCount === 3) {
      onCompleteActivity('2C');
      const msg = SIM_FEEDBACK_MESSAGES.sim2c_complete;
      setFeedback2C({ ok: true, msg });
      narrateFeedback({
        feedbackText: msg,
        bonusText: CORE_FEEDBACK_MESSAGES.completion_station_done,
        bonusCategory: 'completion',
        category: 'correct',
        autoplay: !muted,
      });
    } else {
      const msg = SIM_FEEDBACK_MESSAGES[`sim2c_step_${doneCount}`];
      setFeedback2C({ ok: true, msg });
      narrateFeedback({ feedbackText: msg, category: 'partial', autoplay: !muted });
    }
  };

  return (
    <div className="flex flex-col items-center gap-2.5 bg-[#1e1342]/95 border-2 border-cyan-400/40 rounded-2xl p-3.5 sm:p-4 shadow-xl flex-1 min-h-0 justify-between overflow-y-auto cosmic-scroll">
      <div className="text-xs sm:text-sm font-extrabold text-amber-200 bg-[#14082c] px-4 py-1.5 rounded-xl border border-amber-400/30">
        P = &#123;2, 4&#125; &nbsp;|&nbsp; Q = &#123;4, 6&#125; &nbsp;|&nbsp; Ø = &#123; &#125;
      </div>

      <div className="flex flex-col gap-2.5 w-full">
        {cfg.tests.map((t) => {
          const isEvaluated = Boolean(evaluatedTests[t.id]);
          const isVerified = verdicts[t.id] === true;
          return (
            <div
              key={t.id}
              className={`p-3 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-2 transition ${
                isVerified
                  ? 'bg-emerald-950/40 border-emerald-400/60'
                  : 'bg-[#14082c]/90 border-purple-400/35'
              }`}
            >
              <div className="flex flex-col text-center sm:text-left">
                <span className="text-[11px] font-black text-cyan-300 uppercase">{t.label}</span>
                <span className="font-display font-900 text-sm sm:text-base text-white">
                  {t.exprLeft} &nbsp;?&nbsp; {t.exprRight}
                </span>
                {isEvaluated && (
                  <span className="text-xs font-extrabold text-amber-300 mt-0.5">
                    {formatRoster(t.leftVal)} vs {formatRoster(t.rightVal)}
                  </span>
                )}
              </div>

              {!isEvaluated ? (
                <button
                  onClick={() => evaluateTest(t.id)}
                  className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-900 text-xs sm:text-sm px-4 py-1.5 rounded-xl cursor-pointer transition shrink-0"
                >
                  ⚡ Evaluate Both
                </button>
              ) : (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => chooseVerdict(t, 'equal')}
                    className={`px-3 py-1.5 rounded-xl font-display font-900 text-xs cursor-pointer border ${
                      isVerified
                        ? 'bg-emerald-600 text-white border-emerald-300'
                        : 'bg-white/10 hover:bg-emerald-600/70 text-white border-white/25'
                    }`}
                  >
                    Always Equal (=)
                  </button>
                  <button
                    onClick={() => chooseVerdict(t, 'diff')}
                    className="px-3 py-1.5 rounded-xl font-display font-900 text-xs cursor-pointer bg-white/10 hover:bg-rose-600/70 text-white border border-white/25"
                  >
                    Different (≠)
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-end w-full">
        <button
          onClick={() => {
            const next = !showHint2C;
            setShowHint2C(next);
            if (next && !muted) narrateHint(cfg.hint, true);
          }}
          className="bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-200 font-display font-900 text-xs px-3.5 py-1.5 rounded-xl cursor-pointer"
        >
          💡 Hint
        </button>
      </div>

      {showHint2C && (
        <div className="p-2 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-xs font-bold w-full text-center flex items-center justify-between gap-2">
          <span>💡 {cfg.hint}</span>
          <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
        </div>
      )}
      {feedback2C && (
        <div
          className={`p-2.5 rounded-xl text-xs sm:text-sm font-900 w-full text-center border fade-in-up flex items-center justify-between gap-2 ${
            feedback2C.ok
              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
              : 'bg-rose-950/90 text-rose-300 border-rose-400/60'
          }`}
        >
          <span className="flex-1">{feedback2C.msg}</span>
          <QuestionReplayButton
            muted={muted}
            label=""
            onReplay={() =>
              narrateFeedback({
                feedbackText: feedback2C.msg,
                category: feedback2C.ok ? 'correct' : 'wrong',
                autoplay: true,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
