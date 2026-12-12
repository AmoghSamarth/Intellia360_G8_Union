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
      <div className="w-full max-w-5xl glass-card grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 items-center fade-in-up z-20 my-auto">
        {/* Left Column: Consistent 1:1 Story Illustration */}
        <div className="relative rounded-2xl overflow-hidden shadow-soft border-2 border-[#DDD1FF] aspect-square max-h-[340px] sm:max-h-[400px] w-full bg-[#EDE5FF] flex items-center justify-center mx-auto">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
          />
        </div>

        {/* Right Column: Narrative, Key Rule Pill & Mascot */}
        <div className="flex flex-col items-start text-left justify-center gap-3.5 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-14 h-1.5 rounded-full bg-[#EA7A35]" />
            <span className="text-supporting text-[#B45309] font-800">
              Story Chapter {slideIdx + 1} of {STORY_SLIDES.length}
            </span>
          </div>

          <h2 className="text-section-heading text-[#30264A]">{slide.title}</h2>

          <p className="text-body text-[16px] sm:text-[18px] text-[#30264A] leading-relaxed">
            {slide.body}
          </p>

          {/* Key Idea Highlight Pill */}
          <div className="w-full bg-[#FFFBEB] border border-[#F4C95D] rounded-2xl px-4 sm:px-5 py-3 text-center text-[#30264A] font-display text-[15px] sm:text-[17px] flex items-center justify-center gap-2 shadow-sm">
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
          className="btn-secondary px-5 sm:px-7 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ← Back
        </button>

        {/* Slide Dots */}
        <div className="flex items-center gap-0.5 sm:gap-1">
          {STORY_SLIDES.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setSlideIdx(i)}
              className="w-8 h-8 flex items-center justify-center rounded-full cursor-pointer hover:bg-[#EDE5FF]/70 transition"
            >
              <span
                className={`block rounded-full transition-all ${
                  i === slideIdx
                    ? 'w-3.5 h-3.5 bg-[#7953C7] ring-4 ring-[#DDD1FF]'
                    : 'w-2.5 h-2.5 bg-[#CBB9F8]'
                }`}
              />
            </button>
          ))}
        </div>

        <button onClick={goNext} className="btn-gold px-6 sm:px-8">
          <span>{slideIdx === STORY_SLIDES.length - 1 ? 'Enter Lab 🧪' : 'Next'}</span>
          <span>→</span>
        </button>
      </div>
    </PhaseShell>
  );
}
