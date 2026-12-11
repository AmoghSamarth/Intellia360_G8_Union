import React from 'react';
import { Volume2 } from 'lucide-react';

/**
 * Compact, unobtrusive question replay button matching the cosmic pill aesthetic.
 */
export function QuestionReplayButton({ onReplay, muted, label = 'Replay' }) {
  return (
    <button
      type="button"
      disabled={muted}
      onClick={onReplay}
      title={muted ? 'Unmute audio in top bar to listen' : 'Replay question audio'}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-950/80 hover:bg-purple-800/90 border border-purple-400/40 text-purple-200 hover:text-white text-[11px] sm:text-xs font-display font-800 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
    >
      <Volume2 className="w-3.5 h-3.5 text-amber-300" />
      <span>{label}</span>
    </button>
  );
}
