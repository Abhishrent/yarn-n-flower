import React, { useState } from 'react';

export function UIOverlay({ inputValue, setInputValue, onMorph }) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{
      position: 'fixed',
      bottom: '40px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 10,
      display: 'flex',
      gap: '0',
      alignItems: 'center',
      background: 'rgba(253,249,245,0.85)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: `1.5px solid ${focused ? 'rgba(201,124,80,0.5)' : 'rgba(201,124,80,0.18)'}`,
      borderRadius: '40px',
      boxShadow: focused
        ? '0 8px 32px rgba(201,124,80,0.22), 0 0 0 3px rgba(201,124,80,0.08)'
        : '0 4px 20px rgba(58,48,40,0.1)',
      transition: 'box-shadow 0.3s, border-color 0.3s',
      overflow: 'hidden',
    }}>
      <span style={{
        paddingLeft: '18px',
        fontSize: '16px',
        flexShrink: 0,
        lineHeight: 1,
        userSelect: 'none',
      }}>🧶</span>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') onMorph(); }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Type to morph the yarn…"
        aria-label="Yarn morph text input"
        style={{
          padding: '12px 14px',
          border: 'none',
          background: 'transparent',
          outline: 'none',
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          color: 'var(--ink)',
          width: '220px',
        }}
      />
      <button
        onClick={onMorph}
        aria-label="Morph yarn into text"
        style={{
          padding: '10px 22px',
          margin: '4px',
          background: 'var(--terracotta)',
          color: 'white',
          border: 'none',
          borderRadius: '32px',
          cursor: 'pointer',
          fontFamily: 'var(--font-body)',
          fontSize: '13px',
          fontWeight: 600,
          letterSpacing: '0.02em',
          boxShadow: '0 2px 10px rgba(201,124,80,0.3)',
          transition: 'all 0.25s ease',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--terra-deep)'; e.currentTarget.style.transform = 'scale(1.03)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'var(--terracotta)'; e.currentTarget.style.transform = 'scale(1)'; }}
      >
        Morph ✦
      </button>
    </div>
  );
}
