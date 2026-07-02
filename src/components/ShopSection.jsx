import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ProductCard } from './ProductCard';
import { products, categories } from '../data/products';

const SORT_OPTIONS = [
  { value: 'default',    label: 'Featured' },
  { value: 'price-asc',  label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'name',       label: 'Name A–Z' },
];

/* ─────────────────────────────────────────────────────────
   TornEdge — the showpiece torn-paper / fabric top edge
   ───────────────────────────────────────────────────────── */
function TornEdge({ revealProgress }) {
  // Deterministic jagged rip path — looks hand-torn
  const tearPath = `
    M0,80 
    L0,52 C18,48 22,62 38,55 C54,48 58,38 72,44 C86,50 88,34 104,38 
    C120,42 118,28 136,32 C154,36 158,22 172,26 C186,30 188,18 204,20 
    C220,22 222,36 238,30 C254,24 256,42 272,36 C288,30 290,46 308,40 
    C326,34 330,50 348,44 C366,38 368,56 386,50 C404,44 406,28 422,34 
    C438,40 440,24 458,28 C476,32 480,48 498,42 C516,36 518,52 536,46 
    C554,40 556,56 574,50 C592,44 594,32 610,36 C626,40 628,58 644,52 
    C660,46 662,30 680,34 C698,38 700,54 718,48 C736,42 738,26 756,30 
    C774,34 776,50 792,44 C808,38 810,22 828,28 C846,34 848,50 866,44 
    C884,38 886,54 904,48 C922,42 926,28 944,34 C962,40 964,56 982,50 
    C1000,44 1002,30 1020,36 C1038,42 1040,58 1058,52 C1076,46 1078,32 1096,38 
    C1114,44 1116,60 1134,54 C1152,48 1154,34 1172,40 C1190,46 1192,62 1210,56 
    C1228,50 1232,36 1250,42 C1268,48 1270,64 1290,58 C1310,52 1314,38 1332,44 
    C1350,50 1352,66 1370,60 C1388,54 1392,40 1410,46 C1428,52 1430,68 1440,62
    L1440,80 Z
  `;

  const glowOpacity = Math.min(1, revealProgress * 2);

  return (
    <div style={{
      position: 'absolute',
      top: '-79px',
      left: 0,
      width: '100%',
      height: '80px',
      pointerEvents: 'none',
      zIndex: 5,
      overflow: 'visible',
    }}>
      {/* Warm terracotta bloom behind the tear */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: `${600 + revealProgress * 600}px`,
        height: '120px',
        background: 'radial-gradient(ellipse at center bottom, rgba(201,124,80,0.22) 0%, rgba(212,165,165,0.10) 45%, transparent 70%)',
        opacity: glowOpacity,
        transition: 'none',
        pointerEvents: 'none',
      }} />

      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', width: '100%', height: '80px', overflow: 'visible' }}
      >
        <defs>
          {/* Paper shadow along underside of tear */}
          <filter id="tear-shadow" x="-5%" y="-50%" width="110%" height="200%">
            <feDropShadow dx="0" dy="-6" stdDeviation="8" floodColor="rgba(40,28,20,0.28)" />
          </filter>
          {/* Thread glow */}
          <filter id="thread-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Texture for paper feel */}
          <filter id="paper-texture">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
            <feBlend in="SourceGraphic" in2="grayNoise" mode="multiply" result="blend" />
            <feComposite in="blend" in2="SourceGraphic" operator="in" />
          </filter>
        </defs>

        {/* The torn-paper fill */}
        <path
          d={tearPath}
          fill="var(--rose-light)"
          filter="url(#tear-shadow)"
        />

        {/* Subtle fiber texture overlay on the paper edge */}
        <path
          d={tearPath}
          fill="rgba(240,214,214,0.5)"
          filter="url(#paper-texture)"
          opacity="0.4"
        />

      </svg>
    </div>
  );
}

export function ShopSection({ revealProgress = 1 }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [headerVisible, setHeaderVisible] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setHeaderVisible(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const filtered = useMemo(() => {
    let list = activeCategory === 'all'
      ? products
      : products.filter(p => p.category === activeCategory);

    switch (sortBy) {
      case 'price-asc':  list = [...list].sort((a, b) => a.price - b.price); break;
      case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break;
      case 'name':       list = [...list].sort((a, b) => a.name.localeCompare(b.name)); break;
      default: break;
    }
    return list;
  }, [activeCategory, sortBy]);

  return (
    <section
      id="shop"
      style={{
        position: 'relative',
        zIndex: 2,
        background: 'var(--rose-light)',
        paddingBottom: '80px',
        paddingTop: '8px', // compensates for the torn edge overlap
      }}
    >
      {/* THE TORN EDGE — stitched right at the top of the section */}
      <TornEdge revealProgress={revealProgress} />

      {/* Section header */}
      <div
        ref={headerRef}
        style={{
          textAlign: 'center',
          padding: '72px 24px 48px',
          position: 'relative',
        }}
      >
        {/* Decorative background blob */}
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '500px',
          height: '180px',
          background: 'radial-gradient(ellipse, rgba(201,124,80,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <span style={{
          display: 'inline-block',
          fontFamily: 'var(--font-body)',
          fontSize: '12px',
          fontWeight: 600,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: 'var(--terracotta)',
          marginBottom: '12px',
          opacity: headerVisible ? 0.8 : 0,
          transform: headerVisible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s',
        }}>
          Handcrafted with love
        </span>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2rem, 5vw, 3.5rem)',
          fontWeight: 700,
          color: 'var(--ink)',
          lineHeight: 1.1,
          margin: '0 0 16px',
          letterSpacing: '-0.02em',
          opacity: headerVisible ? 1 : 0,
          transform: headerVisible ? 'translateY(0)' : 'translateY(28px)',
          transition: 'opacity 0.75s ease 0.25s, transform 0.75s ease 0.25s',
        }}>
          The{' '}
          <span style={{
            background: 'linear-gradient(135deg, var(--terracotta), var(--rose-deep))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Collection
          </span>
        </h1>

        <p style={{
          fontFamily: 'var(--font-body)',
          fontSize: '1rem',
          color: 'var(--mist)',
          maxWidth: '440px',
          margin: '0 auto',
          lineHeight: 1.7,
          opacity: headerVisible ? 1 : 0,
          transform: headerVisible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.7s ease 0.4s, transform 0.7s ease 0.4s',
        }}>
          Each piece is stitched by hand with care, patience, and really good yarn.
          Browse our favourite creations below.
        </p>
      </div>

      {/* Category tabs + sort */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        padding: '0 clamp(20px, 6vw, 80px) 40px',
        maxWidth: '1400px',
        margin: '0 auto',
      }}>
        {/* Category pill tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
          background: 'var(--cream-dark)',
          padding: '5px',
          borderRadius: '40px',
          boxShadow: 'inset 0 1px 4px rgba(58,48,40,0.08)',
        }}>
          {categories.map(cat => {
            const isActive = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                id={`category-${cat.id}`}
                onClick={() => setActiveCategory(cat.id)}
                aria-pressed={isActive}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 18px',
                  border: 'none',
                  borderRadius: '32px',
                  fontFamily: 'var(--font-body)',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  background: isActive ? 'var(--terracotta)' : 'transparent',
                  color: isActive ? 'white' : 'var(--charcoal)',
                  boxShadow: isActive ? '0 3px 12px rgba(201,124,80,0.35)' : 'none',
                  transform: isActive ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sort dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            fontFamily: 'var(--font-body)',
            fontSize: '13px',
            color: 'var(--mist)',
            whiteSpace: 'nowrap',
          }}>Sort by:</span>
          <select
            id="sort-select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              color: 'var(--charcoal)',
              background: 'white',
              border: '1.5px solid var(--border)',
              borderRadius: '20px',
              padding: '7px 14px',
              cursor: 'pointer',
              outline: 'none',
              appearance: 'none',
              WebkitAppearance: 'none',
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23c97c50' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              paddingRight: '32px',
            }}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Product grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '24px',
        padding: '30px clamp(20px, 6vw, 80px) 0',   /* top pad gives ropes breathing room */
        maxWidth: '1400px',
        margin: '0 auto',
      }}>
        {filtered.map((product, idx) => (
          <div
            key={product.id}
            style={{
              animation: 'fadeSlideUp 0.4s ease both',
              animationDelay: `${idx * 50}ms`,
              overflow: 'visible',   /* rope hangs above card boundary */
              paddingTop: '20px',    /* space for the rope+tape */
            }}
          >
            <ProductCard product={product} />
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{
            gridColumn: '1/-1',
            textAlign: 'center',
            padding: '60px 20px',
            color: 'var(--mist)',
            fontFamily: 'var(--font-body)',
          }}>
            No items found.
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}
