import { useEffect, useRef, useState } from 'react';
import { WatercolorBlobs } from './WatercolorBlobs';

interface FrameMaskOverlayProps {
  opacity: number;
}

/** 
 * Fixed overlay that renders the watercolor background ONLY in the 24px margin
 * strip around the viewport edge. A dynamically-sized SVG mask punches a
 * rounded-corner hole (rx=8, inset=24px) in the centre so the sharp corners
 * of the page can never peek through the yarn string's curved border.
 */
export function FrameMaskOverlay({ opacity }: FrameMaskOverlayProps) {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const maskId = useRef(`frame-mask-${Math.random().toString(36).slice(2)}`);

  useEffect(() => {
    const onResize = () =>
      setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { w, h } = size;
  const inset = 24;
  const radius = 13;
  const id = maskId.current;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 15,
        pointerEvents: 'none',
        opacity,
        willChange: 'opacity',
      }}
    >
      {/* Hidden SVG that defines the frame mask in absolute pixel coords */}
      <svg
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
        aria-hidden="true"
      >
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            {/* White = show this area */}
            <rect x="0" y="0" width={w} height={h} fill="white" />
            {/* Black = hide this area (the rounded-corner inner window) */}
            <rect
              x={inset}
              y={inset}
              width={w - inset * 2}
              height={h - inset * 2}
              rx={radius}
              ry={radius}
              fill="black"
            />
          </mask>
        </defs>
      </svg>

      {/* WatercolorBlobs masked to show only in the border strip */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          WebkitMask: `url(#${id})`,
          mask: `url(#${id})`,
        }}
      >
        <WatercolorBlobs />
      </div>
    </div>
  );
}
