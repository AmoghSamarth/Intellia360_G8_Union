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
          className={`rounded-2xl p-3 border-2 flex flex-col items-center justify-start min-h-[108px] transition ${accentClass} ${
            selectedTileId ? 'cursor-pointer ring-2 ring-[#F4C95D]' : ''
          }`}
        >
          <span className="text-[13px] font-900 mb-2 text-center leading-tight">{title}</span>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {zoneItems.map((item) => (
              <button
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation();
                  removeItem(item.id);
                }}
                title="Click to return to dock"
                className={`w-8 h-8 rounded-lg font-display text-sm flex items-center justify-center cursor-pointer transition border ${
                  misplaced.includes(item.id)
                    ? 'bg-[#E87575] text-white border-[#B53B3B] animate-shake'
                    : 'bg-white hover:bg-[#FEF2F2] text-[#30264A] border-[#CBB9F8]'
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
      <div className="flex flex-col items-center gap-3.5 bg-white border border-[#CBB9F8] rounded-2xl p-4 sm:p-5 shadow-soft justify-between">
        {/* Number Tile Dock */}
        <div className="w-full flex flex-col items-center gap-2">
          <span className="text-label text-[#0369A1]">
            {selectedTileId
              ? 'Now tap a Venn box below to place your selected number:'
              : 'Tap or drag each number (1–10) into its Venn region:'}
          </span>
          <div className="flex flex-wrap justify-center gap-2 min-h-[42px]">
            {unplacedItems.length > 0 ? (
              unplacedItems.map((item) => (
                <button
                  key={item.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                  onClick={() =>
                    setSelectedTileId((prev) => (prev === item.id ? null : item.id))
                  }
                  className={`w-10 h-10 rounded-xl font-display text-base transition cursor-grab active:cursor-grabbing border-2 ${
                    selectedTileId === item.id
                      ? 'bg-[#F4C95D] text-[#30264A] border-[#D9A226] scale-105 shadow-sm'
                      : 'bg-[#F7F4FF] text-[#30264A] border-[#DDD1FF] hover:border-[#0EA5E9]'
                  }`}
                >
                  {item.value}
                </button>
              ))
            ) : (
              <span className="text-[14.5px] font-extrabold text-[#21734E]">
                All 10 tiles placed! Tap a placed tile to move it back.
              </span>
            )}
          </div>
        </div>

        {/* 4 Venn Zones */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 w-full">
          <ZoneBox
            zoneId="a_only"
            title="A Only (Even)"
            accentClass="bg-[#F0F9FF] border-[#0EA5E9]/60 text-[#0369A1]"
          />
          <ZoneBox
            zoneId="overlap"
            title="Both (A ∩ B)"
            accentClass="bg-[#FFFBEB] border-[#F4C95D] text-[#9A6B0A]"
          />
          <ZoneBox
            zoneId="b_only"
            title="B Only (×3)"
            accentClass="bg-[#F5F1FF] border-[#7953C7]/50 text-[#5F3BB0]"
          />
          <ZoneBox
            zoneId="outside"
            title="Outside (Neither)"
            accentClass="bg-[#F8FAFC] border-[#CBD5E1] text-[#475569]"
          />
        </div>

        {/* Live Union Strip */}
        <div className="w-full surface-lavender px-4 py-2.5 rounded-xl text-center">
          <span className="text-label text-[#5F3BB0] mr-2">Live A ∪ B:</span>
          <span className="font-display text-base sm:text-lg text-[#30264A]">
            {formatRoster(currentUnionValues)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button onClick={handleCheckSort} className="btn-gold px-6 py-2">
            Check Venn Sort ✨
          </button>
          <button
            onClick={() => {
              const next = !showHint2A;
              setShowHint2A(next);
              if (next && !muted) narrateHint(cfg.hint, true);
            }}
            className="min-h-[42px] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#F4C95D] text-[#30264A] font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer"
          >
            💡 Hint
          </button>
          <button
            onClick={() => {
              stopNarration();
              setPlacements({});
              setSortFeedback(null);
            }}
            className="btn-secondary min-h-[42px] text-[14.5px] px-4 py-2"
          >
            Reset
          </button>
        </div>

        {showHint2A && (
          <div className="p-3 bg-[#FFFBEB] border border-[#F4C95D] text-[#30264A] rounded-xl text-[14.5px] font-bold w-full text-left flex items-center justify-between gap-2">
            <span>💡 {cfg.hint}</span>
            <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
          </div>
        )}
        {sortFeedback && (
          <div
            className={`p-3.5 rounded-xl text-[14.5px] sm:text-[15.5px] font-800 w-full text-left border fade-in-up flex items-center justify-between gap-2 ${
              sortFeedback.ok
                ? 'bg-[#ECFDF5] text-[#21734E] border-[#4CAF82]'
                : 'bg-[#FEF2F2] text-[#B53B3B] border-[#E87575]'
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
      <div className="flex flex-col items-center gap-4 bg-white border border-[#CBB9F8] rounded-2xl p-4 sm:p-5 shadow-soft justify-between">
        {/* Interactive Overlap Toggles */}
        <div className="w-full flex flex-col items-center gap-2">
          <span className="text-label text-[#0369A1]">
            Toggle Shared Students in the Overlap (Both Drama &amp; Band):
          </span>
          <div className="flex flex-wrap justify-center gap-2">
            {cfg.toggleableShared.map((name) => {
              const active = sharedActive.includes(name);
              return (
                <button
                  key={name}
                  onClick={() => toggleMember(name)}
                  className={`min-h-[42px] px-4 py-1.5 rounded-full font-display text-[14.5px] cursor-pointer transition border ${
                    active
                      ? 'bg-[#F4C95D] text-[#30264A] border-[#D9A226] shadow-sm'
                      : 'bg-[#F7F4FF] text-[#665B7D] border-[#DDD1FF] hover:border-[#7953C7]'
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
          <div className="bg-[#FEF2F2] border border-[#E87575]/60 rounded-2xl p-3.5 text-center">
            <span className="text-label text-[#B53B3B]">Naive Sum: n(A) + n(B)</span>
            <div className="font-display text-2xl sm:text-3xl text-[#B53B3B] my-1">
              {setA.length} + {setB.length} = {naiveSum}
            </div>
            <span className="text-supporting text-[14px]">
              Counts {sharedActive.length} overlap member(s) twice!
            </span>
          </div>

          <div className="bg-[#ECFDF5] border border-[#4CAF82]/70 rounded-2xl p-3.5 text-center">
            <span className="text-label text-[#21734E]">True Union: n(A ∪ B)</span>
            <div className="font-display text-2xl sm:text-3xl text-[#21734E] my-1">
              {trueCount} unique students
            </div>
            <span className="text-supporting text-[14px]">
              A ∪ B = {formatRoster(union)}
            </span>
          </div>
        </div>

        {/* Rule Lock-in */}
        <div className="w-full flex flex-col items-center gap-2.5">
          <span className="text-body text-[15.5px] sm:text-base font-800 text-[#30264A]">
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
                className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-[14.5px] cursor-pointer transition border-2 ${
                  ruleChoice === opt.id && opt.id === 'overlap'
                    ? 'bg-[#ECFDF5] text-[#21734E] border-[#4CAF82]'
                    : ruleChoice === opt.id
                      ? 'bg-[#FEF2F2] text-[#B53B3B] border-[#E87575]'
                      : 'bg-[#F7F4FF] text-[#30264A] border-[#DDD1FF] hover:border-[#7953C7]'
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
              className="min-h-[42px] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#F4C95D] text-[#30264A] font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer"
            >
              💡 Hint
            </button>
          </div>
        </div>

        {showHint2B && (
          <div className="p-3 bg-[#FFFBEB] border border-[#F4C95D] text-[#30264A] rounded-xl text-[14.5px] font-bold w-full text-left flex items-center justify-between gap-2">
            <span>💡 {cfg.hint}</span>
            <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
          </div>
        )}
        {feedback2B && (
          <div
            className={`p-3.5 rounded-xl text-[14.5px] sm:text-[15.5px] font-800 w-full text-left border fade-in-up flex items-center justify-between gap-2 ${
              feedback2B.ok
                ? 'bg-[#ECFDF5] text-[#21734E] border-[#4CAF82]'
                : 'bg-[#FEF2F2] text-[#B53B3B] border-[#E87575]'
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
    <div className="flex flex-col items-center gap-3.5 bg-white border border-[#CBB9F8] rounded-2xl p-4 sm:p-5 shadow-soft justify-between">
      <div className="text-[15px] font-800 text-[#5F3BB0] surface-lavender px-4 py-2 rounded-xl">
        P = &#123;2, 4&#125; &nbsp;|&nbsp; Q = &#123;4, 6&#125; &nbsp;|&nbsp; Ø = &#123; &#125;
      </div>

      <div className="flex flex-col gap-3 w-full">
        {cfg.tests.map((t) => {
          const isEvaluated = Boolean(evaluatedTests[t.id]);
          const isVerified = verdicts[t.id] === true;
          return (
            <div
              key={t.id}
              className={`p-3.5 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-2.5 transition ${
                isVerified
                  ? 'bg-[#ECFDF5] border-[#4CAF82]'
                  : 'bg-[#F7F4FF] border-[#DDD1FF]'
              }`}
            >
              <div className="flex flex-col text-center sm:text-left">
                <span className="text-label text-[#0369A1]">{t.label}</span>
                <span className="font-display text-base sm:text-lg text-[#30264A]">
                  {t.exprLeft} &nbsp;?&nbsp; {t.exprRight}
                </span>
                {isEvaluated && (
                  <span className="text-[14px] font-extrabold text-[#B45309] mt-0.5">
                    {formatRoster(t.leftVal)} vs {formatRoster(t.rightVal)}
                  </span>
                )}
              </div>

              {!isEvaluated ? (
                <button
                  onClick={() => evaluateTest(t.id)}
                  className="btn-gold min-h-[40px] px-4 py-1.5 text-[14.5px] shrink-0"
                >
                  ⚡ Evaluate Both
                </button>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                  <button
                    onClick={() => chooseVerdict(t, 'equal')}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl font-display text-[14px] cursor-pointer border ${
                      isVerified
                        ? 'bg-[#4CAF82] text-white border-[#21734E]'
                        : 'bg-white hover:bg-[#ECFDF5] text-[#30264A] border-[#CBB9F8]'
                    }`}
                  >
                    Always Equal (=)
                  </button>
                  <button
                    onClick={() => chooseVerdict(t, 'diff')}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl font-display text-[14px] cursor-pointer bg-white hover:bg-[#FEF2F2] text-[#30264A] border border-[#CBB9F8]"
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
          className="min-h-[40px] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#F4C95D] text-[#30264A] font-display text-[14.5px] px-4 py-1.5 rounded-xl cursor-pointer"
        >
          💡 Hint
        </button>
      </div>

      {showHint2C && (
        <div className="p-3 bg-[#FFFBEB] border border-[#F4C95D] text-[#30264A] rounded-xl text-[14.5px] font-bold w-full text-left flex items-center justify-between gap-2">
          <span>💡 {cfg.hint}</span>
          <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
        </div>
      )}
      {feedback2C && (
        <div
          className={`p-3.5 rounded-xl text-[14.5px] sm:text-[15.5px] font-800 w-full text-left border fade-in-up flex items-center justify-between gap-2 ${
            feedback2C.ok
              ? 'bg-[#ECFDF5] text-[#21734E] border-[#4CAF82]'
              : 'bg-[#FEF2F2] text-[#B53B3B] border-[#E87575]'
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
