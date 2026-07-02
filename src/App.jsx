import React, { useEffect, useRef, useState } from 'react';
import { RopeCanvas } from './components/RopeCanvas';
import { Navbar } from './components/Navbar';
import { ShopSection } from './components/ShopSection';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { CartProvider } from './context/CartContext';
import { useCart } from './context/CartContext';
import { SCENE_MANIFEST } from './constants/sceneManifest';
import './App.css';

const INITIAL_TEXT = "welcome";
const INTERACTION_TEXT = "yarn and flower";
// Extra scroll distance (in vh units) for the shop reveal slide-up
const REVEAL_VH = 1.2;

function AppInner() {
  const [targetText, setTargetText]     = useState(INITIAL_TEXT);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [revealProgress, setRevealProgress] = useState(0); // 0=hidden, 1=fully up
  const [hasInteracted, setHasInteracted]   = useState(false);
  const [showScrollHint, setShowScrollHint]  = useState(false);
  const [cartOpen, setCartOpen]             = useState(false);
  const [inShopRegion, setInShopRegion]     = useState(false);
  const shopRef = useRef(null);
  const { itemCount } = useCart();

  useEffect(() => {
    const timer = window.setTimeout(() => setShowScrollHint(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        setTargetText(INTERACTION_TEXT);
      }

      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const maxMorphScroll = vh * SCENE_MANIFEST.length * 2;

      // morph progress (0→1)
      if (maxMorphScroll > 0) {
        const sp = Math.min(1, Math.max(0, scrollY / maxMorphScroll));
        setScrollProgress(sp);
      }

      // reveal progress: starts after morph zone, over REVEAL_VH viewports
      const revealStart = maxMorphScroll;
      const revealEnd   = revealStart + vh * REVEAL_VH;
      const rp = Math.min(1, Math.max(0, (scrollY - revealStart) / (revealEnd - revealStart)));
      setRevealProgress(rp);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasInteracted]);

  useEffect(() => {
    if (!shopRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInShopRegion(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(shopRef.current);
    return () => observer.disconnect();
  }, []);

  const handleHoverRope = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      setTargetText(INTERACTION_TEXT);
    }
  };

  // Eased reveal (ease-out cubic)
  const eased = 1 - Math.pow(1 - revealProgress, 3);
  const shopTranslateY = (1 - eased) * 100; // vh units — starts at 100vh, lands at 0

  return (
    <div id="app-root">
      <Navbar />

      {inShopRegion && (
        <button
          id="cart-btn"
          onClick={() => setCartOpen(true)}
          aria-label={`Open cart, ${itemCount} items`}
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '24px',
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: itemCount > 0 ? 'var(--terracotta)' : 'var(--cream-dark)',
            border: 'none',
            borderRadius: '999px',
            padding: '10px 18px 10px 14px',
            cursor: 'pointer',
            transition: 'transform 0.25s var(--transition-spring), box-shadow 0.25s ease, background 0.25s ease',
            boxShadow: itemCount > 0 ? '0 8px 24px rgba(201,124,80,0.32)' : '0 6px 18px rgba(42,32,24,0.12)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
          }}
        >
          <span style={{ fontSize: '18px', lineHeight: 1 }}>🛍</span>
          <span style={{
            fontFamily: 'var(--font-body)',
            fontSize: '13px',
            fontWeight: 600,
            color: itemCount > 0 ? 'white' : 'var(--charcoal)',
            minWidth: '16px',
            transition: 'color 0.3s',
          }}>
            {itemCount > 0 ? itemCount : 'Cart'}
          </span>
        </button>
      )}

      {/* Hero — fixed canvas + scroll spacer */}
      <div style={{ position: 'relative' }}>
        <RopeCanvas
          targetText={targetText}
          scrollProgress={scrollProgress}
          hasInteracted={hasInteracted}
          onHoverRope={handleHoverRope}
          sceneManifest={SCENE_MANIFEST}
        />

        {/* Hero overlay (scroll hint + CTA) */}
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: '84px',
          pointerEvents: 'none',
          zIndex: 5,
        }}>
          {/* Scroll hint */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            opacity: scrollProgress > 0.05 ? 0 : (showScrollHint ? 0.6 : 0),
            transform: `translateY(${scrollProgress > 0.05 ? '10px' : showScrollHint ? '0' : '14px'})`,
            transition: 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.4,0,0.2,1)',
          }}>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontSize: '12px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--terracotta)',
              fontWeight: 500,
            }}>scroll to explore</span>
            <div style={{
              width: '1px', height: '32px',
              background: 'linear-gradient(to bottom, var(--terracotta), transparent)',
              animation: 'pulse 1.5s ease-in-out infinite',
            }} />
          </div>

          {/* Shop CTA */}
          <a
            href="#shop"
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              marginTop: '12px',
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
              opacity: hasInteracted && !inShopRegion ? 1 : 0,
              transform: hasInteracted && !inShopRegion ? 'translateY(0)' : 'translateY(16px)',
              pointerEvents: hasInteracted && !inShopRegion ? 'auto' : 'none',
              transition: 'opacity 0.5s ease, transform 0.5s ease, box-shadow 0.25s',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 10px 32px rgba(201,124,80,0.55)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 6px 24px rgba(201,124,80,0.4)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <span>Shop the Collection</span>
            <span style={{ fontSize: '16px' }}>🌸</span>
          </a>
        </div>

        {/* Scroll spacer: morph zone + reveal zone */}
        <div style={{
          height: `${100 + SCENE_MANIFEST.length * 200 + REVEAL_VH * 100}vh`,
          width: '100%',
          position: 'relative',
          zIndex: 1,
          pointerEvents: 'none',
        }} />
      </div>

      {/* ── Shop panel: slides up over the fixed hero canvas ── */}
      <div
        ref={shopRef}
        style={{
          position: 'relative',
          zIndex: 10,
          transform: `translateY(${shopTranslateY}vh)`,
          // Lifted card shadow that deepens as it rises
          filter: `drop-shadow(0 ${-8 + eased * -40}px ${20 + eased * 60}px rgba(40,28,20,${0.10 + eased * 0.18}))`,
          willChange: 'transform, filter',
        }}
      >
        <ShopSection revealProgress={eased} />
        <Footer />
      </div>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      <style>{`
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
