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
    <div className="floating-bg-container" aria-hidden="true">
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
  sectionStatuses = {},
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
    <header className="w-full fixed top-0 left-0 right-0 px-1 sm:px-4 py-2 sm:py-3 flex flex-col items-center z-50 pointer-events-none">
      <div className="w-full max-w-7xl flex items-center justify-between gap-1 sm:gap-2.5 pointer-events-none">
        {/* Top Left: Home Button Pill */}
        <button
          onClick={onHome}
          aria-label="Home"
          className="pointer-events-auto w-7 h-7 sm:w-auto sm:min-h-[38px] bg-[#1d0f49]/90 hover:bg-[#2a1765] border border-white/25 text-white font-display text-[13.5px] sm:text-sm sm:px-3.5 sm:py-1.5 rounded-full shadow-lg backdrop-blur-md flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-200 hover:scale-105 shrink-0"
        >
          <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
          <span className="hidden lg:inline">Home</span>
        </button>

        {/* Top Center: Capsule Progress Bar */}
        <nav
          aria-label="Learning phases"
          className="pointer-events-auto bg-[#1b0e43]/92 border border-white/22 rounded-full px-1 sm:px-2.5 py-0.5 sm:py-1.5 shadow-2xl backdrop-blur-md flex items-center gap-0.5 sm:gap-1.5 shrink-0"
        >
          {phases.map((p, idx) => {
            const status = sectionStatuses[p.key] || 'not_started';
            const isActive = phase === p.key;
            const isCompleted = status === 'completed';
            const isInProgress = status === 'in_progress';

            let pillStyle =
              'bg-transparent text-slate-300 hover:text-white border border-transparent hover:border-white/15';
            if (isActive) {
              pillStyle =
                'bg-[#401f99] text-white border-2 border-white shadow-[0_0_16px_rgba(255,255,255,0.4)] scale-[1.03]';
            } else if (isCompleted) {
              pillStyle =
                'bg-emerald-950/60 text-emerald-200 border border-emerald-400/50 hover:border-emerald-300';
            } else if (isInProgress) {
              pillStyle =
                'bg-[#2b1768]/85 text-purple-100 border border-purple-300/45 hover:border-purple-200';
            }

            let badgeStyle = 'bg-white/15 text-slate-200';
            if (isCompleted) {
              badgeStyle = 'bg-emerald-500 text-slate-950 shadow-sm';
            } else if (isActive) {
              badgeStyle = 'bg-amber-400 text-slate-950 shadow-sm';
            } else if (isInProgress) {
              badgeStyle = 'bg-purple-400/30 text-amber-200 border border-amber-300/60';
            }

            const statusLabel =
              isCompleted
                ? `${p.label} (Completed)`
                : isInProgress
                  ? `${p.label} (In Progress)`
                  : `${p.label} (Not Started)`;

            return (
              <React.Fragment key={p.key}>
                {idx > 0 && (
                  <span className="w-2.5 h-[1.5px] bg-white/25 shrink-0 hidden xl:block" />
                )}

                <button
                  onClick={() => onGoPhase(p.key)}
                  title={statusLabel}
                  aria-label={statusLabel}
                  data-status={status}
                  data-active={isActive ? 'true' : 'false'}
                  className={`min-w-[26px] min-h-[28px] sm:min-h-[36px] px-1 sm:px-2.5 py-1 rounded-full font-display text-[13px] sm:text-sm flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer shrink-0 relative ${pillStyle}`}
                >
                  <span
                    className={`hidden lg:flex w-5 h-5 rounded-full text-[11px] font-900 font-body items-center justify-center shrink-0 ${badgeStyle}`}
                  >
                    {isCompleted ? <Check className="w-3 h-3 stroke-[3]" /> : p.num}
                  </span>

                  <span className="text-xs sm:text-sm leading-none">{p.icon}</span>
                  <span className="hidden sm:inline tracking-tight">{p.label}</span>

                  {/* Subtle mobile-visible status indicator without green tick unless truly completed */}
                  {isCompleted && (
                    <span className="lg:hidden w-3.5 h-3.5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                    </span>
                  )}
                  {!isCompleted && isInProgress && (
                    <span
                      aria-hidden="true"
                      className="lg:hidden w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0"
                    />
                  )}
                </button>
              </React.Fragment>
            );
          })}

          <span className="w-[1.5px] h-4 sm:h-5 bg-white/25 mx-0.5 shrink-0" />

          {/* Audio Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              onClick={onToggleMute}
              title={muted ? 'Unmute narration' : 'Mute narration'}
              aria-label={muted ? 'Unmute narration' : 'Mute narration'}
              className={`min-w-[26px] min-h-[28px] sm:min-h-[36px] px-1 sm:px-2.5 py-1 rounded-full font-display text-[13px] sm:text-sm flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer border ${
                muted
                  ? 'bg-rose-950/85 border-rose-400/55 text-rose-300'
                  : 'bg-emerald-950/85 border-emerald-400/55 text-emerald-300'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              <span className="hidden lg:inline">{muted ? 'Muted' : 'Sound'}</span>
            </button>

            {!muted && audioState.playing && (
              <button
                onClick={audioState.paused ? resumeNarration : pauseNarration}
                title={audioState.paused ? 'Resume narration' : 'Pause narration'}
                aria-label={audioState.paused ? 'Resume narration' : 'Pause narration'}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center cursor-pointer transition"
              >
                {audioState.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            )}

            {!muted && (
              <button
                onClick={replayNarration}
                title="Replay narration"
                aria-label="Replay narration"
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-amber-300 flex items-center justify-center cursor-pointer transition"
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
          aria-label="Return to Intro"
          className="pointer-events-auto w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-[#3b82f6] hover:bg-blue-500 text-white font-bold flex items-center justify-center shadow-lg transition-all duration-200 cursor-pointer hover:scale-105 shrink-0"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>

      {/* Centered Slide Progress Track Bar (Story Phase) */}
      {slideInfo && (
        <div className="pointer-events-auto mt-2 w-full max-w-xl flex items-center gap-3 fade-in-up px-3">
          <div className="flex-1 bg-white/15 h-2 rounded-full overflow-hidden shadow-inner border border-white/10">
            <div
              className="bg-amber-400 h-full rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(250,204,21,0.8)]"
              style={{ width: `${(slideInfo.current / slideInfo.total) * 100}%` }}
            />
          </div>
          <span className="font-display text-xs sm:text-sm text-white shrink-0">
            {slideInfo.current} / {slideInfo.total}
          </span>
        </div>
      )}
    </header>
  );
}
