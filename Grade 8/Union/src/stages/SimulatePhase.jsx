import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import {
  STATION_1_ACTIVITIES,
  STATION_2_ACTIVITIES,
  STATION_3_ACTIVITIES,
  STATION_META,
} from '../data/simulationData.js';
import { Station1Explorer } from '../components/simulations/Station1Explorer.jsx';
import { Station2Discovery } from '../components/simulations/Station2Discovery.jsx';
import { Station3Challenge } from '../components/simulations/Station3Challenge.jsx';
import { narrateQuestion, stopNarration } from '../audio.js';
import { countCompletedActivities } from '../utils/progressManager.js';

const STATION_KEYS = {
  1: ['1A', '1B', '1C'],
  2: ['2A', '2B', '2C'],
  3: ['3A', '3B', '3C'],
};

const ACTIVITY_HEADERS = {
  1: [STATION_1_ACTIVITIES.act1A, STATION_1_ACTIVITIES.act1B, STATION_1_ACTIVITIES.act1C],
  2: [STATION_2_ACTIVITIES.act2A, STATION_2_ACTIVITIES.act2B, STATION_2_ACTIVITIES.act2C],
  3: [STATION_3_ACTIVITIES.act3A, STATION_3_ACTIVITIES.act3B, STATION_3_ACTIVITIES.act3C],
};

export function SimulatePhase({ muted, onNext }) {
  const [station, setStation] = useState(1);
  const [actIdx, setActIdx] = useState(0);
  const [completed, setCompleted] = useState({});
  const [gateWarning, setGateWarning] = useState(null);

  const currentKey = STATION_KEYS[station][actIdx];
  const currentHeader = ACTIVITY_HEADERS[station][actIdx];
  const currentMeta = STATION_META[station - 1];

  const stationDoneCount = (sNum) =>
    STATION_KEYS[sNum].filter((k) => Boolean(completed[k])).length;

  const isStationUnlocked = (sNum) => {
    if (sNum === 1) return true;
    return stationDoneCount(sNum - 1) === 3;
  };

  const allNineCompleted = countCompletedActivities(completed) === 9;

  const simQuestionId = `sim_${currentKey.toLowerCase()}`;

  useEffect(() => {
    narrateQuestion(simQuestionId, currentHeader.desc, !muted);
    return () => stopNarration();
  }, [simQuestionId, currentHeader.desc, muted]);

  const markComplete = (actKey) => {
    setGateWarning(null);
    setCompleted((prev) => ({ ...prev, [actKey]: true }));
  };

  const handleSelectStation = (sNum) => {
    if (!isStationUnlocked(sNum)) {
      setGateWarning(`Complete all 3 activities in Station ${sNum - 1} to unlock Station ${sNum}!`);
      return;
    }
    setGateWarning(null);
    setStation(sNum);
    setActIdx(0);
  };

  const nextActivity = () => {
    if (!completed[currentKey]) {
      setGateWarning('Complete the current interactive activity first before advancing!');
      return;
    }
    setGateWarning(null);
    if (actIdx < 2) {
      setActIdx((i) => i + 1);
    } else if (station < 3) {
      setStation((s) => s + 1);
      setActIdx(0);
    } else {
      onNext();
    }
  };

  const prevActivity = () => {
    setGateWarning(null);
    if (actIdx > 0) {
      setActIdx((i) => i - 1);
    } else if (station > 1) {
      setStation((s) => s - 1);
      setActIdx(2);
    }
  };

  const stationIcons = ['🧩', '🔬', '🏆'];

  return (
    <PhaseShell>
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-hidden">
        <div className="phase-band phase-band--simulate mb-2 shrink-0" />

        <div className="flex flex-wrap items-center justify-center gap-3 mb-3 shrink-0">
          <h2 className="font-display font-900 text-xl sm:text-3xl text-white flex items-center gap-2.5">
            <span className="text-2xl sm:text-3xl">🧪</span>
            <span>Simulation Stations</span>
          </h2>
          <span className="bg-[#14082c] border border-cyan-400/40 text-cyan-300 text-xs font-black px-3 py-1 rounded-full">
            {countCompletedActivities(completed)} / 9 Labs Completed
          </span>
        </div>

        {/* 12-Column Layout Matching Reference */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 w-full items-stretch flex-1 min-h-0 overflow-hidden">
          {/* Left Column: Station Sidebar Tabs + Practice CTA */}
          <div className="md:col-span-4 flex flex-col justify-between gap-2.5 shrink-0">
            <div className="flex flex-col gap-2.5">
              {STATION_META.map((meta, idx) => {
                const sNum = meta.id;
                const unlocked = isStationUnlocked(sNum);
                const doneCnt = stationDoneCount(sNum);
                const active = station === sNum;

                return (
                  <button
                    key={sNum}
                    onClick={() => handleSelectStation(sNum)}
                    className={`p-3.5 sm:p-4 rounded-2xl border-2 flex items-center justify-between text-left transition-all duration-200 ${
                      active
                        ? 'border-cyan-400 bg-[#1e2852] text-white shadow-[0_0_22px_rgba(56,189,248,0.4)] scale-[1.01] cursor-pointer'
                        : unlocked
                          ? 'border-purple-500/35 bg-[#13082b]/85 text-slate-200 hover:border-cyan-400/60 cursor-pointer'
                          : 'border-white/10 bg-[#100724]/50 text-slate-400 opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0 ${
                          active ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                        }`}
                      >
                        {stationIcons[idx]}
                      </div>
                      <div>
                        <p className="font-display font-900 text-sm sm:text-base leading-tight">
                          {meta.shortTitle}
                        </p>
                        <p className="text-[11px] sm:text-xs font-extrabold text-slate-300 mt-0.5">
                          {meta.subtitle} ({doneCnt}/3)
                        </p>
                      </div>
                    </div>
                    <span className="text-base shrink-0">
                      {doneCnt === 3 ? '✅' : unlocked ? '🔓' : '🔒'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                if (!allNineCompleted) {
                  setGateWarning('Finish all 9 simulation activities (3 per station) to unlock Practice Phase!');
                  return;
                }
                onNext();
              }}
              className={`font-display font-900 text-sm sm:text-base py-3.5 px-5 rounded-full transition w-full flex items-center justify-center gap-2 shrink-0 ${
                allNineCompleted
                  ? 'btn-gold shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 cursor-pointer'
                  : 'bg-white/10 border-2 border-white/15 text-slate-300 cursor-not-allowed'
              }`}
            >
              <span>{allNineCompleted ? 'Go to Practice Phase!' : `Complete All 9 Labs (${countCompletedActivities(completed)}/9)`}</span>
              <span>→</span>
            </button>
          </div>

          {/* Right Column: Active Station Workspace */}
          <div className="md:col-span-8 bg-[#13092e]/95 border-2 border-purple-400/35 rounded-3xl p-4 sm:p-5 flex flex-col justify-between shadow-inner flex-1 min-h-0 overflow-hidden">
            {/* Activity Header + Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5 mb-2.5 shrink-0">
              <h3 className="font-display font-900 text-lg sm:text-2xl text-cyan-300 flex items-center gap-2">
                <span>{completed[currentKey] ? '✅' : '🧪'}</span>
                <span>{currentHeader.title}</span>
              </h3>
              <div className="flex items-center gap-1.5">
                {STATION_KEYS[station].map((k, i) => {
                  const canJump = i === 0 || Boolean(completed[STATION_KEYS[station][i - 1]]) || Boolean(completed[k]);
                  return (
                    <button
                      key={k}
                      onClick={() => {
                        if (!canJump) {
                          setGateWarning(`Complete Activity ${i} in this station first!`);
                          return;
                        }
                        setGateWarning(null);
                        setActIdx(i);
                      }}
                      className={`px-2.5 py-1 rounded-full font-display font-900 text-xs transition ${
                        actIdx === i
                          ? 'bg-cyan-400 text-slate-950'
                          : completed[k]
                            ? 'bg-emerald-800/80 text-emerald-200 cursor-pointer'
                            : canJump
                              ? 'bg-white/10 text-slate-200 cursor-pointer'
                              : 'bg-white/5 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {completed[k] ? '✓ ' : ''}A{i + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instructions + Replay */}
            <div className="flex items-start justify-between gap-3 mb-2.5 shrink-0">
              <p className="text-slate-100 text-xs sm:text-base leading-snug font-extrabold text-left flex-1">
                {currentHeader.desc}
              </p>
              <QuestionReplayButton
                muted={muted}
                onReplay={() => narrateQuestion(simQuestionId, currentHeader.desc, true)}
              />
            </div>

            {gateWarning && (
              <div className="mb-2 px-3 py-2 rounded-xl bg-amber-950/90 border border-amber-400/60 text-amber-200 text-xs sm:text-sm font-extrabold text-center fade-in-up shrink-0">
                🔒 {gateWarning}
              </div>
            )}

            {/* Station Interactive Canvas */}
            {station === 1 && (
              <Station1Explorer actIdx={actIdx} muted={muted} onCompleteActivity={markComplete} />
            )}
            {station === 2 && (
              <Station2Discovery actIdx={actIdx} muted={muted} onCompleteActivity={markComplete} />
            )}
            {station === 3 && (
              <Station3Challenge actIdx={actIdx} muted={muted} onCompleteActivity={markComplete} />
            )}

            {/* Bottom Activity Step Buttons */}
            <div className="flex items-center justify-between border-t border-white/15 pt-3 mt-2.5 shrink-0">
              <button
                onClick={prevActivity}
                disabled={station === 1 && actIdx === 0}
                className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border-2 border-white/25 text-white font-display font-900 text-xs sm:text-sm px-4 sm:px-6 py-2 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
              >
                ← Previous Activity
              </button>

              <button
                onClick={nextActivity}
                className={`font-display font-900 text-xs sm:text-sm px-5 sm:px-7 py-2 rounded-full flex items-center gap-2 transition cursor-pointer ${
                  completed[currentKey]
                    ? 'btn-gold shadow-lg hover:scale-105'
                    : 'bg-white/10 border border-white/25 text-slate-200 hover:border-amber-300'
                }`}
              >
                <span>
                  {station === 3 && actIdx === 2 ? 'Go to Practice Phase' : 'Next Activity'}
                </span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </PhaseShell>
  );
}
