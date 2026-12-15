import React from 'react';
import { BgSymbols } from '../components/TopNav.jsx';

export function IntroModal({ hasSavedProgress = false, onBegin, onReset }) {
  const journeySteps = [
    {
      icon: '🔮',
      title: 'Wonder',
      desc: 'Spark curiosity',
      ring: 'border-purple-400 bg-purple-950/90 text-purple-200 shadow-[0_0_16px_rgba(192,132,252,0.55)]',
    },
    {
      icon: '📖',
      title: 'Story',
      desc: 'Hear the tale',
      ring: 'border-amber-400 bg-amber-950/90 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.55)]',
    },
    {
      icon: '🧪',
      title: 'Simulate',
      desc: 'Explore & build',
      ring: 'border-teal-400 bg-teal-950/90 text-teal-200 shadow-[0_0_16px_rgba(45,212,191,0.55)]',
    },
    {
      icon: '🎮',
      title: 'Practice',
      desc: 'Test your skills',
      ring: 'border-emerald-400 bg-emerald-950/90 text-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.55)]',
    },
    {
      icon: '📝',
      title: 'Reflect',
      desc: 'What did you learn?',
      ring: 'border-indigo-400 bg-indigo-950/90 text-indigo-200 shadow-[0_0_16px_rgba(129,140,248,0.55)]',
    },
  ];

  const features = [
    { icon: '∪', title: 'Set Union', desc: '∈, Ø & A ∪ B', badgeBg: 'bg-blue-500/30 text-blue-300' },
    { icon: '🧪', title: 'Simulations', desc: '9 Interactive Labs', badgeBg: 'bg-rose-500/30 text-rose-300' },
    { icon: '🏆', title: '10 Game Worlds', desc: 'XP, Stars & Boss', badgeBg: 'bg-amber-500/30 text-amber-300' },
  ];

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center px-3 sm:px-6 py-4 sm:py-6 relative select-none z-10">
      <BgSymbols />

      <div className="relative w-full max-w-4xl flex flex-col items-center text-center fade-in-up z-20 gap-3.5 sm:gap-4">
        {/* Curriculum Pill */}
        <div className="bg-[#23164e] border-2 border-amber-400/50 text-amber-300 text-sm sm:text-base font-900 px-6 py-1.5 rounded-full shadow-lg tracking-wide">
          ✨ Grade 8 Mathematics · Union Quest
        </div>

        {/* Module Title */}
        <h1 className="font-display text-[32px] sm:text-[42px] md:text-[48px] text-white text-center leading-tight tracking-tight">
          Union of{' '}
          <span className="text-[#facc15] block drop-shadow-[0_0_24px_rgba(250,204,21,0.6)]">
            Sets (A ∪ B)
          </span>
        </h1>

        {/* Mascot Greeting */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#facc15] p-0.5 shadow-[0_0_22px_rgba(250,204,21,0.7)] flex items-center justify-center text-2xl shrink-0">
            🤖
          </div>
          <div className="bg-white rounded-full px-5 sm:px-6 py-2 text-[#110632] font-display text-base sm:text-lg shadow-lg">
            Ready to unite some sets? 🎉
          </div>
        </div>

        {/* Subtitle */}
        <p className="text-body text-slate-100 max-w-2xl text-center leading-snug drop-shadow-sm">
          Join Maya, Liam, and SetBot to combine rosters, illuminate Venn diagrams, and master{' '}
          <span className="whitespace-nowrap text-amber-300 font-900">A ∪ B</span> without double-counting!
        </p>

        {/* Your Learning Journey Card */}
        <div className="w-full bg-[#1a0a39]/95 border-2 border-purple-400/40 rounded-2xl p-4 sm:p-5 shadow-2xl backdrop-blur-md flex flex-col items-center gap-3">
          <p className="text-[#facc15] text-sm sm:text-base font-display tracking-wider text-center">
            YOUR LEARNING JOURNEY
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full">
            {journeySteps.map((step) => (
              <div key={step.title} className="flex flex-col items-center text-center">
                <div
                  className={`w-11 h-11 rounded-full border-2 ${step.ring} flex items-center justify-center text-xl mb-1`}
                >
                  {step.icon}
                </div>
                <p className="font-display text-base sm:text-lg text-white leading-tight">
                  {step.title}
                </p>
                <p className="text-slate-200 text-[13.5px] font-extrabold mt-0.5">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Begin CTA */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onBegin}
            className="btn-gold text-lg sm:text-xl py-3 sm:py-3.5 px-9 sm:px-12 shadow-[0_0_32px_rgba(250,204,21,0.72)]"
          >
            {hasSavedProgress ? '🚀 Continue Journey!' : '🚀 Begin Your Journey!'}
          </button>

          {hasSavedProgress && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="btn-secondary text-sm sm:text-base py-3 px-6"
            >
              🔄 Reset Progress
            </button>
          )}
        </div>

        {/* 3 Bottom Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
          {features.map((feat) => (
            <div
              key={feat.title}
              className="bg-[#1a0a39]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 flex sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-1 text-left sm:text-center hover:border-purple-300 transition"
            >
              <div
                className={`w-10 h-10 rounded-xl ${feat.badgeBg} flex items-center justify-center text-lg font-bold shrink-0`}
              >
                {feat.icon}
              </div>
              <div>
                <p className="font-display text-base sm:text-lg text-white leading-tight">
                  {feat.title}
                </p>
                <p className="text-slate-200 text-[14px] font-extrabold">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
