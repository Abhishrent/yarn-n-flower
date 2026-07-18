export interface RopeNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

export interface TargetPoint {
  x: number;
  y: number;
}

export interface TargetPosition {
  x: number;
  y: number;
}

export class RopePhysics {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  SEGS: number;
  TEXT_SEGS: number;
  START_IDX: number;

  W: number;
  H: number;
  nodes: RopeNode[];
  segLen: number;

  mouse: { x: number; y: number };
  targetPoints: TargetPoint[];
  textTotalLen: number;
  targetPosition: TargetPosition;

  morphProgress: number;
  isFlicked: boolean;
  hasInteracted: boolean;
  initialAnimationComplete: boolean;

  // Cached gradient — rebuilt only on resize, not every frame
  private _grad: CanvasGradient | null = null;

  // Cached vertical centre of targetPoints — recomputed only in setTargets(),
  // not on every frame in the 1001-point scan that used to live in update().
  private _targetCY: number = 0;

  // Sleep / dirty flag:
  // We sum squared velocities each frame and skip draw() when the rope has
  // settled below this threshold.  Kept generous so text-morph pull never
  // causes a missed frame.
  private _totalMoveSq: number = Infinity;
  private static readonly _SLEEP_THRESHOLD = 0.01;

  constructor(canvas: HTMLCanvasElement, SEGS: number, TEXT_SEGS: number, START_IDX: number) {
    this.canvas = canvas;
    // Keep alpha:true — this canvas is position:fixed over the entire page,
    // so it must remain transparent to show the content beneath the rope.
    this.ctx = canvas.getContext('2d', { alpha: true }) as CanvasRenderingContext2D;
    this.SEGS = SEGS;
    this.TEXT_SEGS = TEXT_SEGS;
    this.START_IDX = START_IDX;

    this.W = 0;
    this.H = 0;
    this.nodes = [];
    this.segLen = 0;

    this.mouse = { x: -9999, y: -9999 };
    this.targetPoints = [];
    this.textTotalLen = 0;
    this.targetPosition = { x: 0.5, y: 0.5 };

    this.morphProgress = 0;
    this.isFlicked = false;
    this.hasInteracted = false;
    this.initialAnimationComplete = false;
  }

  resize(w: number, h: number, pixelRatio: number) {
    // Cap DPR at 1.5 — on a retina display at fullscreen this halves the canvas
    // pixel count (from e.g. 3840×2160 → 2880×1620), massively reducing GPU load
    // while the string still looks crisp at CSS size.
    const dpr = Math.min(pixelRatio, 1.5);
    this.canvas.width  = w * dpr;
    this.canvas.height = h * dpr;
    this.ctx.scale(dpr, dpr);
    this.W = w;
    this.H = h;

    // Rebuild gradient for the new width
    this._grad = this.ctx.createLinearGradient(0, 0, w, 0);
    this._grad.addColorStop(0,   'rgb(200, 30, 30)');
    this._grad.addColorStop(0.5, 'rgb(160, 20, 20)');
    this._grad.addColorStop(1,   'rgb(200, 30, 30)');

    // Set static stroke properties once here instead of every draw() call.
    // lineWidth / lineCap / lineJoin never change, so re-setting them every
    // frame wastes time.
    this.ctx.lineWidth  = 2.4;
    this.ctx.lineCap    = 'round';
    this.ctx.lineJoin   = 'round';

    if (this.nodes.length === 0) {
      this.initRope();
    } else {
      // Re-anchor endpoints on resize
      this.nodes[0].x = 0;
      this.nodes[this.SEGS].x = w;
      if (this.targetPoints.length === 0) {
        this.segLen = this.W / this.SEGS;
      }
    }

    // Wake up after resize so the new layout is drawn at least once
    this._totalMoveSq = Infinity;
  }

  initRope() {
    this.nodes = [];
    const x0 = 0, x1 = this.W;
    this.segLen = (x1 - x0) / this.SEGS;
    for (let i = 0; i <= this.SEGS; i++) {
      const x = x0 + (i / this.SEGS) * (x1 - x0);
      const y = this.H * 0.5;
      this.nodes.push({ x, y, ox: x - 0.3, oy: y });
    }
    this.isFlicked = false;
  }

  startInitialAnimation() {
    this.isFlicked = true;
    this._totalMoveSq = Infinity; // ensure first frame draws
  }

  setMouse(x: number, y: number) {
    this.mouse.x = x;
    this.mouse.y = y;
    this._totalMoveSq = Infinity; // mouse moved — wake up
  }

  isTouchingRope() {
    const mx = this.mouse.x, my = this.mouse.y;
    for (let i = 0; i <= this.SEGS; i++) {
      const dx = this.nodes[i].x - mx;
      const dy = this.nodes[i].y - my;
      // Inlined distance-squared avoids Math.hypot call in hot loop
      if (dx * dx + dy * dy < 6400) return true; // 80² = 6400
    }
    return false;
  }

  setTargets(points: TargetPoint[], len: number, position: TargetPosition) {
    this.targetPoints  = points || [];
    this.textTotalLen  = len || 0;
    if (position) this.targetPosition = position;

    // Pre-compute vertical centre of the new target so update() doesn't
    // need to scan all 1001 points on every frame.
    if (this.targetPoints.length > 0) {
      let minY = Infinity, maxY = -Infinity;
      for (let i = 0; i < this.targetPoints.length; i++) {
        const y = this.targetPoints[i].y;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      this._targetCY = (minY + maxY) / 2;
    } else {
      this._targetCY = 0;
    }

    this._totalMoveSq = Infinity; // new target — wake up
  }

  setFlicked(value: boolean) {
    this.isFlicked = value;
    if (value) this._totalMoveSq = Infinity;
  }

  setMorphProgress(value: number) {
    this.morphProgress = value;
    this._totalMoveSq = Infinity;
  }

  setHasInteracted(value: boolean) {
    this.hasInteracted = value;
  }

  /** Returns true when there is enough motion to justify a redraw. */
  get isAwake(): boolean {
    return this._totalMoveSq > RopePhysics._SLEEP_THRESHOLD;
  }

  update() {
    if (this.isFlicked && this.morphProgress < 1) {
      this.morphProgress = Math.min(1, this.morphProgress + 0.005);
      if (!this.hasInteracted && this.morphProgress === 1) {
        this.initialAnimationComplete = true;
      }
    }

    // Hoist the morph condition and pre-compute offsets once outside the node
    // loop — previously these were re-evaluated 1 200× per frame.
    const hasMorphTarget = this.isFlicked && this.targetPoints.length > 0;
    let offsetX = 0, offsetY = 0;
    if (hasMorphTarget) {
      const targetSegLen = this.textTotalLen / this.SEGS;
      this.segLen += (targetSegLen - this.segLen) * 0.02;
      // Use the pre-cached _targetCY instead of scanning all points
      offsetX = this.W * this.targetPosition.x;
      offsetY = (this.H * this.targetPosition.y) - this._targetCY;
    }

    const startIdx = this.START_IDX;
    const endIdx   = startIdx + this.TEXT_SEGS;
    const mp       = this.morphProgress;
    const ts       = this.TEXT_SEGS;
    const tpts     = this.targetPoints;
    const mx       = this.mouse.x;
    const my       = this.mouse.y;

    let moveSq = 0;

    for (let i = 0; i <= this.SEGS; i++) {
      const n  = this.nodes[i];
      const vx = (n.x - n.ox) * 0.97;
      const vy = (n.y - n.oy) * 0.97;
      n.ox = n.x; n.oy = n.y;
      n.x += vx;
      n.y += vy + 0.05;

      if (hasMorphTarget && i >= startIdx && i <= endIdx) {
        const tIdx = i - startIdx;
        const tp = tpts[tIdx];
        if (tp) {
          const tx = tp.x + offsetX;
          const ty = tp.y + offsetY;
          const nodeStrength = Math.max(0, Math.min(1, (mp - tIdx / ts) * 8));
          n.x += (tx - n.x) * 0.5 * nodeStrength;
          n.y += (ty - n.y) * 0.5 * nodeStrength;
        }
      }

      // Mouse repulsion — inlined sqrt avoids Math.hypot overhead
      const mdx = n.x - mx, mdy = n.y - my;
      const distSq = mdx * mdx + mdy * mdy;
      if (distSq < 6400 && distSq > 0.01) { // 80² = 6400
        const d = Math.sqrt(distSq);
        const f = ((80 - d) / 80) * 7;
        n.x += (mdx / d) * f;
        n.y += (mdy / d) * f;
      }

      moveSq += vx * vx + vy * vy;
    }

    // 4 constraint iterations is sufficient for smooth visual quality at 1200 segs.
    // Inlined sqrt instead of Math.hypot saves ~15% in this hot path.
    const sl = this.segLen;
    for (let iter = 0; iter < 4; iter++) {
      for (let i = 0; i < this.SEGS; i++) {
        const a = this.nodes[i], b = this.nodes[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d  = Math.sqrt(dx * dx + dy * dy) || 0.001;
        const diff = (d - sl) / d * 0.5;
        a.x += dx * diff; a.y += dy * diff;
        b.x -= dx * diff; b.y -= dy * diff;
      }
      if (this.nodes[0]) {
        this.nodes[0].x = 0;
        this.nodes[0].y = this.H * 0.5;
      }
      if (this.nodes[this.SEGS]) {
        this.nodes[this.SEGS].x = this.W;
        this.nodes[this.SEGS].y = this.H * 0.5;
      }
    }

    this._totalMoveSq = moveSq;
  }

  draw() {
    this.ctx.clearRect(0, 0, this.W, this.H);
    if (this.nodes.length === 0) return;

    // Use cached gradient (rebuilt on resize, not every frame)
    this.ctx.strokeStyle = this._grad ?? this.ctx.createLinearGradient(0, 0, this.W, 0);

    // lineWidth / lineCap / lineJoin are set once in resize() — no need to
    // repeat them here every frame.
    this.ctx.beginPath();
    this.ctx.moveTo(this.nodes[0].x, this.nodes[0].y);
    for (let i = 1; i < this.nodes.length - 1; i++) {
      const mx = (this.nodes[i].x + this.nodes[i + 1].x) * 0.5;
      const my = (this.nodes[i].y + this.nodes[i + 1].y) * 0.5;
      this.ctx.quadraticCurveTo(this.nodes[i].x, this.nodes[i].y, mx, my);
    }
    this.ctx.lineTo(this.nodes[this.SEGS].x, this.nodes[this.SEGS].y);
    this.ctx.stroke();
  }
}
