import React from 'react';
import { Volume2 } from 'lucide-react';

/**
 * Compact, unobtrusive audio replay button aligned with the purple cosmic pill aesthetic.
 */
export function QuestionReplayButton({ onReplay, muted, label = 'Replay' }) {
  return (
    <button
      type="button"
      disabled={muted}
      onClick={onReplay}
      title={muted ? 'Unmute audio in top bar to listen' : 'Replay question audio'}
      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-[#2a1760]/90 hover:bg-[#3b2085] border border-purple-400/45 text-purple-100 hover:text-white text-[13.5px] sm:text-sm font-display transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
    >
      <Volume2 className="w-4 h-4 text-amber-300" />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
