import React from 'react';

export function ScrollContainer() {
  return (
    <div style={{
      height: '300vh',
      width: '100%',
      position: 'relative',
      zIndex: 1, // Above canvas to allow scrolling, but pointer-events handle interactions
      pointerEvents: 'none' // Allow canvas underneath to get mouse events if needed
    }}>
    </div>
  );
}
