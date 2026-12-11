import React, { useEffect, useState } from 'react';
import { Check, Home, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import {
  pauseNarration,
  replayNarration,
  resumeNarration,
  subscribeAudioState,
} from '../audio.js';

export function BgSymbols() {
  const symbols = [
    { text: 'A ∪ B', top: '12%', left: '8%', size: '42px' },
    { text: '∈', top: '24%', left: '86%', size: '44px' },
    { text: 'B ∪ A', top: '72%', left: '12%', size: '30px' },
    { text: 'Ø', top: '80%', left: '78%', size: '44px' },
    { text: 'A ⊆ B', top: '45%', left: '90%', size: '28px' },
    { text: '∉', top: '18%', left: '46%', size: '34px' },
    { text: '{1, 2, 3}', top: '62%', left: '52%', size: '28px' },
    { text: '∪', top: '86%', left: '38%', size: '42px' },
  ];

  return (
    <div className="floating-bg-container">
      {symbols.map((s, idx) => (
        <span
          key={idx}
          className="floating-bg-item"
          style={{
            top: s.top,
            left: s.left,
            fontSize: s.size,
            animationDelay: `${idx * 2.2}s`,
          }}
        >
          {s.text}
        </span>
      ))}
    </div>
  );
}

export function TopNav({
  phase,
  completed = {},
  muted,
  onToggleMute,
  onHome,
  onGoPhase,
  slideInfo,
}) {
  const [audioState, setAudioState] = useState({ playing: false, paused: false, muted });

  useEffect(() => subscribeAudioState(setAudioState), []);

  const phases = [
    { num: '01', key: 'wonder', label: 'Wonder', icon: '🔮' },
    { num: '02', key: 'story', label: 'Story', icon: '📖' },
    { num: '03', key: 'simulate', label: 'Simulate', icon: '🧪' },
    { num: '04', key: 'practice', label: 'Practice', icon: '🎮' },
    { num: '05', key: 'reflect', label: 'Reflect', icon: '📝' },
  ];

  return (
    <header className="w-full fixed top-0 left-0 right-0 px-2 sm:px-5 py-2.5 sm:py-3.5 flex flex-col items-center z-50 pointer-events-none">
      <div className="w-full flex items-center justify-between gap-2 pointer-events-none">
        {/* Top Left: Home Button Pill */}
        <button
          onClick={onHome}
          className="pointer-events-auto bg-[#180c3c]/85 hover:bg-[#25145b] border border-white/25 text-white font-display font-800 text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-lg backdrop-blur-md flex items-center gap-1.5 cursor-pointer transition-all duration-200 hover:scale-105 shrink-0"
        >
          <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
          <span className="hidden sm:inline">Home</span>
        </button>

        {/* Top Center: Capsule Progress Bar */}
        <nav className="pointer-events-auto bg-[#160a36]/90 border border-white/20 rounded-full px-2 sm:px-3 py-1 sm:py-1.5 shadow-2xl backdrop-blur-md flex items-center gap-1 sm:gap-2 overflow-x-auto max-w-full">
          {phases.map((p, idx) => {
            const isActive = phase === p.key;
            const isDone = Boolean(completed[p.key]) && !isActive;

            return (
              <React.Fragment key={p.key}>
                {idx > 0 && <span className="w-2 sm:w-4 h-[1.5px] bg-white/25 shrink-0 hidden md:block" />}

                <button
                  onClick={() => onGoPhase(p.key)}
                  className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-full font-display font-800 text-xs sm:text-sm flex items-center gap-1.5 transition-all duration-200 cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#3b1c8c] text-white border-2 border-white shadow-[0_0_16px_rgba(255,255,255,0.45)] scale-105'
                      : isDone
                        ? 'bg-emerald-950/50 text-emerald-200 border border-emerald-400/40 hover:border-emerald-300'
                        : 'bg-transparent text-slate-300 hover:text-white border border-transparent hover:border-white/10'
                  }`}
                >
                  <span
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-xs font-black flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : isDone
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-white/15 text-slate-200'
                    }`}
                  >
                    {isDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : p.num}
                  </span>

                  <span className="text-xs sm:text-sm">{p.icon}</span>
                  <span className="text-xs sm:text-sm tracking-tight hidden sm:inline">{p.label}</span>
                </button>
              </React.Fragment>
            );
          })}

          <span className="w-2 sm:w-3 h-[1.5px] bg-white/25 shrink-0 hidden sm:block" />

          {/* Audio Controls: Mute Toggle + Pause/Resume/Replay */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onToggleMute}
              title={muted ? 'Unmute narration' : 'Mute narration'}
              className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full font-display font-800 text-xs sm:text-sm flex items-center gap-1.5 transition-all duration-200 cursor-pointer border ${
                muted
                  ? 'bg-rose-950/80 border-rose-400/50 text-rose-300'
                  : 'bg-emerald-950/80 border-emerald-400/50 text-emerald-300'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{muted ? 'Muted' : 'Sound'}</span>
            </button>

            {!muted && audioState.playing && (
              <button
                onClick={audioState.paused ? resumeNarration : pauseNarration}
                title={audioState.paused ? 'Resume narration' : 'Pause narration'}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center cursor-pointer transition"
              >
                {audioState.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            )}

            {!muted && (
              <button
                onClick={replayNarration}
                title="Replay narration"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-amber-300 flex items-center justify-center cursor-pointer transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </nav>

        {/* Top Right: Close Button */}
        <button
          onClick={onHome}
          title="Return to Intro"
          className="pointer-events-auto w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#3b82f6] hover:bg-blue-600 text-white font-bold flex items-center justify-center shadow-lg transition-all duration-200 cursor-pointer hover:scale-105 shrink-0"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      {/* Centered Slide Progress Track Bar (Story Phase) */}
      {slideInfo && (
        <div className="pointer-events-auto mt-2.5 w-full max-w-xl flex items-center gap-3 fade-in-up px-3">
          <div className="flex-1 bg-white/15 h-2 rounded-full overflow-hidden shadow-inner border border-white/10">
            <div
              className="bg-amber-400 h-full rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(250,204,21,0.8)]"
              style={{ width: `${(slideInfo.current / slideInfo.total) * 100}%` }}
            />
          </div>
          <span className="font-display font-900 text-xs sm:text-sm text-white shrink-0">
            {slideInfo.current} / {slideInfo.total}
          </span>
        </div>
      )}
    </header>
  );
}
