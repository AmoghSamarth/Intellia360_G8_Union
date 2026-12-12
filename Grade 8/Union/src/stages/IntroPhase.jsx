import React from 'react';
import { BgSymbols } from '../components/TopNav.jsx';

export function IntroModal({ onBegin }) {
  const journeySteps = [
    { icon: '🔮', title: 'Wonder', desc: 'Spark curiosity', ring: 'border-[#8B5CF6] bg-[#F5F1FF]' },
    { icon: '📖', title: 'Story', desc: 'Hear the tale', ring: 'border-[#EA7A35] bg-[#FFF7ED]' },
    { icon: '🧪', title: 'Simulate', desc: 'Explore & build', ring: 'border-[#0EA5E9] bg-[#F0F9FF]' },
    { icon: '🎮', title: 'Practice', desc: 'Test your skills', ring: 'border-[#369B6E] bg-[#ECFDF5]' },
    { icon: '📝', title: 'Reflect', desc: 'Wrap up learning', ring: 'border-[#6366F1] bg-[#EEF2FF]' },
  ];

  const features = [
    { icon: '∪', title: 'Set Union', desc: '∈, Ø & A ∪ B', badgeBg: 'bg-[#EDE5FF] text-[#5F3BB0]' },
    { icon: '🧪', title: 'Simulations', desc: '9 Interactive Labs', badgeBg: 'bg-[#E0F2FE] text-[#0369A1]' },
    { icon: '🏆', title: '10 Game Worlds', desc: 'XP, Stars & Boss', badgeBg: 'bg-[#FFFBEB] text-[#B45309]' },
  ];

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center px-3 sm:px-6 py-5 sm:py-8 relative select-none z-10">
      <BgSymbols />

      <div className="relative w-full max-w-4xl glass-card items-center text-center fade-in-up z-20 gap-4 sm:gap-5">
        {/* Curriculum Pill */}
        <div className="inline-flex items-center gap-2 bg-[#EDE5FF] border border-[#CBB9F8] text-[#5F3BB0] text-sm sm:text-base font-extrabold px-5 py-1.5 rounded-full">
          <span>✨</span>
          <span>Grade 8 Mathematics · Union Quest</span>
        </div>

        {/* Hero Heading */}
        <div className="flex flex-col items-center gap-1.5">
          <h1 className="font-display text-[32px] sm:text-[42px] md:text-[48px] text-[#30264A] leading-tight tracking-tight">
            Union of{' '}
            <span className="text-[#7953C7] block sm:inline">Sets (A ∪ B)</span>
          </h1>
          <p className="text-body text-[#665B7D] max-w-2xl">
            Join Maya, Liam, and SetBot to combine rosters, illuminate Venn diagrams, and master{' '}
            <span className="text-[#30264A] font-900 whitespace-nowrap">A ∪ B</span> without double-counting!
          </p>
        </div>

        {/* Mascot Greeting */}
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full surface-panel shadow-sm">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#F4C95D] border-2 border-[#D9A226] flex items-center justify-center text-xl shrink-0">
            🤖
          </div>
          <span className="font-display text-base sm:text-lg text-[#30264A] pr-2">
            Ready to unite some sets? 🎉
          </span>
        </div>

        {/* Your Learning Journey Card */}
        <div className="w-full surface-panel p-4 sm:p-5 flex flex-col items-center gap-3">
          <p className="text-label text-[#7953C7] font-900 tracking-wide">
            Your 5-Step Learning Journey
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full">
            {journeySteps.map((step) => (
              <div
                key={step.title}
                className="bg-white border border-[#DDD1FF] rounded-2xl p-3 flex flex-col items-center text-center shadow-sm"
              >
                <div
                  className={`w-11 h-11 rounded-full border-2 ${step.ring} flex items-center justify-center text-xl mb-1.5`}
                >
                  {step.icon}
                </div>
                <p className="font-display text-[17px] text-[#30264A] leading-tight">
                  {step.title}
                </p>
                <p className="text-supporting text-[13.5px] mt-0.5">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Primary CTA */}
        <button
          onClick={onBegin}
          className="btn-gold text-[17px] sm:text-xl px-8 sm:px-11 py-3.5"
        >
          <span>🚀</span>
          <span>Begin Your Journey!</span>
        </button>

        {/* Highlights Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
          {features.map((feat) => (
            <div
              key={feat.title}
              className="bg-white border border-[#DDD1FF] rounded-2xl p-3.5 flex sm:flex-col items-center sm:justify-center gap-3 sm:gap-1.5 text-left sm:text-center shadow-sm"
            >
              <div
                className={`w-10 h-10 rounded-xl ${feat.badgeBg} flex items-center justify-center text-lg font-bold shrink-0`}
              >
                {feat.icon}
              </div>
              <div>
                <p className="font-display text-[17px] text-[#30264A] leading-tight">{feat.title}</p>
                <p className="text-supporting text-[14px]">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
