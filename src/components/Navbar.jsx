import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';

export function Navbar({ onCartOpen }) {
  const { itemCount } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastY = React.useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setVisible(y < lastY.current || y < 80);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      height: '68px',
      background: scrolled
        ? 'rgba(253, 249, 245, 0.88)'
        : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      WebkitBackdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(201,124,80,0.12)' : '1px solid transparent',
      transform: visible ? 'translateY(0)' : 'translateY(-100%)',
      transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1), background 0.4s, border-color 0.4s, backdrop-filter 0.4s',
    }}>
      {/* Logo */}
      <a href="#" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: 32, height: 32,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #c97c50, #d4a5a5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16,
          boxShadow: '0 2px 8px rgba(201,124,80,0.3)',
          flexShrink: 0,
        }}>🧶</div>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.25rem',
          fontWeight: 600,
          color: 'var(--ink)',
          letterSpacing: '-0.01em',
          lineHeight: 1,
        }}>
          yarn &amp; flower
        </span>
      </a>

      {/* Center nav links */}
      <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
        {['Shop', 'About', 'Contact'].map(link => (
          <a key={link} href={`#${link.toLowerCase()}`} style={{
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            fontWeight: 500,
            color: 'var(--charcoal)',
            textDecoration: 'none',
            letterSpacing: '0.02em',
            opacity: scrolled ? 1 : 0,
            transform: scrolled ? 'translateY(0)' : 'translateY(-4px)',
            transition: 'all 0.3s ease, color 0.2s',
            position: 'relative',
          }}
          onMouseEnter={e => e.target.style.color = 'var(--terracotta)'}
          onMouseLeave={e => e.target.style.color = 'var(--charcoal)'}
          >
            {link}
          </a>
        ))}
      </div>

      {/* Cart button */}
      <button
        id="cart-btn"
        onClick={onCartOpen}
        aria-label={`Open cart, ${itemCount} items`}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: itemCount > 0 ? 'var(--terracotta)' : 'var(--cream-dark)',
          border: 'none',
          borderRadius: '40px',
          padding: '8px 18px 8px 14px',
          cursor: 'pointer',
          transition: 'all 0.3s var(--transition-spring)',
          boxShadow: itemCount > 0 ? '0 4px 16px rgba(201,124,80,0.35)' : 'none',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'scale(1.04)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'scale(1)';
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
    </nav>
  );
}
