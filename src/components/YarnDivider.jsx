import React from 'react';

/**
 * Animated yarn-wave SVG divider between sections.
 * The wave is drawn as a continuous sinusoidal path in the brand terracotta.
 */
export function YarnDivider({ flip = false, color = '#c97c50', opacity = 0.35 }) {
  return (
    <div style={{
      width: '100%',
      lineHeight: 0,
      transform: flip ? 'scaleY(-1)' : 'none',
      pointerEvents: 'none',
      userSelect: 'none',
    }}>
      <svg
        viewBox="0 0 1440 56"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        style={{ display: 'block', width: '100%', height: '56px' }}
      >
        <path
          d="M0,28 C120,8 240,48 360,28 C480,8 600,48 720,28 C840,8 960,48 1080,28 C1200,8 1320,48 1440,28"
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          opacity={opacity}
          style={{
            strokeDasharray: '2000',
            strokeDashoffset: '2000',
            animation: 'yarnDrawIn 2s cubic-bezier(0.4,0,0.2,1) forwards',
          }}
        />
        {/* Second wave slightly offset */}
        <path
          d="M0,34 C120,14 240,54 360,34 C480,14 600,54 720,34 C840,14 960,54 1080,34 C1200,14 1320,54 1440,34"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity={opacity * 0.5}
          style={{
            strokeDasharray: '2000',
            strokeDashoffset: '2000',
            animation: 'yarnDrawIn 2.4s 0.2s cubic-bezier(0.4,0,0.2,1) forwards',
          }}
        />
        <style>{`
          @keyframes yarnDrawIn {
            to { stroke-dashoffset: 0; }
          }
        `}</style>
      </svg>
    </div>
  );
}
