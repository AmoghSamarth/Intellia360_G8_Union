import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { MascotBubble } from '../components/shared/MascotBubble.jsx';
import { STORY_SLIDES } from '../data/storyData.js';
import { AUDIO_MAP } from '../data/audioMap.js';
import { narrate, stopNarration } from '../audio.js';

export function StoryPhase({ muted, onDone, onSlideChange }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = STORY_SLIDES[slideIdx];

  useEffect(() => {
    if (onSlideChange) {
      onSlideChange(slideIdx + 1, STORY_SLIDES.length);
    }
    const audioData = AUDIO_MAP[slide.audioKey];
    if (audioData) {
      narrate(audioData, !muted);
    }
    return () => stopNarration();
  }, [slideIdx, slide.audioKey, muted, onSlideChange]);

  const goNext = () => {
    if (slideIdx < STORY_SLIDES.length - 1) {
      setSlideIdx((i) => i + 1);
    } else {
      onDone();
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) setSlideIdx((i) => i - 1);
  };

  return (
    <PhaseShell>
      <div className="w-full max-w-5xl max-h-[82vh] bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-7 shadow-2xl backdrop-blur-md grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 items-center fade-in-up z-20 my-auto overflow-y-auto md:overflow-hidden cosmic-scroll">
        {/* Left Column: 1:1 Generated Story Illustration */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 h-60 sm:h-80 md:h-[420px] w-full bg-black/40 flex items-center justify-center shrink-0">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover rounded-3xl hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Right Column: Narrative, Quote Pill & Mascot Bubble */}
        <div className="flex flex-col items-start text-left justify-center gap-3.5 sm:gap-4 overflow-y-auto max-h-full py-1 cosmic-scroll pr-1">
          <div className="w-20 h-1.5 rounded-full bg-orange-400 shadow-[0_0_14px_rgba(251,146,60,0.8)] shrink-0" />

          <h2 className="font-display font-900 text-2xl sm:text-3xl md:text-4xl text-amber-400 leading-tight drop-shadow-md">
            {slide.title}
          </h2>

          <p className="text-slate-100 text-base sm:text-lg md:text-xl leading-relaxed font-extrabold drop-shadow-sm">
            {slide.body}
          </p>

          {/* Pull-Quote Sparkle Pill */}
          <div className="w-full bg-[#1e0e45] border-2 border-amber-400/60 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 text-center text-amber-300 font-display font-900 text-sm sm:text-base md:text-lg flex items-center justify-center gap-2.5 shadow-lg">
            <span className="shrink-0 text-lg sm:text-xl">✨</span>
            <span className="leading-snug">&ldquo;{slide.quote}&rdquo;</span>
            <span className="shrink-0 text-lg sm:text-xl">✨</span>
          </div>

          <MascotBubble avatar="🤖" text={slide.bubble} size="lg" />
        </div>
      </div>

      {/* Bottom Navigation Row: Back, Dots, Next */}
      <div className="w-full max-w-4xl flex items-center justify-between mt-3 z-20 shrink-0 px-2">
        <button
          onClick={goPrev}
          disabled={slideIdx === 0}
          className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border-2 border-white/30 text-white font-display font-900 text-base sm:text-xl px-6 sm:px-9 py-2.5 sm:py-3.5 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-xl hover:scale-105"
        >
          ← Back
        </button>

        {/* Dots Indicator */}
        <div className="flex items-center gap-2 sm:gap-3">
          {STORY_SLIDES.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setSlideIdx(i)}
              className={`rounded-full transition-all cursor-pointer ${
                i === slideIdx
                  ? 'w-4 h-4 bg-amber-400 shadow-[0_0_16px_rgba(250,204,21,0.9)]'
                  : 'w-3 h-3 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          className="btn-gold text-base sm:text-xl px-7 sm:px-10 py-2.5 sm:py-3.5 font-900 flex items-center gap-2 shadow-[0_0_35px_rgba(250,204,21,0.85)] hover:scale-105"
        >
          <span>{slideIdx === STORY_SLIDES.length - 1 ? 'Enter Lab 🧪' : 'Next'}</span>
          <span>→</span>
        </button>
      </div>
    </PhaseShell>
  );
}
