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

  constructor(canvas: HTMLCanvasElement, SEGS: number, TEXT_SEGS: number, START_IDX: number) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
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
    this.canvas.width = w * pixelRatio;
    this.canvas.height = h * pixelRatio;
    this.ctx.scale(pixelRatio, pixelRatio);
    this.W = w;
    this.H = h;
    
    if (this.nodes.length === 0) {
      this.initRope();
    } else {
      // Re-anchor endpoints on resize
      this.nodes[0].x = 0;
      this.nodes[this.SEGS].x = w;
      // Adjust segLen based on new width if we haven't reached morph targets yet
      if (this.targetPoints.length === 0) {
          this.segLen = this.W / this.SEGS;
      }
    }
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
  }

  setMouse(x: number, y: number) {
    this.mouse.x = x;
    this.mouse.y = y;
  }

  isTouchingRope() {
    for (let i = 0; i <= this.SEGS; i++) {
      const dx = this.nodes[i].x - this.mouse.x;
      const dy = this.nodes[i].y - this.mouse.y;
      if (Math.hypot(dx, dy) < 80) return true;
    }
    return false;
  }

  setTargets(points: TargetPoint[], len: number, position: TargetPosition) {
    this.targetPoints = points || [];
    this.textTotalLen = len || 0;
    if (position) this.targetPosition = position;
  }

  setFlicked(value: boolean) {
    this.isFlicked = value;
  }

  setMorphProgress(value: number) {
    this.morphProgress = value;
  }

  setHasInteracted(value: boolean) {
    this.hasInteracted = value;
  }

  update() {
    if (this.isFlicked && this.morphProgress < 1) {
      this.morphProgress = Math.min(1, this.morphProgress + 0.005);
      if (!this.hasInteracted && this.morphProgress === 1) {
        this.initialAnimationComplete = true;
      }
    }

    let offsetX = 0, offsetY = 0;
    if (this.isFlicked && this.targetPoints.length > 0) {
      const targetSegLen = this.textTotalLen / this.SEGS;
      this.segLen += (targetSegLen - this.segLen) * 0.02;

      let minY = Infinity, maxY = -Infinity;
      for (let p of this.targetPoints) {
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      let tcy = (minY === Infinity) ? 0 : (minY + maxY) / 2;

      offsetX = this.W * this.targetPosition.x; 
      offsetY = (this.H * this.targetPosition.y) - tcy; 
    }

    for (let i = 0; i <= this.SEGS; i++) {
      const n = this.nodes[i];
      const vx = (n.x - n.ox) * 0.97;
      const vy = (n.y - n.oy) * 0.97;
      n.ox = n.x; n.oy = n.y;
      n.x += vx;
      n.y += vy + 0.05;

      if (this.isFlicked && this.targetPoints.length > 0 && i >= this.START_IDX && i <= this.START_IDX + this.TEXT_SEGS) {
        const tIdx = i - this.START_IDX;
        const tp = this.targetPoints[tIdx];
        if (tp) {
          const tx = tp.x + offsetX;
          const ty = tp.y + offsetY;

          const nodeRatio = tIdx / this.TEXT_SEGS;
          const nodeStrength = Math.max(0, Math.min(1, (this.morphProgress - nodeRatio) * 8)); 

          n.x += (tx - n.x) * 0.5 * nodeStrength;
          n.y += (ty - n.y) * 0.5 * nodeStrength;
        }
      }

      const dx = n.x - this.mouse.x, dy = n.y - this.mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < 80 && d > 0.1) {
        const f = ((80 - d) / 80) * 7;
        n.x += (dx / d) * f;
        n.y += (dy / d) * f;
      }
    }

    for (let iter = 0; iter < 12; iter++) {
      for (let i = 0; i < this.SEGS; i++) {
        const a = this.nodes[i], b = this.nodes[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const diff = (d - this.segLen) / d * 0.5;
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
  }

  draw() {
    this.ctx.clearRect(0, 0, this.W, this.H);
    if (this.nodes.length === 0) return;

    // Fixed red rope color
    const grad = this.ctx.createLinearGradient(0, 0, this.W, 0);
    const mp = this.morphProgress; // still used for glow intensity
    grad.addColorStop(0,   'rgb(200, 30, 30)');
    grad.addColorStop(0.5, 'rgb(160, 20, 20)');
    grad.addColorStop(1,   'rgb(200, 30, 30)');

    this.ctx.beginPath();
    this.ctx.moveTo(this.nodes[0].x, this.nodes[0].y);
    for (let i = 1; i < this.nodes.length - 1; i++) {
      const mx = (this.nodes[i].x + this.nodes[i + 1].x) / 2;
      const my = (this.nodes[i].y + this.nodes[i + 1].y) / 2;
      this.ctx.quadraticCurveTo(this.nodes[i].x, this.nodes[i].y, mx, my);
    }
    this.ctx.lineTo(this.nodes[this.SEGS].x, this.nodes[this.SEGS].y);

    // Glow pass (wider, semi-transparent)
    this.ctx.shadowColor = `rgba(200, 30, 30, ${0.15 + mp * 0.2})`;
    this.ctx.shadowBlur = 8 + mp * 12;
    this.ctx.strokeStyle = grad;
    this.ctx.lineWidth = 2.4;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.stroke();
    this.ctx.shadowBlur = 0;
    this.ctx.shadowColor = 'transparent';
  }
}
