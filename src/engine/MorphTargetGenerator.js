import { GLYPHS } from '../constants/glyphs.js';
import { FLOWER_SVG } from '../constants/artwork.js';

const PATH_TOKEN_RE = /([a-zA-Z])|(-?\d*\.?\d+(?:e[-+]?\d+)?)/g;
const MIN_CURVE_STEPS = 6;
const MAX_CURVE_STEPS = 128;
const CURVE_STEP_PX = 4;

export const MorphTargetGenerator = {
  cache: new Map(),

  cacheKey(type, content, W, H) {
    return `${type}|${content}|${W}|${H}`;
  },

  getCachedTarget(type, content, W, H) {
    return this.cache.get(this.cacheKey(type, content, W, H));
  },

  generate(type, content, TEXT_SEGS, W, H) {
    // Check cache first
    const cached = this.getCachedTarget(type, content, W, H);
    if (cached) return cached;

    const flipY = type === 'text' ? -1 : 1;
    const rawPath = [];
    let currentX = 0;

    function pushPoint(x, y) {
      if (rawPath.length > 0) {
        const last = rawPath[rawPath.length - 1];
        if (last.x === x && last.y === y) return;
      }
      rawPath.push({ x, y });
    }

    function sampleLine(x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1;
      const d = Math.hypot(dx, dy);
      const steps = Math.max(MIN_CURVE_STEPS, Math.min(MAX_CURVE_STEPS, Math.ceil(d / CURVE_STEP_PX)));
      for (let i = 1; i <= steps; i++) {
        pushPoint(x1 + dx * (i / steps), y1 + dy * (i / steps));
      }
    }

    function sampleQuad(x1, y1, cx, cy, x2, y2) {
      const d1 = Math.hypot(cx - x1, cy - y1);
      const d2 = Math.hypot(x2 - cx, y2 - cy);
      const steps = Math.max(MIN_CURVE_STEPS, Math.min(MAX_CURVE_STEPS, Math.ceil((d1 + d2) / CURVE_STEP_PX)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, mt = 1 - t;
        pushPoint(
          mt * mt * x1 + 2 * mt * t * cx + t * t * x2,
          mt * mt * y1 + 2 * mt * t * cy + t * t * y2
        );
      }
    }

    function sampleCubic(x1, y1, c1x, c1y, c2x, c2y, x2, y2) {
      const d1 = Math.hypot(c1x - x1, c1y - y1);
      const d2 = Math.hypot(c2x - c1x, c2y - c1y);
      const d3 = Math.hypot(x2 - c2x, y2 - c2y);
      const steps = Math.max(MIN_CURVE_STEPS, Math.min(MAX_CURVE_STEPS, Math.ceil((d1 + d2 + d3) / CURVE_STEP_PX)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, mt = 1 - t;
        pushPoint(
          mt * mt * mt * x1 + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * x2,
          mt * mt * mt * y1 + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * y2
        );
      }
    }

    function appendGlyphPath(d, xOffset) {
      const tokens = [];
      d.replace(PATH_TOKEN_RE, (_, cmd, num) => {
        tokens.push(cmd ?? parseFloat(num));
        return '';
      });

      let i = 0, cmd = 'M';
      let cx = 0, cy = 0, sx = 0, sy = 0;
      let lastC2x = null, lastC2y = null, lastQ1x = null, lastQ1y = null;

      function nextIsNum() { return i < tokens.length && typeof tokens[i] === 'number'; }
      function readNum() { return tokens[i++]; }

      while (i < tokens.length) {
        const t = tokens[i++];
        if (typeof t === 'string') cmd = t;
        else i--;

        const abs = cmd === cmd.toUpperCase();
        const c = cmd.toUpperCase();

        if (c === 'M') {
          const x = readNum(), y = readNum();
          if (!Number.isFinite(x) || !Number.isFinite(y)) break;
          cx = abs ? x : cx + x; cy = abs ? y : cy + y;
          sx = cx; sy = cy;
          pushPoint(cx + xOffset, cy * flipY);
          cmd = abs ? 'L' : 'l';
          lastC2x = lastC2y = lastQ1x = lastQ1y = null;
          continue;
        }
        if (c === 'Z') {
          sampleLine(cx + xOffset, cy * flipY, sx + xOffset, sy * flipY);
          cx = sx; cy = sy;
          lastC2x = lastC2y = lastQ1x = lastQ1y = null;
          continue;
        }
        if (c === 'L') {
          while (nextIsNum()) {
            const x = readNum(), y = readNum();
            if (!Number.isFinite(x) || !Number.isFinite(y)) break;
            const nx = abs ? x : cx + x; const ny = abs ? y : cy + y;
            sampleLine(cx + xOffset, cy * flipY, nx + xOffset, ny * flipY);
            cx = nx; cy = ny;
          }
          lastC2x = lastC2y = lastQ1x = lastQ1y = null;
          continue;
        }
        if (c === 'H') {
          while (nextIsNum()) {
            const x = readNum(); if (!Number.isFinite(x)) break;
            const nx = abs ? x : cx + x;
            sampleLine(cx + xOffset, cy * flipY, nx + xOffset, cy * flipY);
            cx = nx;
          }
          lastC2x = lastC2y = lastQ1x = lastQ1y = null;
          continue;
        }
        if (c === 'V') {
          while (nextIsNum()) {
            const y = readNum(); if (!Number.isFinite(y)) break;
            const ny = abs ? y : cy + y;
            sampleLine(cx + xOffset, cy * flipY, cx + xOffset, ny * flipY);
            cy = ny;
          }
          lastC2x = lastC2y = lastQ1x = lastQ1y = null;
          continue;
        }
        if (c === 'C') {
          while (nextIsNum()) {
            const x1 = readNum(), y1 = readNum(), x2 = readNum(), y2 = readNum(), x = readNum(), y = readNum();
            if (![x1, y1, x2, y2, x, y].every(Number.isFinite)) break;
            const ax1 = abs ? x1 : cx + x1, ay1 = abs ? y1 : cy + y1;
            const ax2 = abs ? x2 : cx + x2, ay2 = abs ? y2 : cy + y2;
            const ax = abs ? x : cx + x, ay = abs ? y : cy + y;
            sampleCubic(cx + xOffset, cy * flipY, ax1 + xOffset, ay1 * flipY, ax2 + xOffset, ay2 * flipY, ax + xOffset, ay * flipY);
            cx = ax; cy = ay; lastC2x = ax2; lastC2y = ay2; lastQ1x = lastQ1y = null;
          }
          continue;
        }
        if (c === 'S') {
          while (nextIsNum()) {
            const x2 = readNum(), y2 = readNum(), x = readNum(), y = readNum();
            if (![x2, y2, x, y].every(Number.isFinite)) break;
            const ax2 = abs ? x2 : cx + x2, ay2 = abs ? y2 : cy + y2;
            const ax = abs ? x : cx + x, ay = abs ? y : cy + y;
            let ax1 = cx, ay1 = cy;
            if (lastC2x !== null && lastC2y !== null) { ax1 = cx + (cx - lastC2x); ay1 = cy + (cy - lastC2y); }
            sampleCubic(cx + xOffset, cy * flipY, ax1 + xOffset, ay1 * flipY, ax2 + xOffset, ay2 * flipY, ax + xOffset, ay * flipY);
            cx = ax; cy = ay; lastC2x = ax2; lastC2y = ay2; lastQ1x = lastQ1y = null;
          }
          continue;
        }
        if (c === 'Q') {
          while (nextIsNum()) {
            const x1 = readNum(), y1 = readNum(), x = readNum(), y = readNum();
            if (![x1, y1, x, y].every(Number.isFinite)) break;
            const ax1 = abs ? x1 : cx + x1, ay1 = abs ? y1 : cy + y1;
            const ax = abs ? x : cx + x, ay = abs ? y : cy + y;
            sampleQuad(cx + xOffset, cy * flipY, ax1 + xOffset, ay1 * flipY, ax + xOffset, ay * flipY);
            cx = ax; cy = ay; lastQ1x = ax1; lastQ1y = ay1; lastC2x = lastC2y = null;
          }
          continue;
        }
        if (c === 'T') {
          while (nextIsNum()) {
            const x = readNum(), y = readNum();
            if (![x, y].every(Number.isFinite)) break;
            const ax = abs ? x : cx + x, ay = abs ? y : cy + y;
            let ax1 = cx, ay1 = cy;
            if (lastQ1x !== null && lastQ1y !== null) { ax1 = cx + (cx - lastQ1x); ay1 = cy + (cy - lastQ1y); }
            sampleQuad(cx + xOffset, cy * flipY, ax1 + xOffset, ay1 * flipY, ax + xOffset, ay * flipY);
            cx = ax; cy = ay; lastQ1x = ax1; lastQ1y = ay1; lastC2x = lastC2y = null;
          }
          continue;
        }
      }
    }

    if (type === 'text') {
      for (const char of content) {
        const glyph = GLYPHS[char] || GLYPHS[char.toLowerCase()] || GLYPHS[' '];
        if (glyph) {
          if (glyph.d) appendGlyphPath(glyph.d, currentX);
          currentX += glyph.adv || 0;
        } else {
          currentX += 500;
        }
      }
    } else if (type === 'svg') {
      appendGlyphPath(content, 0);
    }

    const result = this.computeTextPathFromRaw(rawPath, content, TEXT_SEGS, W, H);
    this.cache.set(this.cacheKey(type, content, W, H), result);
    return result;
  },

  computeTextPathFromRaw(rawPath, content, TEXT_SEGS, W, H) {
    if (rawPath.length === 0) return { targetPoints: [], textTotalLen: 0 };

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let p of rawPath) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    const textW = maxX - minX;
    const textH = maxY - minY;
    
    let scaleByW = (W * 0.72) / (textW || 1);
    let scaleByH = (H * 0.55) / (textH || 1);
    
    if (content === "welcome") {
      scaleByW *= 0.68;
      scaleByH *= 0.68;
    } else if (content === FLOWER_SVG) {
      scaleByW *= 0.8;
      scaleByH *= 0.8;
    }

    const scale = Math.min(scaleByW, scaleByH);
    const finalW = textW * scale;

    const path = rawPath.map(p => ({
      x: (p.x - minX) * scale - (finalW / 2),
      y: (p.y - minY) * scale - (textH * scale / 2)
    }));

    let targetPoints = [];
    let textTotalLen = 0;
    const cumulativeDists = [0];

    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i - 1].x;
      const dy = path[i].y - path[i - 1].y;
      textTotalLen += Math.hypot(dx, dy);
      cumulativeDists.push(textTotalLen);
    }

    for (let i = 0; i <= TEXT_SEGS; i++) {
      const targetD = (i / TEXT_SEGS) * textTotalLen;
      let low = 0, high = cumulativeDists.length - 1;
      while (low <= high) {
        const mid = (low + high) >> 1;
        if (cumulativeDists[mid] < targetD) low = mid + 1;
        else high = mid - 1;
      }
      let idx = low;
      if (idx === 0) {
        targetPoints.push({ ...path[0] });
      } else if (idx >= path.length) {
        targetPoints.push({ ...path[path.length - 1] });
      } else {
        const d0 = cumulativeDists[idx - 1];
        const d1 = cumulativeDists[idx];
        const p0 = path[idx - 1];
        const p1 = path[idx];
        const t = (targetD - d0) / (d1 - d0 || 1);
        targetPoints.push({
          x: p0.x + (p1.x - p0.x) * t,
          y: p0.y + (p1.y - p0.y) * t
        });
      }
    }

    return { targetPoints, textTotalLen };
  }
};
