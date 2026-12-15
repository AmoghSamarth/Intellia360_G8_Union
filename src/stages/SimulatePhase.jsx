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

export function SimulatePhase({
  muted,
  completedActivities,
  onCompleteActivity,
  onNext,
}) {
  const [station, setStation] = useState(1);
  const [actIdx, setActIdx] = useState(0);
  const [localCompleted, setLocalCompleted] = useState({});
  const [gateWarning, setGateWarning] = useState(null);

  const completed = completedActivities || localCompleted;
  const currentKey = STATION_KEYS[station][actIdx];
  const currentHeader = ACTIVITY_HEADERS[station][actIdx];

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
    if (onCompleteActivity) {
      onCompleteActivity(actKey);
    } else {
      setLocalCompleted((prev) => ({ ...prev, [actKey]: true }));
    }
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
      <div className="w-full max-w-6xl glass-card flex flex-col items-center fade-in-up z-20 my-auto gap-4">
        <div className="w-full flex flex-col items-center">
          <div className="phase-band phase-band--simulate" />
          <div className="flex flex-wrap items-center justify-center gap-3">
            <h2 className="text-main-heading flex items-center gap-2.5">
              <span>🧪</span>
              <span>Simulation Stations</span>
            </h2>
            <span className="bg-[#1a0a39] border border-cyan-400/45 text-cyan-300 text-sm font-black px-3.5 py-1 rounded-full">
              {countCompletedActivities(completed)} / 9 Labs Completed
            </span>
          </div>
        </div>

        {/* Responsive 12-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 w-full items-stretch">
          {/* Left Column: Station Sidebar Tabs + Practice CTA */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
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
                        ? 'border-cyan-400 bg-[#222d5d] text-white shadow-[0_0_22px_rgba(56,189,248,0.38)] cursor-pointer'
                        : unlocked
                          ? 'border-purple-400/35 bg-[#180c3b]/90 text-slate-200 hover:border-cyan-400/60 cursor-pointer'
                          : 'border-white/10 bg-[#140933]/55 text-slate-400 opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0 ${
                          active ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                        }`}
                      >
                        {stationIcons[idx]}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-[16px] sm:text-[17px] leading-tight">
                          {meta.shortTitle}
                        </p>
                        <p className="text-[13px] font-extrabold text-slate-300 mt-0.5">
                          {meta.subtitle} ({doneCnt}/3)
                        </p>
                      </div>
                    </div>
                    <span className="text-lg shrink-0 ml-2">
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
              className={`w-full min-h-[48px] font-display text-base py-3 px-5 rounded-full transition flex items-center justify-center gap-2 ${
                allNineCompleted
                  ? 'btn-gold shadow-[0_0_25px_rgba(250,204,21,0.65)] cursor-pointer'
                  : 'bg-white/10 border-2 border-white/15 text-slate-300 cursor-not-allowed'
              }`}
            >
              <span>
                {allNineCompleted
                  ? 'Go to Practice Phase!'
                  : `Complete All 9 Labs (${countCompletedActivities(completed)}/9)`}
              </span>
              <span>→</span>
            </button>
          </div>

          {/* Right Column: Active Station Workspace */}
          <div className="lg:col-span-8 bg-[#180c3b]/95 border-2 border-purple-400/35 rounded-3xl p-4 sm:p-6 flex flex-col justify-between gap-4 shadow-inner">
            {/* Activity Header + Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/15 pb-3">
              <h3 className="text-card-heading text-cyan-300 flex items-center gap-2">
                <span>{completed[currentKey] ? '✅' : '🧪'}</span>
                <span>{currentHeader.title}</span>
              </h3>
              <div className="flex items-center gap-1.5">
                {STATION_KEYS[station].map((k, i) => {
                  const canJump =
                    i === 0 ||
                    Boolean(completed[STATION_KEYS[station][i - 1]]) ||
                    Boolean(completed[k]);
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
                      className={`min-h-[36px] px-3 py-1 rounded-full font-display text-sm transition ${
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
            <div className="flex items-start justify-between gap-3">
              <p className="text-body text-[16px] sm:text-[17px] text-slate-100 text-left flex-1">
                {currentHeader.desc}
              </p>
              <QuestionReplayButton
                muted={muted}
                onReplay={() => narrateQuestion(simQuestionId, currentHeader.desc, true)}
              />
            </div>

            {gateWarning && (
              <div className="px-4 py-2.5 rounded-xl bg-amber-950/90 border border-amber-400/60 text-amber-200 text-[14.5px] font-extrabold text-center fade-in-up">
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
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/15 pt-3">
              <button
                onClick={prevActivity}
                disabled={station === 1 && actIdx === 0}
                className="btn-secondary text-sm px-5 disabled:opacity-35 disabled:cursor-not-allowed"
              >
                ← Previous Activity
              </button>

              <button
                onClick={nextActivity}
                className={
                  completed[currentKey]
                    ? 'btn-gold text-sm sm:text-base px-6'
                    : 'btn-secondary text-sm px-5'
                }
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
