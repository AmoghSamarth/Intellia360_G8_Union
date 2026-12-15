import React, { useState } from 'react';
import { CORE_FEEDBACK_MESSAGES, SIM_FEEDBACK_MESSAGES } from '../../data/feedbackData.js';
import { STATION_1_ACTIVITIES } from '../../data/simulationData.js';
import { QuestionReplayButton } from '../shared/QuestionReplayButton.jsx';
import {
  areSetsEqual,
  formatRoster,
  intersectSets,
  isPrime,
  unionSets,
} from '../../utils/setOperations.js';
import {
  validateSetBuilderPick,
  validateVennZoneSelection,
} from '../../utils/answerValidation.js';
import { narrateFeedback, narrateHint, stopNarration } from '../../audio.js';

export function Station1Explorer({ actIdx, muted, onCompleteActivity }) {
  // 1A state
  const [setA, setSetA] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [feedback1A, setFeedback1A] = useState(null);
  const [showHint1A, setShowHint1A] = useState(false);

  // 1B state
  const [presetIdx, setPresetIdx] = useState(0);
  const [mergedPresets, setMergedPresets] = useState({});
  const [isMerged, setIsMerged] = useState(false);
  const [showHint1B, setShowHint1B] = useState(false);

  // 1C state
  const [vennMode, setVennMode] = useState('overlapping');
  const [selectedZones, setSelectedZones] = useState([]);
  const [verifiedModes, setVerifiedModes] = useState({});
  const [feedback1C, setFeedback1C] = useState(null);
  const [showHint1C, setShowHint1C] = useState(false);

  // =========================================================================
  // ACTIVITY 1A: SET BUILDER & MEMBERSHIP SCANNER
  // =========================================================================
  if (actIdx === 0) {
    const cfg = STATION_1_ACTIVITIES.act1A;
    const isComplete = areSetsEqual(setA, cfg.expected);

    const handlePick = (candidate) => {
      const res = validateSetBuilderPick(candidate.value, setA, (v) => isPrime(v) && Number(v) < 10);
      if (res.status === 'accepted') {
        const nextSet = [...setA, candidate.value];
        setSetA(nextSet);
        const doneNow = areSetsEqual(nextSet, cfg.expected);
        const msg = doneNow
          ? SIM_FEEDBACK_MESSAGES.sim1a_complete
          : SIM_FEEDBACK_MESSAGES[`sim1a_accept_${candidate.value}`];
        setFeedback1A({ ok: true, msg, category: doneNow ? 'correct' : 'partial' });
        narrateFeedback({
          feedbackText: msg,
          category: doneNow ? 'correct' : 'partial',
          autoplay: !muted,
        });
        if (doneNow) {
          onCompleteActivity('1A');
        }
      } else if (res.status === 'duplicate') {
        const msg = SIM_FEEDBACK_MESSAGES.sim1a_dup_2;
        setFeedback1A({ ok: false, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      } else {
        if (!rejected.includes(candidate.value)) {
          setRejected((prev) => [...prev, candidate.value]);
        }
        const msg = SIM_FEEDBACK_MESSAGES[`sim1a_reject_${candidate.value}`];
        setFeedback1A({ ok: false, msg });
        narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
      }
    };

    const handleDrop = (e) => {
      e.preventDefault();
      const rawId = e.dataTransfer.getData('text/plain');
      const cand = cfg.candidates.find((c) => c.id === rawId);
      if (cand) handlePick(cand);
    };

    return (
      <div className="flex flex-col items-center gap-4 bg-[#23164e]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl justify-between">
        {/* Candidate Chips (Tap or Drag) */}
        <div className="w-full flex flex-col items-center gap-2.5">
          <span className="text-label text-cyan-300">
            Tap or drag numbers into Set A:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {cfg.candidates.map((cand) => {
              const alreadyIn = setA.includes(cand.value) && cand.id !== 'c2_dup';
              return (
                <button
                  key={cand.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', cand.id)}
                  onClick={() => handlePick(cand)}
                  className={`min-h-[46px] min-w-[52px] px-4 py-2 rounded-xl font-display text-lg border-2 transition cursor-grab active:cursor-grabbing ${
                    alreadyIn
                      ? 'bg-emerald-700/65 border-emerald-300 text-emerald-100'
                      : 'bg-[#1a0a39] border-purple-400/45 text-white hover:border-cyan-400 hover:scale-105'
                  }`}
                >
                  {cand.label}
                  {cand.id === 'c2_dup' && (
                    <span className="ml-1.5 text-xs text-amber-300 font-body">(2nd)</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Drop Target Boxes: Set A (∈) vs Rejected (∉) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full items-stretch">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className={`sm:col-span-2 rounded-2xl p-4 border-2 border-dashed flex flex-col items-center justify-center min-h-[112px] transition ${
              isComplete
                ? 'bg-emerald-950/65 border-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.4)]'
                : 'bg-[#160a33]/92 border-cyan-400/60'
            }`}
          >
            <span className="text-label text-cyan-300 mb-1">
              Set A = &#123; Primes &lt; 10 &#125; (∈ A)
            </span>
            <div className="font-display text-2xl sm:text-3xl text-amber-300">
              A = {formatRoster(setA)}
            </div>
            <span className="text-supporting text-[14px] text-slate-300 mt-1">
              {setA.length} / {cfg.expected.length} valid distinct elements
            </span>
          </div>

          <div className="rounded-2xl p-3.5 bg-[#1a0a39]/85 border border-rose-400/40 flex flex-col items-center justify-center min-h-[112px]">
            <span className="text-label text-rose-300 mb-1">Not in A (∉ A)</span>
            <div className="font-display text-xl text-rose-200">
              {rejected.length > 0 ? rejected.join(', ') : '—'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full justify-between">
          <button
            onClick={() => {
              const next = !showHint1A;
              setShowHint1A(next);
              if (next && !muted) narrateHint(cfg.hint, true);
            }}
            className="min-h-[42px] bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer transition"
          >
            💡 Hint
          </button>
          <button
            onClick={() => {
              stopNarration();
              setSetA([]);
              setRejected([]);
              setFeedback1A(null);
            }}
            className="min-h-[42px] bg-white/10 hover:bg-white/20 text-slate-100 font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer transition border border-white/15"
          >
            Reset Set
          </button>
        </div>

        {showHint1A && (
          <div className="p-3 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-[14.5px] font-bold w-full text-left fade-in-up flex items-center justify-between gap-2">
            <span>💡 {cfg.hint}</span>
            <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
          </div>
        )}

        {feedback1A && (
          <div
            className={`p-3.5 rounded-xl text-[14.5px] sm:text-[15.5px] font-900 w-full text-left border fade-in-up flex items-center justify-between gap-2 ${
              feedback1A.ok
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
                : 'bg-rose-950/90 text-rose-300 border-rose-400/60'
            }`}
          >
            <span className="flex-1">{feedback1A.ok ? '🎉 ' : '⚠ '}{feedback1A.msg}</span>
            <QuestionReplayButton
              muted={muted}
              label=""
              onReplay={() =>
                narrateFeedback({
                  feedbackText: feedback1A.msg,
                  category: feedback1A.ok ? 'correct' : 'wrong',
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
  // ACTIVITY 1B: THE UNION MERGER MACHINE
  // =========================================================================
  if (actIdx === 1) {
    const cfg = STATION_1_ACTIVITIES.act1B;
    const preset = cfg.presets[presetIdx];
    const shared = intersectSets(preset.setA, preset.setB);
    const union = unionSets(preset.setA, preset.setB);

    const handleMerge = () => {
      setIsMerged(true);
      const nextMap = { ...mergedPresets, [preset.id]: true };
      setMergedPresets(nextMap);
      onCompleteActivity('1B');
      narrateFeedback({
        feedbackText: SIM_FEEDBACK_MESSAGES.sim1b_merged,
        category: 'correct',
        autoplay: !muted,
      });
    };

    return (
      <div className="flex flex-col items-center gap-4 bg-[#23164e]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl justify-between">
        {/* Preset Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2 w-full">
          {cfg.presets.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => {
                setPresetIdx(idx);
                setIsMerged(false);
              }}
              className={`min-h-[42px] px-4 py-1.5 rounded-xl font-display text-[14.5px] transition cursor-pointer border ${
                idx === presetIdx
                  ? 'bg-cyan-400 text-slate-950 border-white shadow-md'
                  : 'bg-[#1a0a39] text-slate-100 border-purple-400/35 hover:border-cyan-400/60'
              }`}
            >
              {mergedPresets[p.id] ? '✓ ' : ''}
              {p.label}
            </button>
          ))}
        </div>

        {/* Input Trays A and B */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          <div className="bg-[#1a0a39]/90 border-2 border-cyan-400/45 rounded-2xl p-3.5 flex flex-col items-center">
            <span className="text-label text-cyan-300 mb-2">{preset.nameA}</span>
            <div className="flex flex-wrap gap-2 justify-center">
              {preset.setA.map((item) => {
                const isShared = shared.includes(item);
                return (
                  <span
                    key={item}
                    className={`px-3.5 py-1 rounded-full font-display text-[15px] border ${
                      isShared
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                        : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-100'
                    }`}
                  >
                    {item} {isShared ? '★' : ''}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="bg-[#1a0a39]/90 border-2 border-purple-400/45 rounded-2xl p-3.5 flex flex-col items-center">
            <span className="text-label text-purple-300 mb-2">{preset.nameB}</span>
            <div className="flex flex-wrap gap-2 justify-center">
              {preset.setB.map((item) => {
                const isShared = shared.includes(item);
                return (
                  <span
                    key={item}
                    className={`px-3.5 py-1 rounded-full font-display text-[15px] border ${
                      isShared
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                        : 'bg-purple-500/20 border-purple-400/50 text-purple-100'
                    }`}
                  >
                    {item} {isShared ? '★' : ''}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-supporting text-[14.5px] text-amber-200 font-bold">
          ★ Gold tags mark elements present in BOTH sets ({shared.length} shared).
        </p>

        {isMerged ? (
          <div className="w-full bg-cyan-950/90 border-2 border-cyan-400/60 p-4 rounded-2xl flex flex-col items-center gap-2 fade-in-up shadow-xl">
            <span className="text-label text-cyan-300">
              Unified Output Container (Duplicates Fused!)
            </span>
            <div className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-400 to-yellow-300 rounded-full text-center font-display text-slate-950 text-base sm:text-lg shadow-lg">
              A ∪ B = {formatRoster(union)}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14.5px] text-emerald-300 font-extrabold">
                🎉 {shared.length} shared element(s) fused so nothing is listed twice!
              </span>
              <QuestionReplayButton
                muted={muted}
                label=""
                onReplay={() =>
                  narrateFeedback({
                    feedbackText: SIM_FEEDBACK_MESSAGES.sim1b_merged,
                    category: 'correct',
                    autoplay: true,
                  })
                }
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button onClick={handleMerge} className="btn-gold px-7 py-2.5">
              ⚡ Merge into A ∪ B
            </button>
            <button
              onClick={() => {
                const next = !showHint1B;
                setShowHint1B(next);
                if (next && !muted) narrateHint(cfg.hint, true);
              }}
              className="min-h-[44px] bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer"
            >
              💡 Hint
            </button>
          </div>
        )}

        {showHint1B && !isMerged && (
          <div className="p-3 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-[14.5px] font-bold w-full text-left flex items-center justify-between gap-2">
            <span>💡 {cfg.hint}</span>
            <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // ACTIVITY 1C: VENN DIAGRAM REGION ILLUMINATOR
  // =========================================================================
  const cfg = STATION_1_ACTIVITIES.act1C;

  const toggleZone = (zoneId) => {
    setFeedback1C(null);
    setSelectedZones((prev) =>
      prev.includes(zoneId) ? prev.filter((z) => z !== zoneId) : [...prev, zoneId]
    );
  };

  const handleVerify1C = () => {
    const res = validateVennZoneSelection(selectedZones, vennMode);
    if (res.valid) {
      const nextVerified = { ...verifiedModes, [vennMode]: true };
      setVerifiedModes(nextVerified);
      const count = Object.keys(nextVerified).length;
      const msg =
        count === 3
          ? SIM_FEEDBACK_MESSAGES.sim1c_all_done
          : SIM_FEEDBACK_MESSAGES[`sim1c_ok_${vennMode}`];
      setFeedback1C({ ok: true, msg, category: count === 3 ? 'correct' : 'partial' });
      narrateFeedback({
        feedbackText: msg,
        bonusText: count === 3 ? CORE_FEEDBACK_MESSAGES.completion_station_done : null,
        bonusCategory: 'completion',
        category: count === 3 ? 'correct' : 'partial',
        autoplay: !muted,
      });
      if (count === 3) {
        onCompleteActivity('1C');
      }
    } else {
      const msg = res.includesOutside
        ? SIM_FEEDBACK_MESSAGES.sim1c_wrong_outside
        : SIM_FEEDBACK_MESSAGES.sim1c_wrong_missing;
      setFeedback1C({ ok: false, msg });
      narrateFeedback({ feedbackText: msg, category: 'wrong', autoplay: !muted });
    }
  };

  const isZoneOn = (id) => selectedZones.includes(id);

  return (
    <div className="flex flex-col items-center gap-4 bg-[#23164e]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl justify-between">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {cfg.modes.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setVennMode(m.id);
              setSelectedZones([]);
              setFeedback1C(null);
            }}
            className={`min-h-[42px] px-4 py-1.5 rounded-xl font-display text-[14.5px] cursor-pointer transition border ${
              vennMode === m.id
                ? 'bg-cyan-400 text-slate-950 border-white shadow-md'
                : 'bg-[#1a0a39] text-slate-100 border-purple-400/35 hover:border-cyan-400/60'
            }`}
          >
            {verifiedModes[m.id] ? '✓ ' : ''}
            {m.label}
          </button>
        ))}
      </div>

      {/* Clickable Interactive Venn SVG */}
      <div className="flex flex-col items-center gap-2 w-full">
        <svg width="340" height="180" viewBox="0 0 330 175" className="max-w-full h-auto select-none">
          <rect
            x="6"
            y="6"
            width="318"
            height="163"
            rx="18"
            onClick={() => toggleZone('outside')}
            className="cursor-pointer transition-all"
            fill={isZoneOn('outside') ? 'rgba(244, 63, 94, 0.25)' : 'rgba(17, 7, 45, 0.88)'}
            stroke={isZoneOn('outside') ? '#fb7185' : 'rgba(255,255,255,0.24)'}
            strokeWidth="2.5"
          />
          <text x="20" y="25" fill="#94a3b8" fontSize="11.5" fontWeight="900" className="pointer-events-none">
            Outside (U)
          </text>

          {vennMode === 'overlapping' && (
            <g>
              <circle
                cx="125"
                cy="92"
                r="58"
                onClick={() => toggleZone('a_only')}
                className="cursor-pointer"
                fill={isZoneOn('a_only') ? 'rgba(56, 189, 248, 0.48)' : 'rgba(56, 189, 248, 0.1)'}
                stroke="#38bdf8"
                strokeWidth="3"
              />
              <circle
                cx="205"
                cy="92"
                r="58"
                onClick={() => toggleZone('b_only')}
                className="cursor-pointer"
                fill={isZoneOn('b_only') ? 'rgba(192, 132, 252, 0.48)' : 'rgba(192, 132, 252, 0.1)'}
                stroke="#c084fc"
                strokeWidth="3"
              />
              <path
                d="M 165 50 A 58 58 0 0 1 165 134 A 58 58 0 0 1 165 50 Z"
                onClick={() => toggleZone('overlap')}
                className="cursor-pointer"
                fill={isZoneOn('overlap') ? 'rgba(250, 204, 21, 0.65)' : 'rgba(255, 255, 255, 0.08)'}
                stroke="#facc15"
                strokeWidth="2"
              />
              <text x="95" y="96" fill="#fff" fontSize="12.5" fontWeight="900" textAnchor="middle" className="pointer-events-none">A only</text>
              <text x="165" y="96" fill="#fff" fontSize="11.5" fontWeight="900" textAnchor="middle" className="pointer-events-none">Both</text>
              <text x="235" y="96" fill="#fff" fontSize="12.5" fontWeight="900" textAnchor="middle" className="pointer-events-none">B only</text>
            </g>
          )}

          {vennMode === 'disjoint' && (
            <g>
              <circle
                cx="102"
                cy="92"
                r="54"
                onClick={() => toggleZone('a_only')}
                className="cursor-pointer"
                fill={isZoneOn('a_only') ? 'rgba(56, 189, 248, 0.5)' : 'rgba(56, 189, 248, 0.1)'}
                stroke="#38bdf8"
                strokeWidth="3"
              />
              <circle
                cx="228"
                cy="92"
                r="54"
                onClick={() => toggleZone('b_only')}
                className="cursor-pointer"
                fill={isZoneOn('b_only') ? 'rgba(192, 132, 252, 0.5)' : 'rgba(192, 132, 252, 0.1)'}
                stroke="#c084fc"
                strokeWidth="3"
              />
              <text x="102" y="96" fill="#fff" fontSize="13.5" fontWeight="900" textAnchor="middle" className="pointer-events-none">Circle A</text>
              <text x="228" y="96" fill="#fff" fontSize="13.5" fontWeight="900" textAnchor="middle" className="pointer-events-none">Circle B</text>
            </g>
          )}

          {vennMode === 'subset' && (
            <g>
              <circle
                cx="165"
                cy="92"
                r="68"
                onClick={() => toggleZone('b_outer')}
                className="cursor-pointer"
                fill={isZoneOn('b_outer') ? 'rgba(192, 132, 252, 0.45)' : 'rgba(192, 132, 252, 0.1)'}
                stroke="#c084fc"
                strokeWidth="3"
              />
              <circle
                cx="165"
                cy="104"
                r="36"
                onClick={() => toggleZone('a_inner')}
                className="cursor-pointer"
                fill={isZoneOn('a_inner') ? 'rgba(56, 189, 248, 0.65)' : 'rgba(56, 189, 248, 0.15)'}
                stroke="#38bdf8"
                strokeWidth="3"
              />
              <text x="165" y="45" fill="#fff" fontSize="12.5" fontWeight="900" textAnchor="middle" className="pointer-events-none">Outer B</text>
              <text x="165" y="108" fill="#fff" fontSize="12.5" fontWeight="900" textAnchor="middle" className="pointer-events-none">Inner A</text>
            </g>
          )}
        </svg>
        <span className="text-supporting text-[14px] text-slate-300">
          Tap the SVG regions above to shade/unshade ({Object.keys(verifiedModes).length}/3 modes verified)
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button onClick={handleVerify1C} className="btn-gold px-6 py-2">
          Verify Shading ✨
        </button>
        <button
          onClick={() => {
            const next = !showHint1C;
            setShowHint1C(next);
            if (next && !muted) narrateHint(cfg.hint, true);
          }}
          className="min-h-[44px] bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-display text-[14.5px] px-4 py-2 rounded-xl cursor-pointer"
        >
          💡 Hint
        </button>
      </div>

      {showHint1C && (
        <div className="p-3 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-[14.5px] font-bold w-full text-left flex items-center justify-between gap-2">
          <span>💡 {cfg.hint}</span>
          <QuestionReplayButton muted={muted} label="" onReplay={() => narrateHint(cfg.hint, true)} />
        </div>
      )}

      {feedback1C && (
        <div
          className={`p-3.5 rounded-xl text-[14.5px] sm:text-[15.5px] font-900 w-full text-left border fade-in-up flex items-center justify-between gap-2 ${
            feedback1C.ok
              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
              : 'bg-rose-950/90 text-rose-300 border-rose-400/60'
          }`}
        >
          <span className="flex-1">{feedback1C.msg}</span>
          <QuestionReplayButton
            muted={muted}
            label=""
            onReplay={() =>
              narrateFeedback({
                feedbackText: feedback1C.msg,
                category: feedback1C.ok ? 'correct' : 'wrong',
                autoplay: true,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
