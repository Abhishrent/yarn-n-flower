import { useEffect, useRef, useState, useCallback } from 'react';
import { RopeCanvas } from './components/RopeCanvas';
import { WatercolorBlobs } from './components/WatercolorBlobs';
import { Navbar } from './components/Navbar';
import { ShopSection } from './components/ShopSection';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { CartProvider } from './context/CartContext';
import { useCart } from './context/CartContext';
import { SCENE_MANIFEST } from './constants/sceneManifest';
import { FrameMaskOverlay } from './components/FrameMaskOverlay';

const INITIAL_TEXT = "welcome";
const INTERACTION_TEXT = "yarn and flower";
// Extra scroll distance (in vh units) for the shop reveal slide-up
const REVEAL_VH = 1.2;

function AppInner() {
  const [targetText, setTargetText]         = useState(INITIAL_TEXT);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [revealProgress, setRevealProgress] = useState(0); // 0=hidden, 1=fully up
  const [hasInteracted, setHasInteracted]   = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const [cartOpen, setCartOpen]             = useState(false);
  const [inShopRegion, setInShopRegion]     = useState(false);
  const shopRef        = useRef<HTMLDivElement | null>(null);
  const hasInteractedRef = useRef(false); // shadow ref so scroll handler avoids stale closure
  const rafScrollRef   = useRef<number | null>(null);
  const { itemCount }  = useCart();

  useEffect(() => {
    const timer = window.setTimeout(() => setShowScrollHint(true), 3500);
    return () => window.clearTimeout(timer);
  }, []);

  // RAF-throttled scroll: only one state flush per animation frame
  useEffect(() => {
    const onScroll = () => {
      if (rafScrollRef.current !== null) return; // already queued
      rafScrollRef.current = requestAnimationFrame(() => {
        rafScrollRef.current = null;

        if (!hasInteractedRef.current) {
          hasInteractedRef.current = true;
          setHasInteracted(true);
          setTargetText(INTERACTION_TEXT);
        }

        const scrollY = window.scrollY;
        const vh      = window.innerHeight;
        const maxMorphScroll = vh * SCENE_MANIFEST.length * 2;

        if (maxMorphScroll > 0) {
          const sp = Math.min(1, Math.max(0, scrollY / maxMorphScroll));
          setScrollProgress(sp);
        }

        // Shop reveals after the morph interval is complete
        const revealStart = maxMorphScroll;
        const revealEnd   = revealStart + vh * REVEAL_VH;
        const rp = Math.min(1, Math.max(0, (scrollY - revealStart) / (revealEnd - revealStart)));
        setRevealProgress(rp);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafScrollRef.current !== null) cancelAnimationFrame(rafScrollRef.current);
    };
  }, []); // no dependency on hasInteracted — use ref instead

  useEffect(() => {
    if (!shopRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInShopRegion(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(shopRef.current);
    return () => observer.disconnect();
  }, []);

  // Stable callback — only created once
  const handleHoverRope = useCallback(() => {
    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      setHasInteracted(true);
      setTargetText(INTERACTION_TEXT);
    }
  }, []);

  const openCart  = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const shopOpacity = revealProgress;

  return (
    <div id="app-root">
      <Navbar />

      {revealProgress >= 0.95 && (
        <button
          id="cart-btn"
          onClick={openCart}
          aria-label={`Open cart, ${itemCount} items`}
          style={{
            position: 'fixed',
            right: '48px',
            top: '48px',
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
            animation: 'cartEntranceAndBounce 1s cubic-bezier(0.34, 1.56, 0.64, 1) both',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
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
        <div style={{ opacity: Math.max(0, 1 - shopOpacity), willChange: 'opacity' }}>
          <WatercolorBlobs />
        </div>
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
              pointerEvents: hasInteracted && !inShopRegion ? 'auto' : 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: '24px',
              padding: '18px 56px',
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              color: 'var(--ink)',
              textDecoration: 'none',
              borderRadius: '100px',
              fontFamily: 'var(--font-display)',
              fontStyle: 'italic',
              fontSize: '24px',
              fontWeight: 500,
              letterSpacing: '0.04em',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 0 0 1px rgba(255, 255, 255, 0.5)',
              opacity: hasInteracted && !inShopRegion ? 1 : 0,
              transform: hasInteracted && !inShopRegion ? 'translateY(0)' : 'translateY(24px)',
              transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            }}
            onMouseEnter={e => { 
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.boxShadow = '0 12px 48px rgba(0, 0, 0, 0.15), inset 0 0 0 1px rgba(255, 255, 255, 0.8)'; 
              e.currentTarget.style.transform = 'translateY(-6px) scale(1.05)'; 
            }}
            onMouseLeave={e => { 
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 0 0 1px rgba(255, 255, 255, 0.5)'; 
              e.currentTarget.style.transform = 'translateY(0) scale(1)'; 
            }}
          >
            Shop
          </a>
        </div>

        {/* ── Fixed Frame Mask Overlay ──
            This duplicates the background but clips a hole in the middle.
            Since it sits ABOVE the shop (z-index 15), it seamlessly masks 
            out the shop content scrolling outside the 24px margins!
        */}
        <FrameMaskOverlay opacity={shopOpacity} />

        {/* Scroll spacer: morph zone only */}
        <div style={{
          height: `${SCENE_MANIFEST.length * 200}vh`,
          width: '100%',
          position: 'relative',
          zIndex: 1,
          pointerEvents: 'none',
        }} />
      </div>

      {/* ── Shop panel: sticky wrapper to avoid JS transform jitter ── */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <div
          ref={shopRef}
          style={{
            position: 'sticky',
            top: 0,
            opacity: shopOpacity,
            pointerEvents: shopOpacity > 0.05 ? 'auto' : 'none',
            willChange: 'opacity',
          }}
        >
          <ShopSection />
          <Footer />
        </div>
        {/* Extra height allowing the wrapper to scroll up while the sticky child stays pinned */}
        <div style={{ height: `${REVEAL_VH * 100}vh`, pointerEvents: 'none' }} />
      </div>

      <CartDrawer isOpen={cartOpen} onClose={closeCart} />

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scaleY(1); }
          50%       { opacity: 1;   transform: scaleY(1.15); }
        }
        @keyframes cartEntranceAndBounce {
          0% {
            opacity: 0;
            transform: translateY(-40px) scale(0.5);
          }
          50% {
            opacity: 1;
            transform: translateY(0) scale(1.12);
          }
          65% {
            transform: translateY(-8px) scale(0.96);
          }
          80% {
            transform: translateY(0) scale(1.04);
          }
          90% {
            transform: translateY(-2px) scale(0.99);
          }
          100% {
            transform: translateY(0) scale(1);
          }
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
