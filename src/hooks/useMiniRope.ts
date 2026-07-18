import { useEffect, useRef, RefObject } from 'react';

export interface RopeNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

// ── Shared global RAF dispatcher ─────────────────────────────────────────────
// All useMiniRope instances register a tick callback here so the browser fires
// one requestAnimationFrame per frame total, not one per card.
// Each subscriber can be independently paused (e.g. when the card scrolls
// off-screen) without unsubscribing from the pool.
type TickFn = () => void;

interface Subscriber {
  fn: TickFn;
  active: boolean;  // false = paused (off-screen), tick is skipped but kept in pool
}

const _subscribers = new Map<TickFn, Subscriber>();
let   _rafId: number | null = null;

function _loop() {
  _subscribers.forEach(sub => { if (sub.active) sub.fn(); });
  _rafId = requestAnimationFrame(_loop);
}
function _subscribe(fn: TickFn) {
  _subscribers.set(fn, { fn, active: true });
  if (_rafId === null) _rafId = requestAnimationFrame(_loop);
}
function _unsubscribe(fn: TickFn) {
  _subscribers.delete(fn);
  if (_subscribers.size === 0 && _rafId !== null) {
    cancelAnimationFrame(_rafId);
    _rafId = null;
  }
}
function _setPaused(fn: TickFn, paused: boolean) {
  const sub = _subscribers.get(fn);
  if (sub) sub.active = !paused;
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
 *
 * Performance notes:
 * - All cards share ONE requestAnimationFrame via the global dispatcher above.
 * - Cards that are off-screen are individually paused via IntersectionObserver
 *   so their physics tick is skipped without removing them from the pool.
 * - getBoundingClientRect is called only in the mousemove handler (pointer
 *   events only), never inside the animation tick.
 * - SVG tag scale factors are precomputed once at setup; no DOM reads in tick.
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

    // Precompute SVG viewBox dimensions — these never change at runtime.
    // The SVG has width="60" height="160" viewBox="0 0 60 160", so the
    // pixel→SVG scale is always 1.0 and we can use node coords directly as px.
    const vbW = svg.viewBox.baseVal.width;   // 60
    const vbH = svg.viewBox.baseVal.height;  // 160
    // intrinsicW / intrinsicH are the CSS px dimensions of the SVG element.
    // Since the SVG uses fixed width/height attrs these equal vbW/vbH, making
    // scaleX=1 and scaleY=1 — but we keep the division so it stays correct
    // if the SVG is ever resized.
    const intrinsicW = svg.width.baseVal.value || vbW;
    const intrinsicH = svg.height.baseVal.value || vbH;
    const tagScaleX  = intrinsicW / vbW;  // always 1.0 for this SVG
    const tagScaleY  = intrinsicH / vbH;  // always 1.0 for this SVG

    // Mouse handler: getBoundingClientRect() here is fine — it fires on pointer
    // events only, not every animation frame, so it doesn't force layout in the
    // hot path. Scroll position is always fresh because we read it on each event.
    const setMouse = (cx: number, cy: number) => {
      const rect   = svg.getBoundingClientRect();
      const scaleX = vbW / rect.width;
      const scaleY = vbH / rect.height;
      mouseRef.current = {
        x: (cx - rect.left) * scaleX,
        y: (cy - rect.top)  * scaleY,
      };
    };

    const onMove  = (e: MouseEvent) => setMouse(e.clientX, e.clientY);
    const onLeave = ()  => { mouseRef.current = { x: -9999, y: -9999 }; };

    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);

    // ── Per-frame tick (runs inside the shared global RAF loop) ───────────
    const tick: TickFn = () => {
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

        // Mouse repulsion — inlined sqrt avoids Math.hypot overhead
        const dx   = n.x - mx;
        const dy   = n.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 55 && dist > 0) {
          const f = ((55 - dist) / 55) * 4;
          n.x += (dx / dist) * f;
          n.y += (dy / dist) * f;
        }
      }

      // Distance constraints — 4 iterations is plenty for a 6-7 seg rope.
      // Inlined sqrt + cached segLen avoids repeated property lookups.
      const sl = segLen;
      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < segments; i++) {
          const a  = nodes[i];
          const b  = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d  = Math.sqrt(dx * dx + dy * dy) || 0.001;
          const k  = (d - sl) / d * 0.5;
          if (i > 0) { a.x += dx * k; a.y += dy * k; }
          b.x -= dx * k;
          b.y -= dy * k;
        }
        // Re-pin anchor
        nodes[0].x = startX;
        nodes[0].y = startY;
      }

      // ── Draw rope path ──────────────────────────────────
      // Use integer rounding (~~) instead of toFixed() to avoid string allocs.
      const r = (v: number) => Math.round(v * 100) / 100;
      if (pathRef?.current) {
        let d = `M ${r(nodes[0].x)} ${r(nodes[0].y)}`;
        for (let i = 1; i < segments; i++) {
          const qx = r((nodes[i].x + nodes[i + 1].x) / 2);
          const qy = r((nodes[i].y + nodes[i + 1].y) / 2);
          d += ` Q ${r(nodes[i].x)} ${r(nodes[i].y)} ${qx} ${qy}`;
        }
        const last = nodes[segments];
        d += ` L ${r(last.x)} ${r(last.y)}`;
        pathRef.current.setAttribute('d', d);
      }

      // ── Position & rotate tag ───────────────────────────
      if (tagRef?.current && svg) {
        const last = nodes[segments];
        const prev = nodes[segments - 1];

        // Use pre-computed scale factors — no getBoundingClientRect in tick.
        // tagScaleX/Y are 1.0 for this SVG so this is essentially free.
        const tagPxX = last.x * tagScaleX;
        const tagPxY = last.y * tagScaleY;

        // Angle of last rope segment
        const dx    = last.x - prev.x;
        const dy    = last.y - prev.y;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI) - 90;

        tagRef.current.style.transform =
          `translate(${r(tagPxX)}px, ${r(tagPxY)}px) rotate(${Math.round(angle * 10) / 10}deg)`;
      }
    };

    // Register with the shared global RAF — one requestAnimationFrame for all cards
    _subscribe(tick);

    // ── Visibility-based pause ────────────────────────────────────────────
    // Skip the physics tick for cards that are fully outside the viewport.
    // This is the single biggest shop-section perf win: at 23 cards, only
    // the ~4-6 visible ones run their Verlet loop.
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => _setPaused(tick, !entry.isIntersecting),
      { rootMargin: '100px', threshold: 0 } // 100px lookahead so rope snaps in before visible
    );
    visibilityObserver.observe(card);

    return () => {
      _unsubscribe(tick);
      visibilityObserver.disconnect();
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
    };
  }, [startX, startY, segLen, segments, eventAreaRef, svgRef, pathRef, tagRef]);
}
