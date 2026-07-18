import { useEffect, useRef, useMemo } from 'react';
import { RopePhysics } from '../engine/RopePhysics';
import { MorphTargetGenerator } from '../engine/MorphTargetGenerator';
import { useScrollScene } from '../hooks/useScrollScene';

const SEGS = 1200;
const TEXT_SEGS = 1000;
const START_IDX = 40;
const INITIAL_TEXT = "welcome";
const INITIAL_SCALE = 0.68;

export interface RopeCanvasProps {
  targetText: string;
  scrollProgress: number;
  hasInteracted: boolean;
  onHoverRope: () => void;
  sceneManifest?: any[];
}

export function RopeCanvas({ 
  targetText, 
  scrollProgress, 
  hasInteracted,
  onHoverRope,
  sceneManifest = [],
}: RopeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<RopePhysics | null>(null);
  const frameRef  = useRef<number | null>(null);
  // Cache the canvas bounding rect — getBoundingClientRect is a layout-forcing
  // call; caching it on mount/resize avoids re-querying it on every mousemove.
  const rectCache = useRef<DOMRect | null>(null);

  // Build the full morph chain: [text target, ...manifest entries]
  // The text target is always first; scrolling progresses through the rest.
  const morphChain = useMemo(() => {
    const textEntry = {
      id: '__text__',
      type: 'text',
      content: targetText,
      position: { x: 0.5, y: 0.5 },
      scale: targetText === INITIAL_TEXT ? INITIAL_SCALE : 1.0,
    };
    return [textEntry, ...sceneManifest];
  }, [targetText, sceneManifest]);

  // Resolve which two targets to interpolate based on scroll position
  const { from, to, localProgress } = useScrollScene(morphChain, scrollProgress);

  // Initialize Canvas & Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new RopePhysics(canvas, SEGS, TEXT_SEGS, START_IDX);
    engineRef.current = engine;

    const handleResize = () => {
      engine.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
      // Refresh cached rect after resize so mouse coords remain accurate
      rectCache.current = canvas.getBoundingClientRect();
      
      // Warm up cache for all targets in the manifest
      for (const entry of morphChain) {
        MorphTargetGenerator.generate(entry.type, entry.content, TEXT_SEGS, engine.W, engine.H, entry.scale);
      }
      
      if (scrollProgress === 0) {
        const first = morphChain[0];
        const target = MorphTargetGenerator.generate(first.type, first.content, TEXT_SEGS, engine.W, engine.H, first.scale);
        engine.setTargets(target.targetPoints, target.textTotalLen, first.position);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Seed the rect cache once at mount (handleResize already called it above)
    rectCache.current = canvas.getBoundingClientRect();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = rectCache.current;
      if (!rect) return;
      engine.setMouse(e.clientX - rect.left, e.clientY - rect.top);
      
      if (engine.initialAnimationComplete && !hasInteracted && engine.isTouchingRope()) {
        onHoverRope();
      }
    };
    const handleMouseLeave = () => engine.setMouse(-9999, -9999);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    engine.startInitialAnimation();

    const loop = () => {
      engine.update();
      // Only repaint when something has moved — skipping draw() on idle frames
      // avoids a full canvas raster pass at 60fps when the rope is settled.
      if (engine.isAwake) engine.draw();
      frameRef.current = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []); // Run only once

  // Sync props to engine state
  useEffect(() => {
    if (!engineRef.current) return;
    const engine = engineRef.current;
    engine.setHasInteracted(hasInteracted);

    if (scrollProgress > 0 && from && to) {
      // Generate (or retrieve from cache) both targets
      const target1 = MorphTargetGenerator.generate(from.type, from.content, TEXT_SEGS, engine.W, engine.H, from.scale);
      const target2 = MorphTargetGenerator.generate(to.type, to.content, TEXT_SEGS, engine.W, engine.H, to.scale);
      
      if (target1 && target2) {
        engine.setFlicked(true);
        engine.setMorphProgress(1); // Lock for scroll interpolation
        
        // Interpolate points between the two active targets
        const interpolatedPoints: {x: number, y: number}[] = [];
        for (let i = 0; i <= TEXT_SEGS; i++) {
          const p1 = target1.targetPoints[i];
          const p2 = target2.targetPoints[i];
          if (p1 && p2) {
            interpolatedPoints.push({
              x: p1.x + (p2.x - p1.x) * localProgress,
              y: p1.y + (p2.y - p1.y) * localProgress
            });
          }
        }

        const interpolatedLen = target1.textTotalLen + (target2.textTotalLen - target1.textTotalLen) * localProgress;
        
        // Interpolate canvas position between the two targets
        const pos = {
          x: from.position.x + (to.position.x - from.position.x) * localProgress,
          y: from.position.y + (to.position.y - from.position.y) * localProgress,
        };
        
        engine.setTargets(interpolatedPoints, interpolatedLen, pos);
      }
    } else {
      // At scroll=0: show the text target (first chain entry)
      const first = morphChain[0];
      const target = MorphTargetGenerator.generate(first.type, first.content, TEXT_SEGS, engine.W, engine.H, first.scale);
      engine.setFlicked(true);
      engine.setMorphProgress(0); // Reset progress to animate the transition
      engine.setTargets(target.targetPoints, target.textTotalLen, first.position);
    }
  }, [targetText, scrollProgress, hasInteracted, from, to, localProgress, morphChain]);

  return (
    <canvas 
      ref={canvasRef} 
      style={{
        display: 'block',
        width: '100%',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        background: 'transparent',
        pointerEvents: 'none',
        zIndex: 20
      }} 
    />
  );
}
