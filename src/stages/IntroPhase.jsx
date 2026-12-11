import React from 'react';
import { BgSymbols } from '../components/TopNav.jsx';

export function IntroModal({ onBegin }) {
  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center p-3 sm:p-5 relative overflow-hidden select-none z-10">
      <BgSymbols />

      <div className="relative w-full max-w-5xl max-h-[96vh] flex flex-col items-center text-center fade-in-up z-20 my-auto justify-between overflow-y-auto cosmic-scroll py-2">
        {/* Grade & Curriculum Pill Badge */}
        <div className="bg-[#1c0d38] border-2 border-amber-400/50 text-amber-300 text-[clamp(0.85rem,1.8vh,1.2rem)] font-900 px-6 py-1.5 rounded-full shadow-lg mb-1.5 tracking-wide shrink-0">
          ✨ Grade 8 Mathematics · Union Quest
        </div>

        {/* Module Title */}
        <h1 className="font-display font-900 text-[clamp(2.2rem,6vh,4.5rem)] text-white text-center leading-tight tracking-tight mb-1.5 shrink-0">
          Union of{' '}
          <span className="text-[#facc15] font-900 block drop-shadow-[0_0_28px_rgba(250,204,21,0.7)]">
            Sets (A ∪ B)
          </span>
        </h1>

        {/* Mascot Avatar & Speech Pill */}
        <div className="flex items-center gap-3.5 mb-2 shrink-0">
          <div className="w-[clamp(2.6rem,4.8vh,3.4rem)] h-[clamp(2.6rem,4.8vh,3.4rem)] rounded-full bg-[#facc15] p-0.5 shadow-[0_0_22px_rgba(250,204,21,0.8)] flex items-center justify-center text-[clamp(1.5rem,2.8vh,2rem)] shrink-0">
            🤖
          </div>
          <div className="bg-white rounded-full px-6 py-1.5 sm:py-2 text-[#0c031d] font-display font-900 text-[clamp(0.95rem,1.9vh,1.25rem)] shadow-lg">
            Ready to unite some sets? 🎉
          </div>
        </div>

        {/* Subtitle */}
        <p className="text-slate-100 text-[clamp(0.95rem,2vh,1.25rem)] max-w-3xl text-center leading-snug mb-2.5 font-extrabold drop-shadow-sm shrink-0">
          Join Maya, Liam, and SetBot to combine rosters, illuminate Venn diagrams, and master A ∪ B without double-counting!
        </p>

        {/* YOUR LEARNING JOURNEY Card */}
        <div className="w-full max-w-3xl bg-[#14082c]/95 border-2 border-purple-400/40 rounded-2xl p-[clamp(0.7rem,1.8vh,1.4rem)] shadow-2xl backdrop-blur-md flex flex-col items-center mb-2.5 shrink-0">
          <p className="text-[#facc15] text-[clamp(0.8rem,1.6vh,1.05rem)] font-display font-900 tracking-wider text-center mb-2.5">
            YOUR LEARNING JOURNEY
          </p>

          {/* Row 1: Wonder -> Story -> Simulate */}
          <div className="flex items-center justify-center gap-[clamp(0.7rem,2.8vw,2.5rem)] w-full mb-2.5">
            <div className="flex flex-col items-center text-center">
              <div className="w-[clamp(2.4rem,4.3vh,3rem)] h-[clamp(2.4rem,4.3vh,3rem)] rounded-full border-2 border-purple-400 bg-purple-950/90 text-purple-200 flex items-center justify-center text-[clamp(1rem,2vh,1.4rem)] shadow-[0_0_16px_rgba(192,132,252,0.65)] mb-0.5">
                🔮
              </div>
              <p className="font-display font-900 text-white text-[clamp(0.9rem,1.8vh,1.2rem)] leading-tight">Wonder</p>
              <p className="text-slate-200 text-[clamp(0.7rem,1.3vh,0.9rem)] font-extrabold">Spark curiosity</p>
            </div>
            <span className="text-amber-400 font-black text-[clamp(1rem,2vh,1.3rem)] mb-3">→</span>

            <div className="flex flex-col items-center text-center">
              <div className="w-[clamp(2.4rem,4.3vh,3rem)] h-[clamp(2.4rem,4.3vh,3rem)] rounded-full border-2 border-amber-400 bg-amber-950/90 text-amber-200 flex items-center justify-center text-[clamp(1rem,2vh,1.4rem)] shadow-[0_0_16px_rgba(251,191,36,0.65)] mb-0.5">
                📖
              </div>
              <p className="font-display font-900 text-white text-[clamp(0.9rem,1.8vh,1.2rem)] leading-tight">Story</p>
              <p className="text-slate-200 text-[clamp(0.7rem,1.3vh,0.9rem)] font-extrabold">Hear the tale</p>
            </div>
            <span className="text-amber-400 font-black text-[clamp(1rem,2vh,1.3rem)] mb-3">→</span>

            <div className="flex flex-col items-center text-center">
              <div className="w-[clamp(2.4rem,4.3vh,3rem)] h-[clamp(2.4rem,4.3vh,3rem)] rounded-full border-2 border-teal-400 bg-teal-950/90 text-teal-200 flex items-center justify-center text-[clamp(1rem,2vh,1.4rem)] shadow-[0_0_16px_rgba(45,212,191,0.65)] mb-0.5">
                🧪
              </div>
              <p className="font-display font-900 text-white text-[clamp(0.9rem,1.8vh,1.2rem)] leading-tight">Simulate</p>
              <p className="text-slate-200 text-[clamp(0.7rem,1.3vh,0.9rem)] font-extrabold">Explore & discover</p>
            </div>
          </div>

          {/* Row 2: Practice -> Reflect */}
          <div className="flex items-center justify-center gap-[clamp(1.2rem,4vw,4rem)] w-full">
            <div className="flex flex-col items-center text-center">
              <div className="w-[clamp(2.4rem,4.3vh,3rem)] h-[clamp(2.4rem,4.3vh,3rem)] rounded-full border-2 border-emerald-400 bg-emerald-950/90 text-emerald-200 flex items-center justify-center text-[clamp(1rem,2vh,1.4rem)] shadow-[0_0_16px_rgba(52,211,153,0.65)] mb-0.5">
                🎮
              </div>
              <p className="font-display font-900 text-white text-[clamp(0.9rem,1.8vh,1.2rem)] leading-tight">Practice</p>
              <p className="text-slate-200 text-[clamp(0.7rem,1.3vh,0.9rem)] font-extrabold">Test your skills</p>
            </div>
            <span className="text-amber-400 font-black text-[clamp(1rem,2vh,1.3rem)] mb-3">→</span>

            <div className="flex flex-col items-center text-center">
              <div className="w-[clamp(2.4rem,4.3vh,3rem)] h-[clamp(2.4rem,4.3vh,3rem)] rounded-full border-2 border-indigo-400 bg-indigo-950/90 text-indigo-200 flex items-center justify-center text-[clamp(1rem,2vh,1.4rem)] shadow-[0_0_16px_rgba(129,140,248,0.65)] mb-0.5">
                📝
              </div>
              <p className="font-display font-900 text-white text-[clamp(0.9rem,1.8vh,1.2rem)] leading-tight">Reflect</p>
              <p className="text-slate-200 text-[clamp(0.7rem,1.3vh,0.9rem)] font-extrabold">What did you learn?</p>
            </div>
          </div>
        </div>

        {/* Begin CTA */}
        <button
          onClick={onBegin}
          className="btn-gold text-[clamp(1.15rem,2.6vh,1.55rem)] font-900 py-[clamp(0.65rem,1.6vh,1rem)] px-[clamp(2.2rem,5.5vw,4.2rem)] mb-2.5 shadow-[0_0_35px_rgba(250,204,21,0.85)] hover:scale-105 transition cursor-pointer shrink-0"
        >
          🚀 Begin Your Journey!
        </button>

        {/* 3 Bottom Feature Cards */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-3xl shrink-0">
          <div className="bg-[#14082c]/95 border-2 border-purple-400/35 rounded-xl p-[clamp(0.45rem,1.2vh,0.9rem)] flex flex-col items-center justify-center text-center w-full hover:border-purple-300 transition">
            <div className="w-[clamp(1.9rem,3.3vh,2.5rem)] h-[clamp(1.9rem,3.3vh,2.5rem)] rounded-lg bg-blue-500/30 text-blue-300 flex items-center justify-center text-[clamp(1rem,1.9vh,1.25rem)] mb-0.5 font-bold">
              ∪
            </div>
            <span className="font-display font-900 text-white text-[clamp(0.8rem,1.6vh,1.1rem)]">Set Union</span>
            <span className="text-slate-200 text-[clamp(0.7rem,1.3vh,0.9rem)] font-extrabold">∈, Ø & A ∪ B</span>
          </div>

          <div className="bg-[#14082c]/95 border-2 border-purple-400/35 rounded-xl p-[clamp(0.45rem,1.2vh,0.9rem)] flex flex-col items-center justify-center text-center w-full hover:border-purple-300 transition">
            <div className="w-[clamp(1.9rem,3.3vh,2.5rem)] h-[clamp(1.9rem,3.3vh,2.5rem)] rounded-lg bg-rose-500/30 text-rose-300 flex items-center justify-center text-[clamp(1rem,1.9vh,1.25rem)] mb-0.5 font-bold">
              🧪
            </div>
            <span className="font-display font-900 text-white text-[clamp(0.8rem,1.6vh,1.1rem)]">Simulations</span>
            <span className="text-slate-200 text-[clamp(0.7rem,1.3vh,0.9rem)] font-extrabold">9 Interactive Labs</span>
          </div>

          <div className="bg-[#14082c]/95 border-2 border-purple-400/35 rounded-xl p-[clamp(0.45rem,1.2vh,0.9rem)] flex flex-col items-center justify-center text-center w-full hover:border-purple-300 transition">
            <div className="w-[clamp(1.9rem,3.3vh,2.5rem)] h-[clamp(1.9rem,3.3vh,2.5rem)] rounded-lg bg-amber-500/30 text-amber-300 flex items-center justify-center text-[clamp(1rem,1.9vh,1.25rem)] mb-0.5 font-bold">
              🏆
            </div>
            <span className="font-display font-900 text-white text-[clamp(0.8rem,1.6vh,1.1rem)]">10 Game Worlds</span>
            <span className="text-slate-200 text-[clamp(0.7rem,1.3vh,0.9rem)] font-extrabold">XP, Stars & Boss</span>
          </div>
        </div>
      </div>
    </div>
  );
}
