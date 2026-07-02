import React, { useState, useEffect, useRef } from 'react';
import { RopeCanvas } from './components/RopeCanvas';
import { UIOverlay } from './components/UIOverlay';
import { ScrollContainer } from './components/ScrollContainer';
import { Navbar } from './components/Navbar';
import { ShopSection } from './components/ShopSection';
import { CartDrawer } from './components/CartDrawer';
import { YarnDivider } from './components/YarnDivider';
import { Footer } from './components/Footer';
import { CartProvider } from './context/CartContext';
import { SCENE_MANIFEST } from './constants/sceneManifest';

import './App.css';

const INITIAL_TEXT = "welcome";
const INTERACTION_TEXT = "yarn and flower";

function AppInner() {
  const [targetText, setTargetText]     = useState(INITIAL_TEXT);
  const [inputValue, setInputValue]     = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasInteracted, setHasInteracted]   = useState(false);
  const [cartOpen, setCartOpen]             = useState(false);

  // Track whether the shop section is visible (below the canvas viewport)
  const shopRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        setTargetText(INTERACTION_TEXT);
      }

      const scrollY = window.scrollY;
      // Morph space is driven by ScrollContainer (sceneCount * 200vh)
      const maxMorphScroll = window.innerHeight * SCENE_MANIFEST.length * 2;

      if (maxMorphScroll > 0) {
        const sp = Math.min(1, Math.max(0, scrollY / maxMorphScroll));
        setScrollProgress(sp);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasInteracted]);

  const handleHoverRope = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      setTargetText(INTERACTION_TEXT);
    }
  };

  const handleMorph = () => {
    if (inputValue.trim()) {
      setTargetText(inputValue.toLowerCase());
      setHasInteracted(true);
      setScrollProgress(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div id="app-root">
      {/* Fixed navigation */}
      <Navbar onCartOpen={() => setCartOpen(true)} />

      {/* Hero — full viewport canvas */}
      <div style={{ position: 'relative' }}>
        <RopeCanvas
          targetText={targetText}
          scrollProgress={scrollProgress}
          hasInteracted={hasInteracted}
          onHoverRope={handleHoverRope}
          sceneManifest={SCENE_MANIFEST}
        />

        {/* Hero overlay text */}
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: '120px',
          pointerEvents: 'none',
          zIndex: 5,
        }}>
          {/* Scroll hint — fades as user scrolls */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            opacity: scrollProgress > 0.05 ? 0 : (hasInteracted ? 0.6 : 0),
            transform: `translateY(${scrollProgress > 0.05 ? '10px' : '0'})`,
            transition: 'opacity 0.6s ease, transform 0.6s ease',
            animation: hasInteracted && scrollProgress === 0 ? 'fadeIn 1s 0.5s both' : 'none',
          }}>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontSize: '12px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--terracotta)',
              fontWeight: 500,
            }}>
              scroll to explore
            </span>
            <div style={{
              width: '1px',
              height: '32px',
              background: 'linear-gradient(to bottom, var(--terracotta), transparent)',
              animation: 'pulse 1.5s ease-in-out infinite',
            }} />
          </div>

          {/* Shop CTA — appears after interaction */}
          <a
            href="#shop"
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              marginTop: '20px',
              padding: '14px 32px',
              background: 'var(--terracotta)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '50px',
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              fontWeight: 600,
              letterSpacing: '0.02em',
              boxShadow: '0 6px 24px rgba(201,124,80,0.4)',
              opacity: hasInteracted ? 1 : 0,
              transform: hasInteracted ? 'translateY(0)' : 'translateY(16px)',
              transition: 'opacity 0.6s 0.3s ease, transform 0.6s 0.3s ease, box-shadow 0.25s',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 10px 32px rgba(201,124,80,0.55)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 6px 24px rgba(201,124,80,0.4)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <span>Shop the Collection</span>
            <span style={{ fontSize: '16px' }}>🌸</span>
          </a>
        </div>

        {/* Invisible scroll spacer that drives the morph */}
        <ScrollContainer sceneCount={SCENE_MANIFEST.length} />
      </div>

      {/* Yarn wave divider */}
      <YarnDivider />

      {/* Shop section — flows below */}
      <div ref={shopRef}>
        <ShopSection />
      </div>

      {/* Footer */}
      <Footer />

      {/* Floating yarn-morph input at bottom of hero */}
      <UIOverlay
        inputValue={inputValue}
        setInputValue={setInputValue}
        onMorph={handleMorph}
      />

      {/* Cart drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 0.6; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scaleY(1); }
          50%       { opacity: 1;   transform: scaleY(1.15); }
        }
      `}</style>
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <AppInner />
    </CartProvider>
  );
}

export default App;
