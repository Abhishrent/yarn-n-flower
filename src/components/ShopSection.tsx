import { useState, useMemo, useRef, useEffect } from 'react';
import { ProductCard } from './ProductCard';
import { products, categories } from '../data/products';

const SORT_OPTIONS = [
  { value: 'default',    label: 'Featured' },
  { value: 'price-asc',  label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'name',       label: 'Name A–Z' },
];

const PARCHMENT_COLOR = '#f4eadd';
const TEXTURE_DATA_URI = "data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.06'/%3E%3C/svg%3E";
const PARCHMENT_TEXTURE = `url("${TEXTURE_DATA_URI}")`;



export function ShopSection() {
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
        backgroundColor: PARCHMENT_COLOR,
        backgroundImage: PARCHMENT_TEXTURE,
        paddingBottom: '80px',
        paddingTop: '60px',
      }}
    >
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
