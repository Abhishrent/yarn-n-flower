import React from 'react';

/**
 * Invisible scroll spacer — height scales with the number of scenes
 * so each morph transition gets adequate scroll distance.
 */
export function ScrollContainer({ sceneCount = 1 }) {
  // Each scene transition gets ~200vh of scroll room, plus 100vh base
  const height = `${100 + sceneCount * 200}vh`;

  return (
    <div style={{
      height,
      width: '100%',
      position: 'relative',
      zIndex: 1,
      pointerEvents: 'none'
    }}>
    </div>
  );
}
