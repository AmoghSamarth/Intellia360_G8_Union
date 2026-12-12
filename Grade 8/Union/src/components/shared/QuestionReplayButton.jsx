import React from 'react';
import { Volume2 } from 'lucide-react';

/**
 * Compact, unobtrusive audio replay button aligned with the light lavender pill design.
 */
export function QuestionReplayButton({ onReplay, muted, label = 'Replay' }) {
  return (
    <button
      type="button"
      disabled={muted}
      onClick={onReplay}
      title={muted ? 'Unmute audio in top bar to listen' : 'Replay question audio'}
      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-[#EDE5FF] hover:bg-[#DDD1FF] border border-[#7953C7]/35 text-[#30264A] text-[13.5px] sm:text-[14px] font-body font-800 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0 shadow-sm"
    >
      <Volume2 className="w-4 h-4 text-[#7953C7]" />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
