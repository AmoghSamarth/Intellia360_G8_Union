import React from 'react';

export function MascotBubble({ avatar = '🤖', text, size = 'md' }) {
  const avatarSizes =
    size === 'lg'
      ? 'w-12 h-12 sm:w-14 sm:h-14 text-2xl sm:text-3xl'
      : 'w-9 h-9 sm:w-10 sm:h-10 text-lg sm:text-xl';

  return (
    <div className="flex items-center gap-3 w-full">
      <div
        className={`${avatarSizes} rounded-full bg-amber-400 flex items-center justify-center shadow-[0_0_18px_rgba(250,204,21,0.6)] shrink-0`}
      >
        {avatar}
      </div>
      <div className="bg-[#23164e] border border-purple-400/40 text-slate-100 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 font-body font-800 text-[15px] sm:text-base shadow-lg flex-1 text-left leading-snug">
        {text}
      </div>
    </div>
  );
}
