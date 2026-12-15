import React from 'react';
import { BgSymbols } from '../TopNav.jsx';

export function PhaseShell({ children, className = '' }) {
  return (
    <div
      className={`flex-1 w-full flex flex-col items-center justify-center px-3 sm:px-6 py-3 sm:py-5 relative select-none z-10 ${className}`}
    >
      <BgSymbols />
      {children}
    </div>
  );
}
