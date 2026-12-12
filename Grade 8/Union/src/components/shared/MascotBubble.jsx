import React from 'react';

export function MascotBubble({ avatar = '🤖', text, size = 'md' }) {
  const avatarSizes =
    size === 'lg'
      ? 'w-11 h-11 sm:w-13 sm:h-13 text-xl sm:text-2xl'
      : 'w-9 h-9 sm:w-10 sm:h-10 text-lg sm:text-xl';

  return (
    <div className="flex items-center gap-3 w-full">
      <div
        className={`${avatarSizes} rounded-full bg-[#F4C95D] border-2 border-[#D9A226] flex items-center justify-center shadow-soft shrink-0`}
      >
        {avatar}
      </div>
      <div className="bg-[#EDE5FF] border border-[#CBB9F8] text-[#30264A] rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 font-body font-800 text-[15px] sm:text-base shadow-sm flex-1 text-left leading-snug">
        {text}
      </div>
    </div>
  );
}
