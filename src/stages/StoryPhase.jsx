import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { MascotBubble } from '../components/shared/MascotBubble.jsx';
import { STORY_SLIDES } from '../data/storyData.js';
import { AUDIO_MAP } from '../data/audioMap.js';
import { narrate, stopNarration } from '../audio.js';

export function StoryPhase({ muted, viewedSlides: propViewedSlides, onViewSlide, onDone, onSlideChange }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [localViewed, setLocalViewed] = useState([0]);
  const slide = STORY_SLIDES[slideIdx];
  const viewedSlides = propViewedSlides || localViewed;

  useEffect(() => {
    if (onViewSlide) {
      onViewSlide(slideIdx);
    } else {
      setLocalViewed((prev) => (prev.includes(slideIdx) ? prev : [...prev, slideIdx]));
    }
  }, [slideIdx, onViewSlide]);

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
      <div className="w-full max-w-5xl glass-card grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 items-center fade-in-up z-20 my-auto">
        {/* Left Column: Consistent 1:1 Story Illustration */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 aspect-square max-h-[360px] sm:max-h-[410px] w-full bg-black/35 flex items-center justify-center mx-auto">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover rounded-3xl hover:scale-[1.03] transition-transform duration-500"
          />
        </div>

        {/* Right Column: Narrative, Key Rule Pill & Mascot */}
        <div className="flex flex-col items-start text-left justify-center gap-3.5 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-16 h-1.5 rounded-full bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.75)]" />
            <span className="text-supporting text-orange-300 font-800">
              Chapter {slideIdx + 1} of {STORY_SLIDES.length}
            </span>
          </div>

          <h2 className="text-section-heading text-amber-400 drop-shadow-md">
            {slide.title}
          </h2>

          <p className="text-body text-[16px] sm:text-[18px] text-slate-100 leading-relaxed drop-shadow-sm">
            {slide.body}
          </p>

          {/* Pull-Quote Sparkle Pill */}
          <div className="w-full bg-[#23164e] border-2 border-amber-400/60 rounded-2xl px-4 sm:px-5 py-3 text-center text-amber-300 font-display text-[15px] sm:text-[17px] flex items-center justify-center gap-2.5 shadow-lg">
            <span className="shrink-0">✨</span>
            <span className="leading-snug">&ldquo;{slide.quote}&rdquo;</span>
            <span className="shrink-0">✨</span>
          </div>

          <MascotBubble avatar="🤖" text={slide.bubble} size="lg" />
        </div>
      </div>

      {/* Bottom Navigation Row */}
      <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 mt-4 z-20 px-1">
        <button
          onClick={goPrev}
          disabled={slideIdx === 0}
          className="btn-secondary px-6 sm:px-8 disabled:opacity-35 disabled:cursor-not-allowed"
        >
          ← Back
        </button>

        {/* Dots Indicator */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-0.5 sm:gap-1">
            {STORY_SLIDES.map((_, i) => {
              const seen = viewedSlides.includes(i);
              return (
                <button
                  key={i}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => setSlideIdx(i)}
                  className="w-8 h-8 flex items-center justify-center rounded-full cursor-pointer hover:bg-white/10 transition"
                >
                  <span
                    className={`block rounded-full transition-all ${
                      i === slideIdx
                        ? 'w-4 h-4 bg-amber-400 shadow-[0_0_14px_rgba(250,204,21,0.9)]'
                        : seen
                          ? 'w-3 h-3 bg-purple-300/80'
                          : 'w-3 h-3 bg-white/30'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          {viewedSlides.length < STORY_SLIDES.length && slideIdx === STORY_SLIDES.length - 1 && (
            <span className="text-xs font-bold text-amber-200">
              Viewed {viewedSlides.length}/{STORY_SLIDES.length} chapters — visit every chapter for the Story checkmark
            </span>
          )}
        </div>

        <button onClick={goNext} className="btn-gold px-7 sm:px-9 shadow-[0_0_30px_rgba(250,204,21,0.65)]">
          <span>{slideIdx === STORY_SLIDES.length - 1 ? 'Enter Lab 🧪' : 'Next'}</span>
          <span>→</span>
        </button>
      </div>
    </PhaseShell>
  );
}
