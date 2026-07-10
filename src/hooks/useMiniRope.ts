import { useEffect, useRef, RefObject } from 'react';

export interface RopeNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

export interface UseMiniRopeProps {
  startX: number;
  startY: number;
  length: number;
  segments?: number;
  eventAreaRef: RefObject<HTMLElement | null>;
  svgRef: RefObject<SVGSVGElement | null>;
  pathRef: RefObject<SVGPathElement | null>;
  tagRef: RefObject<HTMLElement | null>;
}

/**
 * useMiniRope — Verlet-physics mini rope with dangling tag.
 *
 * The rope is anchored at (startX, startY) in SVG-space of the `svgRef`.
 * Mouse events are captured on the whole `eventAreaRef` (the card),
 * but coordinates are remapped into the `svgRef`'s local space.
 *
 * The `tagRef` is moved via CSS transform: translate + rotate, where
 * the translation is expressed in the coordinate system of the SVG container div.
 */
export function useMiniRope({
  startX,
  startY,
  length,
  segments = 6,
  eventAreaRef,   // the card element — captures mouse events
  svgRef,         // the <svg> element — coordinate space for the rope path
  pathRef,        // <path> inside the SVG
  tagRef,         // price tag DOM element
}: UseMiniRopeProps) {
  const nodesRef  = useRef<RopeNode[]>([]);
  const rafRef    = useRef<number | null>(null);
  const mouseRef  = useRef({ x: -9999, y: -9999 });
  const segLen    = length / segments;

  // ── Init nodes ────────────────────────────────────────────
  useEffect(() => {
    const nodes: RopeNode[] = [];
    for (let i = 0; i <= segments; i++) {
      const y = startY + i * segLen;
      nodes.push({ x: startX, y, ox: startX, oy: y });
    }
    nodesRef.current = nodes;
  }, [startX, startY, segments, segLen]); // eslint-disable-line

  // ── Physics loop + event listeners ────────────────────────
  useEffect(() => {
    const card = eventAreaRef?.current;
    const svg  = svgRef?.current;
    if (!card || !svg) return;

    // Remap page coords → SVG local coords
    const setMouse = (cx: number, cy: number) => {
      const rect = svg.getBoundingClientRect();
      mouseRef.current = {
        x: (cx - rect.left) * (svg.viewBox.baseVal.width  / rect.width),
        y: (cy - rect.top)  * (svg.viewBox.baseVal.height / rect.height),
      };
    };

    const onMove  = (e: MouseEvent) => setMouse(e.clientX, e.clientY);
    const onLeave = ()  => { mouseRef.current = { x: -9999, y: -9999 }; };

    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);

    // ── RAF tick ──────────────────────────────────────────
    const tick = () => {
      rafRef.current = requestAnimationFrame(tick);
      const nodes = nodesRef.current;
      if (!nodes?.length) return;

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      // Verlet integrate (skip node 0 — it's pinned)
      for (let i = 1; i <= segments; i++) {
        const n  = nodes[i];
        const vx = (n.x - n.ox) * 0.95;
        const vy = (n.y - n.oy) * 0.95;
        n.ox = n.x;
        n.oy = n.y;
        n.x += vx;
        n.y += vy + 0.35; // gravity

        // Mouse repulsion
        const dx   = n.x - mx;
        const dy   = n.y - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 55 && dist > 0) {
          const f = ((55 - dist) / 55) * 4;
          n.x += (dx / dist) * f;
          n.y += (dy / dist) * f;
        }
      }

      // Distance constraints (XPBD-style, 12 iters)
      for (let iter = 0; iter < 12; iter++) {
        for (let i = 0; i < segments; i++) {
          const a  = nodes[i];
          const b  = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d  = Math.hypot(dx, dy) || 0.001;
          const k  = (d - segLen) / d * 0.5;
          if (i > 0) { a.x += dx * k; a.y += dy * k; }
          b.x -= dx * k;
          b.y -= dy * k;
        }
        // Re-pin anchor
        nodes[0].x = startX;
        nodes[0].y = startY;
      }

      // ── Draw rope path ──────────────────────────────────
      if (pathRef?.current) {
        let d = `M ${nodes[0].x.toFixed(2)} ${nodes[0].y.toFixed(2)}`;
        for (let i = 1; i < segments; i++) {
          const mx2 = ((nodes[i].x + nodes[i + 1].x) / 2).toFixed(2);
          const my2 = ((nodes[i].y + nodes[i + 1].y) / 2).toFixed(2);
          d += ` Q ${nodes[i].x.toFixed(2)} ${nodes[i].y.toFixed(2)} ${mx2} ${my2}`;
        }
        const last = nodes[segments];
        d += ` L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`;
        pathRef.current.setAttribute('d', d);
      }

      // ── Position & rotate tag ───────────────────────────
      if (tagRef?.current && svg) {
        const last = nodes[segments];
        const prev = nodes[segments - 1];

        // Convert SVG-local coords → pixel offsets inside the svg container
        const svgRect   = svg.getBoundingClientRect();
        const vb        = svg.viewBox.baseVal;
        const scaleX    = svgRect.width  / vb.width;
        const scaleY    = svgRect.height / vb.height;

        const tagPxX = last.x * scaleX;
        const tagPxY = last.y * scaleY;

        // Angle of last rope segment
        const dx    = last.x - prev.x;
        const dy    = last.y - prev.y;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI) - 90;

        // The tag's transformOrigin is "23px 8px" (centre of hole)
        tagRef.current.style.transform =
          `translate(${tagPxX.toFixed(2)}px, ${tagPxY.toFixed(2)}px) rotate(${angle.toFixed(2)}deg)`;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [startX, startY, segLen, segments, eventAreaRef, svgRef, pathRef, tagRef]);
}
