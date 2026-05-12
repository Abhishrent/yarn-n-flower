import React, { useEffect, useRef } from 'react';
import { RopePhysics } from '../engine/RopePhysics';
import { MorphTargetGenerator } from '../engine/MorphTargetGenerator';
import { FLOWER_SVG } from '../constants/artwork';

const SEGS = 1200;
const TEXT_SEGS = 1000;
const START_IDX = 40;
const INITIAL_TEXT = "welcome";

export function RopeCanvas({ 
  targetText, 
  scrollProgress, 
  hasInteracted,
  onHoverRope
}) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const frameRef = useRef(null);

  // Initialize Canvas & Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new RopePhysics(canvas, SEGS, TEXT_SEGS, START_IDX);
    engineRef.current = engine;

    const handleResize = () => {
      engine.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
      
      // Warm up cache on resize
      MorphTargetGenerator.generate('text', INITIAL_TEXT, TEXT_SEGS, engine.W, engine.H);
      MorphTargetGenerator.generate('text', targetText, TEXT_SEGS, engine.W, engine.H);
      MorphTargetGenerator.generate('svg', FLOWER_SVG, TEXT_SEGS, engine.W, engine.H);
      
      if (scrollProgress === 0) {
        const t = targetText || INITIAL_TEXT;
        const target = MorphTargetGenerator.generate('text', t, TEXT_SEGS, engine.W, engine.H);
        engine.setTargets(target.targetPoints, target.textTotalLen);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      engine.setMouse(e.clientX - rect.left, e.clientY - rect.top);
      
      if (engine.initialAnimationComplete && !hasInteracted && engine.isTouchingRope()) {
        onHoverRope();
      }
    };
    const handleMouseLeave = () => engine.setMouse(-9999, -9999);

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    engine.startInitialAnimation();

    const loop = () => {
      engine.update();
      engine.draw();
      frameRef.current = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(frameRef.current);
    };
  }, []); // Run only once

  // Sync props to engine state
  useEffect(() => {
    if (!engineRef.current) return;
    const engine = engineRef.current;
    engine.setHasInteracted(hasInteracted);

    if (scrollProgress > 0) {
      const target1 = MorphTargetGenerator.getCachedTarget('text', targetText, engine.W, engine.H);
      const target2 = MorphTargetGenerator.getCachedTarget('svg', FLOWER_SVG, engine.W, engine.H);
      
      if (target1 && target2) {
        engine.setFlicked(true);
        engine.setMorphProgress(1); // Lock for scroll interpolation
        
        const interpolatedPoints = [];
        for (let i = 0; i <= TEXT_SEGS; i++) {
          const p1 = target1.targetPoints[i];
          const p2 = target2.targetPoints[i];
          if (p1 && p2) {
            interpolatedPoints.push({
              x: p1.x + (p2.x - p1.x) * scrollProgress,
              y: p1.y + (p2.y - p1.y) * scrollProgress
            });
          }
        }
        const interpolatedLen = target1.textTotalLen + (target2.textTotalLen - target1.textTotalLen) * scrollProgress;
        engine.setTargets(interpolatedPoints, interpolatedLen);
      }
    } else {
      // Normal text morph
      const target = MorphTargetGenerator.generate('text', targetText, TEXT_SEGS, engine.W, engine.H);
      engine.setFlicked(true);
      engine.setMorphProgress(0); // Reset progress to animate the transition
      engine.setTargets(target.targetPoints, target.textTotalLen);
    }
  }, [targetText, scrollProgress, hasInteracted]);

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
        background: '#fdf9f5',
        cursor: 'crosshair',
        zIndex: 0
      }} 
    />
  );
}
