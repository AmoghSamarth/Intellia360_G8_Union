import React from 'react';

export function MascotBubble({ avatar = '🤖', text, size = 'md' }) {
  const avatarSizes =
    size === 'lg'
      ? 'w-12 h-12 sm:w-14 sm:h-14 text-2xl sm:text-3xl'
      : 'w-9 h-9 sm:w-10 sm:h-10 text-lg sm:text-xl';

  return (
    <div className="flex items-center gap-3 w-full">
      <div
        className={`${avatarSizes} rounded-full bg-amber-400 flex items-center justify-center shadow-[0_0_18px_rgba(250,204,21,0.65)] shrink-0`}
      >
        {avatar}
      </div>
      <div className="bg-white text-[#0c031d] rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3 font-display font-900 text-sm sm:text-base shadow-xl flex-1 text-left leading-snug">
        {text}
      </div>
    </div>
  );
}
