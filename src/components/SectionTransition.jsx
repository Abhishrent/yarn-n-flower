import React, { useEffect, useRef, useState } from 'react';

/**
 * SectionTransition — cinematic "fabric tear" between hero and shop.
 *
 * On scroll-into-view:
 *  1. Two jagged diagonal halves split apart (top-left & bottom-right)
 *  2. Animated yarn threads race across the seam
 *  3. A radial terracotta bloom pulses through the gap
 *  4. Fine particle sparks scatter
 */
export function SectionTransition() {
  const ref = useRef(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Generate deterministic yarn thread paths
  const threads = Array.from({ length: 18 }, (_, i) => {
    const yBase = 20 + i * 8;           // spread across the height
    const wobble = (i % 3) * 12;
    const delay = i * 0.07;
    const dur = 0.55 + (i % 4) * 0.08;
    const thick = i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1.2;
    const color = i % 4 === 0
      ? '#c97c50'
      : i % 4 === 1
      ? '#d4a5a5'
      : i % 4 === 2
      ? '#8fad8f'
      : '#e0c4a8';
    return { yBase, wobble, delay, dur, thick, color };
  });

  // Particle sparks
  const sparks = Array.from({ length: 28 }, (_, i) => ({
    x: 20 + (i * 61) % 80,
    y: 10 + (i * 37) % 80,
    r: 1 + (i % 3) * 1.2,
    delay: 0.2 + i * 0.04,
    dur: 0.6 + (i % 5) * 0.1,
    color: i % 3 === 0 ? '#c97c50' : i % 3 === 1 ? '#d4a5a5' : '#e8d5c0',
  }));

  return (
    <div
      ref={ref}
      style={{
        position: 'relative',
        width: '100%',
        height: '180px',
        overflow: 'hidden',
        isolation: 'isolate',
        zIndex: 3,
      }}
    >
      {/* ── Radial bloom glow ── */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: triggered ? '800px' : '0px',
          height: triggered ? '800px' : '0px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(201,124,80,0.28) 0%, rgba(212,165,165,0.12) 40%, transparent 70%)',
          transition: triggered ? 'width 1.1s cubic-bezier(0.22,1,0.36,1) 0.1s, height 1.1s cubic-bezier(0.22,1,0.36,1) 0.1s' : 'none',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* ── Top-left tear panel ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'var(--cream)',
          clipPath: 'polygon(0 0, 100% 0, 62% 100%, 0 100%)',
          transform: triggered ? 'translateX(-100%)' : 'translateX(0)',
          transition: triggered
            ? 'transform 0.85s cubic-bezier(0.76,0,0.24,1) 0.05s'
            : 'none',
          zIndex: 4,
          willChange: 'transform',
        }}
      >
        {/* Subtle texture grain */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(201,124,80,0.03) 2px, rgba(201,124,80,0.03) 4px)',
        }} />
      </div>

      {/* ── Bottom-right tear panel ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'var(--cream)',
          clipPath: 'polygon(62% 0, 100% 0, 100% 100%, 0 100%)',
          transform: triggered ? 'translateX(100%)' : 'translateX(0)',
          transition: triggered
            ? 'transform 0.85s cubic-bezier(0.76,0,0.24,1) 0.05s'
            : 'none',
          zIndex: 4,
          willChange: 'transform',
        }}
      >
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(201,124,80,0.03) 2px, rgba(201,124,80,0.03) 4px)',
        }} />
      </div>

      {/* ── Yarn threads SVG ── */}
      <svg
        viewBox="0 0 200 160"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 5,
          overflow: 'visible',
        }}
      >
        <defs>
          <filter id="yt-blur">
            <feGaussianBlur stdDeviation="0.4" />
          </filter>
          {/* Glow for the seam line */}
          <filter id="seam-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Seam glow line (diagonal) */}
        {triggered && (
          <line
            x1="124" y1="0" x2="62" y2="160"
            stroke="rgba(201,124,80,0.55)"
            strokeWidth="6"
            filter="url(#seam-glow)"
            style={{
              opacity: 0,
              animation: `seamReveal 0.9s cubic-bezier(0.22,1,0.36,1) 0.25s forwards`,
            }}
          />
        )}

        {/* Yarn threads */}
        {triggered && threads.map((t, i) => {
          const y1 = t.yBase;
          const y2 = t.yBase + t.wobble;
          const xMid = 62 + ((y1 / 160) * 62); // tracks the diagonal seam
          return (
            <path
              key={i}
              d={`M -10,${y1} Q ${xMid},${(y1 + y2) / 2 + (i % 2 === 0 ? 6 : -6)} 210,${y2}`}
              fill="none"
              stroke={t.color}
              strokeWidth={t.thick}
              strokeLinecap="round"
              filter="url(#yt-blur)"
              style={{
                strokeDasharray: 300,
                strokeDashoffset: 300,
                animation: `threadDraw ${t.dur}s cubic-bezier(0.4,0,0.2,1) ${t.delay + 0.15}s forwards`,
                opacity: 0.85,
              }}
            />
          );
        })}

        {/* Particle sparks */}
        {triggered && sparks.map((s, i) => (
          <circle
            key={i}
            cx={s.x * 2}
            cy={s.y * 1.6}
            r={s.r}
            fill={s.color}
            style={{
              opacity: 0,
              animation: `sparkPop ${s.dur}s ease-out ${s.delay}s forwards`,
            }}
          />
        ))}

        <style>{`
          @keyframes threadDraw {
            from { stroke-dashoffset: 300; opacity: 0; }
            10%  { opacity: 0.9; }
            to   { stroke-dashoffset: 0; opacity: 0; }
          }
          @keyframes sparkPop {
            0%   { opacity: 0;   transform: scale(0); }
            30%  { opacity: 1;   transform: scale(1.6); }
            100% { opacity: 0;   transform: scale(0.4) translateY(-8px); }
          }
          @keyframes seamReveal {
            from { opacity: 0; }
            30%  { opacity: 1; }
            to   { opacity: 0; }
          }
        `}</style>
      </svg>

      {/* ── Gradient bridge between hero dark and shop cream ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(253,249,245,0) 0%, var(--rose-light) 100%)',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />

      {/* ── Ornamental center emblem ── */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: triggered
            ? 'translate(-50%, -50%) scale(1) rotate(0deg)'
            : 'translate(-50%, -50%) scale(0) rotate(-180deg)',
          transition: triggered
            ? 'transform 0.8s cubic-bezier(0.34,1.56,0.64,1) 0.55s'
            : 'none',
          zIndex: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px',
        }}
      >
        <svg viewBox="0 0 64 64" width="64" height="64" style={{ overflow: 'visible' }}>
          <defs>
            <radialGradient id="emblem-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(201,124,80,0.3)" />
              <stop offset="100%" stopColor="rgba(201,124,80,0)" />
            </radialGradient>
          </defs>
          {/* Glow halo */}
          <circle cx="32" cy="32" r="30" fill="url(#emblem-glow)" />
          {/* Outer ring */}
          <circle cx="32" cy="32" r="22" fill="var(--cream)" stroke="var(--terracotta)" strokeWidth="1.5" />
          {/* Flower petals */}
          {[0,60,120,180,240,300].map((angle, i) => (
            <ellipse
              key={i}
              cx={32 + 11 * Math.cos((angle - 90) * Math.PI / 180)}
              cy={32 + 11 * Math.sin((angle - 90) * Math.PI / 180)}
              rx="5"
              ry="8"
              fill={i % 2 === 0 ? 'var(--terracotta)' : 'var(--rose)'}
              opacity="0.85"
              transform={`rotate(${angle}, ${32 + 11 * Math.cos((angle - 90) * Math.PI / 180)}, ${32 + 11 * Math.sin((angle - 90) * Math.PI / 180)})`}
            />
          ))}
          {/* Center dot */}
          <circle cx="32" cy="32" r="5" fill="var(--cream)" />
          <circle cx="32" cy="32" r="3" fill="var(--terracotta)" />
        </svg>
      </div>
    </div>
  );
}
