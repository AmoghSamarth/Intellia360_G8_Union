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
    { text: 'A ∪ B', top: '12%', left: '6%', size: '38px' },
    { text: '∈', top: '22%', left: '88%', size: '40px' },
    { text: 'B ∪ A', top: '74%', left: '8%', size: '28px' },
    { text: 'Ø', top: '80%', left: '82%', size: '40px' },
    { text: 'A ⊆ B', top: '48%', left: '90%', size: '26px' },
    { text: '∉', top: '18%', left: '46%', size: '32px' },
    { text: '{1, 2, 3}', top: '64%', left: '54%', size: '26px' },
    { text: '∪', top: '86%', left: '36%', size: '38px' },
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
    <header className="w-full fixed top-0 left-0 right-0 px-1 sm:px-4 py-2 sm:py-3 flex flex-col items-center z-50 pointer-events-none">
      <div className="w-full max-w-7xl flex items-center justify-between gap-1 sm:gap-2.5 pointer-events-none">
        {/* Top Left: Home Button */}
        <button
          onClick={onHome}
          aria-label="Home"
          className="pointer-events-auto w-7 h-7 sm:w-auto sm:min-h-[38px] bg-white/95 hover:bg-[#EDE5FF] border border-[#CBB9F8] text-[#30264A] font-display text-[13.5px] sm:text-[15px] sm:px-3.5 sm:py-1.5 rounded-full shadow-soft backdrop-blur-md flex items-center justify-center gap-1.5 cursor-pointer transition hover:-translate-y-0.5 shrink-0"
        >
          <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#7953C7]" />
          <span className="hidden lg:inline">Home</span>
        </button>

        {/* Top Center: Capsule Phase Bar */}
        <nav
          aria-label="Learning phases"
          className="pointer-events-auto bg-white/95 border border-[#CBB9F8] rounded-full px-1 sm:px-2.5 py-0.5 sm:py-1.5 shadow-soft backdrop-blur-md flex items-center gap-0.5 sm:gap-1 shrink-0"
        >
          {phases.map((p, idx) => {
            const isActive = phase === p.key;
            const isDone = Boolean(completed[p.key]) && !isActive;

            return (
              <React.Fragment key={p.key}>
                {idx > 0 && (
                  <span className="w-2 h-[1.5px] bg-[#DDD1FF] shrink-0 hidden xl:block" />
                )}

                <button
                  onClick={() => onGoPhase(p.key)}
                  title={p.label}
                  aria-label={p.label}
                  className={`min-w-[26px] min-h-[28px] sm:min-h-[36px] px-1 sm:px-2.5 py-1 rounded-full font-display text-[13px] sm:text-[14px] flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#7953C7] text-white border border-[#5F3BB0] shadow-md'
                      : isDone
                        ? 'bg-[#ECFDF5] text-[#21734E] border border-[#4CAF82]/50 hover:border-[#4CAF82]'
                        : 'bg-transparent text-[#665B7D] hover:text-[#30264A] hover:bg-[#F5F1FF] border border-transparent'
                  }`}
                >
                  <span
                    className={`hidden lg:flex w-5 h-5 rounded-full text-[11px] font-900 font-body items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-[#F4C95D] text-[#30264A]'
                        : isDone
                          ? 'bg-[#4CAF82] text-white'
                          : 'bg-[#EDE5FF] text-[#5F3BB0]'
                    }`}
                  >
                    {isDone ? <Check className="w-3 h-3 stroke-[3]" /> : p.num}
                  </span>

                  <span className="text-xs sm:text-sm leading-none">{p.icon}</span>
                  <span className="hidden sm:inline tracking-tight">{p.label}</span>
                </button>
              </React.Fragment>
            );
          })}

          <span className="w-[1.5px] h-4 sm:h-5 bg-[#DDD1FF] mx-0.5 shrink-0" />

          {/* Audio Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              onClick={onToggleMute}
              title={muted ? 'Unmute narration' : 'Mute narration'}
              aria-label={muted ? 'Unmute narration' : 'Mute narration'}
              className={`min-w-[26px] min-h-[28px] sm:min-h-[36px] px-1 sm:px-2.5 py-1 rounded-full font-display text-[13px] sm:text-[14px] flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                muted
                  ? 'bg-[#FEF2F2] border-[#E87575] text-[#B53B3B]'
                  : 'bg-[#ECFDF5] border-[#4CAF82] text-[#21734E]'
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
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#EDE5FF] hover:bg-[#DDD1FF] border border-[#7953C7]/30 text-[#30264A] flex items-center justify-center cursor-pointer transition"
              >
                {audioState.paused ? <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </button>
            )}

            {!muted && (
              <button
                onClick={replayNarration}
                title="Replay narration"
                aria-label="Replay narration"
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#EDE5FF] hover:bg-[#DDD1FF] border border-[#7953C7]/30 text-[#7953C7] flex items-center justify-center cursor-pointer transition"
              >
                <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            )}
          </div>
        </nav>

        {/* Top Right: Close Button */}
        <button
          onClick={onHome}
          title="Return to Intro"
          aria-label="Return to Intro"
          className="pointer-events-auto w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-white/95 hover:bg-[#FEF2F2] border border-[#CBB9F8] hover:border-[#E87575] text-[#30264A] hover:text-[#B53B3B] font-bold flex items-center justify-center shadow-soft transition cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>

      {/* Centered Slide Progress Bar (Story Phase) */}
      {slideInfo && (
        <div className="pointer-events-auto mt-2 w-full max-w-xl flex items-center gap-3 fade-in-up px-4 py-1.5 rounded-full bg-white/90 border border-[#DDD1FF] shadow-soft">
          <div className="flex-1 bg-[#EDE5FF] h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#EA7A35] h-full rounded-full transition-all duration-300"
              style={{ width: `${(slideInfo.current / slideInfo.total) * 100}%` }}
            />
          </div>
          <span className="font-display text-sm text-[#30264A] shrink-0">
            {slideInfo.current} / {slideInfo.total}
          </span>
        </div>
      )}
    </header>
  );
}
