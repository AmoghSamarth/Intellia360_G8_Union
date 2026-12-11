import React from 'react';
import { BgSymbols } from '../TopNav.jsx';

export function PhaseShell({ children, className = '' }) {
  return (
    <div className={`flex-1 min-h-0 flex flex-col items-center justify-center p-2.5 sm:p-5 relative overflow-hidden select-none z-10 ${className}`}>
      <BgSymbols />
      {children}
    </div>
  );
}
