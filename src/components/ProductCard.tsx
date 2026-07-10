import { useState, useRef, MouseEvent as ReactMouseEvent } from 'react';
import { useCart } from '../context/CartContext';
import { useMiniRope } from '../hooks/useMiniRope';
import { Product } from '../data/products';

const BADGE_COLORS = {
  Bestseller: { bg: '#fee2e2', color: '#991b1b' },
  New:        { bg: '#dbeafe', color: '#1e40af' },
  Sale:       { bg: '#fef3c7', color: '#92400e' },
};

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded]   = useState(false);
  const [hovered, setHovered] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const svgRef  = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const tagRef  = useRef<HTMLDivElement>(null);

  // Rope anchor at SVG coord (30, 18) — tape sits at top:18px inside the container
  useMiniRope({
    startX: 30,
    startY: 18,
    length: 130,
    segments: 7,
    eventAreaRef: cardRef,
    svgRef,
    pathRef,
    tagRef,
  });

  const handleAdd = (e: ReactMouseEvent) => {
    e.stopPropagation();
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const badge = product.badge ? BADGE_COLORS[product.badge as keyof typeof BADGE_COLORS] : null;

  // Pseudo-random rotation based on ID
  const hash = product.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const baseRotation = (hash % 5) - 2; // -2 to +2 degrees
  const tilt = hovered ? 0 : baseRotation;

  return (
    <article
      ref={cardRef}
      id={`product-${product.id}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#fff',
        padding: '14px 14px 28px 14px',
        borderRadius: '2px', // sharp corners like a photo
        position: 'relative',
        transition: 'transform 0.4s var(--transition-spring), box-shadow 0.4s ease',
        transform: `translateY(${hovered ? -8 : 0}px) rotate(${tilt}deg)`,
        boxShadow: hovered
          ? '0 24px 48px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.06)'
          : '0 12px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'default',
        border: '1px solid rgba(0,0,0,0.03)',
        isolation: 'isolate',
      }}
    >
      {/* Dangling Price Tag — physics driven */}
      {/*
        The SVG covers the area above & below the card top so the rope
        can swing freely. It uses overflow:visible and a large viewBox.
        The tag is positioned absolutely inside the SVG wrapper div,
        translated by the physics hook each frame.
      */}
      <div style={{
        position: 'absolute',
        top: '-18px',
        right: '10px',
        width: '60px',
        height: '160px',
        pointerEvents: 'none',
        zIndex: 10,
        overflow: 'visible',
      }}>
        {/* Piece of tape holding the rope to the card */}
        <div style={{
          position: 'absolute',
          top: '18px',      /* sits just at the card edge */
          left: '50%',
          transform: 'translateX(-50%) rotate(-3deg)',
          width: '22px',
          height: '9px',
          background: 'rgba(255,255,255,0.7)',
          border: '1px solid rgba(255,255,255,0.45)',
          backdropFilter: 'blur(2px)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
          zIndex: 12,
        }} />

        {/* SVG that contains the rope path. viewBox 0 0 60 160 maps 1:1 to px */}
        <svg
          ref={svgRef}
          width="60"
          height="160"
          viewBox="0 0 60 160"
          style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible' }}
        >
          <path
            ref={pathRef}
            fill="none"
            stroke="#c97c50"
            strokeWidth="1.8"
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.18))' }}
          />
        </svg>

        {/* Price tag — translate+rotate applied by hook each frame */}
        <div
          ref={tagRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            /*
             * transform is set by the hook each frame, e.g.:
             *   translate(Xpx, Ypx) rotate(Ndeg)
             * transformOrigin is the hole at centre-top of the tag shape.
             * Tag is 48px wide; hole is at 24px from left, 8px from top.
             * We offset initial left by -24px so translate moves the hole
             * to the exact rope-end coordinate.
             */
            marginLeft: '-24px',
            transformOrigin: '24px 8px',
            filter: 'drop-shadow(1px 4px 6px rgba(0,0,0,0.22))',
            pointerEvents: 'none',
            willChange: 'transform',
          }}
        >
          {/* Tag body with notched top + punched hole via mask */}
          <div style={{
            width: '48px',
            height: '60px',
            background: 'linear-gradient(150deg, #f7e9d4 0%, #d9b48c 100%)',
            borderRadius: '3px 3px 4px 4px',
            clipPath: 'polygon(0% 18%, 30% 0%, 70% 0%, 100% 18%, 100% 100%, 0% 100%)',
            WebkitMaskImage: 'radial-gradient(circle at 24px 8px, transparent 4px, black 4.5px)',
            maskImage: 'radial-gradient(circle at 24px 8px, transparent 4px, black 4.5px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '2px',
          }}>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '13px',
              fontWeight: 800,
              color: '#3e2e1e',
              letterSpacing: '-0.02em',
              marginTop: '12px',
              lineHeight: 1,
            }}>
              ${product.price}
            </span>
            {product.originalPrice && (
              <span style={{
                fontFamily: 'var(--font-body)',
                fontSize: '9px',
                color: '#7a5c42',
                textDecoration: 'line-through',
                opacity: 0.8,
              }}>
                ${product.originalPrice}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Badge */}
      {badge && (
        <div style={{
          position: 'absolute',
          top: '24px',
          left: '24px', // Moved to left
          background: badge.bg,
          color: badge.color,
          fontSize: '10px',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          padding: '4px 10px',
          borderRadius: '20px',
          zIndex: 2,
          boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
        }}>
          {product.badge}
        </div>
      )}

      {/* Product art bubble -> Photo Area */}
      <div style={{
        background: `linear-gradient(135deg, ${product.color}55, ${product.color}22)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '220px',
        borderRadius: '2px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.05)',
      }}>
        {/* Decorative yarn stitches */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle, ${product.color}40 1px, transparent 1px)`,
          backgroundSize: '16px 16px',
          opacity: hovered ? 0.9 : 0.5,
          transition: 'opacity 0.4s',
        }} />
        <span style={{
          fontSize: '84px',
          lineHeight: 1,
          transform: hovered ? 'scale(1.15) rotate(-6deg)' : 'scale(1) rotate(0deg)',
          transition: 'transform 0.5s var(--transition-spring)',
          filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))',
          display: 'block',
        }}>
          {product.emoji}
        </span>
      </div>

      {/* Info */}
      <div style={{ 
        padding: '20px 8px 0', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '6px', 
        flex: 1,
      }}>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.25rem',
          fontStyle: 'italic',
          fontWeight: 600,
          color: 'var(--ink)',
          lineHeight: 1.2,
          margin: 0,
        }}>
          {product.name}
        </h3>

        <p style={{
          fontFamily: 'var(--font-body)',
          fontSize: '13px',
          color: 'var(--mist)',
          lineHeight: 1.5,
          margin: '0 0 14px 0',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {product.description}
        </p>

        {/* Action area */}
        <div style={{
          marginTop: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {product.tags.slice(0, 2).map(tag => (
              <span key={tag} style={{
                fontSize: '12px',
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                color: 'var(--terracotta)',
                opacity: 0.85,
              }}>
                #{tag}
              </span>
            ))}
          </div>
          
          <button
            id={`add-to-cart-${product.id}`}
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            style={{
              background: added 
                ? 'var(--sage)' 
                : 'linear-gradient(135deg, var(--charcoal) 0%, #2a221d 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '24px', // pill shape
              padding: '0 16px',
              height: '42px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              flexShrink: 0,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              fontFamily: 'var(--font-display)',
              fontSize: '13px',
              fontWeight: 600,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              transform: added ? 'scale(1.05)' : 'scale(1)',
              boxShadow: added
                ? '0 6px 16px rgba(143, 173, 143, 0.4)'
                : '0 4px 12px rgba(58,48,40,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
            }}
            onMouseEnter={e => { 
              if (!added) {
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(58,48,40,0.25), inset 0 1px 0 rgba(255,255,255,0.15)';
              } 
            }}
            onMouseLeave={e => { 
              if (!added) {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(58,48,40,0.2), inset 0 1px 0 rgba(255,255,255,0.1)';
              }
            }}
            title="Add to Basket"
          >
            {added ? (
              <>
                <span style={{ fontSize: '16px', fontWeight: 'bold' }}>✓</span>
                <span>Added</span>
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                <span>Add to Basket</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
