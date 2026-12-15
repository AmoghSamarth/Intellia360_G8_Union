import React from 'react';

/**
 * Reusable dynamic SVG Venn Diagram renderer for Practice & Simulation questions.
 * Modes: 'overlapping' | 'disjoint' | 'subset' | 'counts'
 */
export function VennDiagram({ diagramData, width = 320, height = 180 }) {
  if (!diagramData) return null;

  const { mode = 'overlapping' } = diagramData;

  if (mode === 'disjoint') {
    const { aOnly = [], bOnly = [] } = diagramData;
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 320 175"
        className="max-w-full h-auto drop-shadow-[0_0_16px_rgba(56,189,248,0.28)]"
      >
        <rect x="8" y="8" width="304" height="159" rx="18" fill="rgba(26, 10, 57, 0.78)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
        <text x="20" y="26" fill="#94a3b8" fontSize="12" fontWeight="900">U</text>

        <circle cx="96" cy="92" r="54" fill="rgba(56, 189, 248, 0.16)" stroke="#38bdf8" strokeWidth="3" />
        <text x="96" y="32" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">Set A</text>
        <text x="96" y="96" fill="#ffffff" fontSize="14.5" fontWeight="900" textAnchor="middle">
          {aOnly.join(', ')}
        </text>

        <circle cx="224" cy="92" r="54" fill="rgba(192, 132, 252, 0.16)" stroke="#c084fc" strokeWidth="3" />
        <text x="224" y="32" fill="#c084fc" fontSize="13" fontWeight="900" textAnchor="middle">Set B</text>
        <text x="224" y="96" fill="#ffffff" fontSize="14.5" fontWeight="900" textAnchor="middle">
          {bOnly.join(', ')}
        </text>
      </svg>
    );
  }

  if (mode === 'subset') {
    const { inner = [], outerOnly = [] } = diagramData;
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 320 175"
        className="max-w-full h-auto drop-shadow-[0_0_16px_rgba(192,132,252,0.28)]"
      >
        <rect x="8" y="8" width="304" height="159" rx="18" fill="rgba(26, 10, 57, 0.78)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
        <circle cx="160" cy="92" r="70" fill="rgba(192, 132, 252, 0.16)" stroke="#c084fc" strokeWidth="3" />
        <text x="222" y="36" fill="#c084fc" fontSize="13" fontWeight="900">Set Q</text>
        <text x="160" y="45" fill="#e2e8f0" fontSize="13.5" fontWeight="900" textAnchor="middle">
          {outerOnly.join(', ')}
        </text>

        <circle cx="160" cy="106" r="38" fill="rgba(56, 189, 248, 0.22)" stroke="#38bdf8" strokeWidth="3" />
        <text x="160" y="90" fill="#38bdf8" fontSize="12" fontWeight="900" textAnchor="middle">Set P</text>
        <text x="160" y="114" fill="#facc15" fontSize="14.5" fontWeight="900" textAnchor="middle">
          {inner.join(', ')}
        </text>
      </svg>
    );
  }

  if (mode === 'counts') {
    const {
      labelA = 'A',
      labelB = 'B',
      aOnlyCount = 0,
      overlapCount = 0,
      bOnlyCount = 0,
    } = diagramData;
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 320 175"
        className="max-w-full h-auto drop-shadow-[0_0_16px_rgba(250,204,21,0.28)]"
      >
        <rect x="8" y="8" width="304" height="159" rx="18" fill="rgba(26, 10, 57, 0.78)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
        <circle cx="122" cy="94" r="58" fill="rgba(56, 189, 248, 0.18)" stroke="#38bdf8" strokeWidth="3" />
        <circle cx="198" cy="94" r="58" fill="rgba(192, 132, 252, 0.18)" stroke="#c084fc" strokeWidth="3" />
        <text x="95" y="29" fill="#38bdf8" fontSize="12" fontWeight="900" textAnchor="middle">{labelA} (A)</text>
        <text x="225" y="29" fill="#c084fc" fontSize="12" fontWeight="900" textAnchor="middle">{labelB} (B)</text>

        <text x="94" y="98" fill="#ffffff" fontSize="18" fontWeight="900" textAnchor="middle">{aOnlyCount}</text>
        <text x="160" y="98" fill="#facc15" fontSize="18" fontWeight="900" textAnchor="middle">{overlapCount}</text>
        <text x="226" y="98" fill="#ffffff" fontSize="18" fontWeight="900" textAnchor="middle">{bOnlyCount}</text>
        <text x="160" y="120" fill="#fef08a" fontSize="10.5" fontWeight="800" textAnchor="middle">both</text>
      </svg>
    );
  }

  // Default: overlapping elements
  const { aOnly = [], overlap = [], bOnly = [], outside = [] } = diagramData;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 320 175"
      className="max-w-full h-auto drop-shadow-[0_0_16px_rgba(56,189,248,0.28)]"
    >
      <rect x="8" y="8" width="304" height="159" rx="18" fill="rgba(26, 10, 57, 0.8)" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
      <text x="20" y="26" fill="#94a3b8" fontSize="12" fontWeight="900">U</text>

      <circle cx="122" cy="92" r="57" fill="rgba(56, 189, 248, 0.18)" stroke="#38bdf8" strokeWidth="3" />
      <circle cx="198" cy="92" r="57" fill="rgba(192, 132, 252, 0.18)" stroke="#c084fc" strokeWidth="3" />

      <text x="92" y="28" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">A</text>
      <text x="228" y="28" fill="#c084fc" fontSize="13" fontWeight="900" textAnchor="middle">B</text>

      <text x="92" y="96" fill="#ffffff" fontSize="14.5" fontWeight="900" textAnchor="middle">
        {aOnly.join(', ')}
      </text>
      <text x="160" y="96" fill="#facc15" fontSize="15.5" fontWeight="900" textAnchor="middle">
        {overlap.join(', ')}
      </text>
      <text x="228" y="96" fill="#ffffff" fontSize="14.5" fontWeight="900" textAnchor="middle">
        {bOnly.join(', ')}
      </text>

      {outside.length > 0 && (
        <text x="282" y="152" fill="#cbd5e1" fontSize="13" fontWeight="900" textAnchor="end">
          Outside: {outside.join(', ')}
        </text>
      )}
    </svg>
  );
}
