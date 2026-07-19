import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';

export function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { cart, removeItem, updateQty, subtotal, clearCart } = useCart();
  const [checkoutClicked, setCheckoutClicked] = useState(false);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleCheckout = () => {
    setCheckoutClicked(true);
    setTimeout(() => setCheckoutClicked(false), 2500);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(42, 32, 24, 0.35)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          zIndex: 200,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.35s ease',
        }}
      />

      {/* Drawer panel */}
      <aside
        id="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: 'min(440px, 100vw)',
          height: '100dvh',
          background: 'var(--cream)',
          zIndex: 201,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-8px 0 48px rgba(42,32,24,0.18)',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1)',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px 28px 20px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--cream)',
          position: 'sticky',
          top: 0,
          zIndex: 1,
        }}>
          <div>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.4rem',
              fontWeight: 600,
              color: 'var(--ink)',
              margin: 0,
              lineHeight: 1.2,
            }}>
              Your Basket
            </h2>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              color: 'var(--mist)',
              margin: '4px 0 0',
            }}>
              {cart.length === 0
                ? 'Empty for now'
                : `${cart.reduce((s, i) => s + i.qty, 0)} item${cart.reduce((s, i) => s + i.qty, 0) !== 1 ? 's' : ''}`}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close cart"
            style={{
              width: 40, height: 40,
              borderRadius: '50%',
              border: '1.5px solid var(--border)',
              background: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: 'var(--charcoal)',
              transition: 'all 0.2s',
              flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--cream-dark)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'white'; }}
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {cart.length === 0 ? (
            /* Empty state */
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: '300px',
              gap: '16px',
              padding: '40px 28px',
              textAlign: 'center',
            }}>
              <svg width="72" height="72" viewBox="0 0 200 320" fill="none" stroke="var(--terracotta)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'gentleBob 3s ease-in-out infinite', opacity: 0.6 }}>
                <path d="M 200 120 L 170 120 C 165 80 140 50 100 50 C 60 50 35 80 30 120 L 0 120 L 0 280 C 0 295 12 308 27 308 L 173 308 C 188 308 200 295 200 280 Z" />
                <path d="M 100 68 C 128 68 148 90 152 120 L 48 120 C 52 90 72 68 100 68 Z" />
              </svg>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                color: 'var(--charcoal)',
                margin: 0,
              }}>Your basket is empty</h3>
              <p style={{
                fontFamily: 'var(--font-body)',
                fontSize: '14px',
                color: 'var(--mist)',
                margin: 0,
                lineHeight: 1.6,
              }}>
                Add something lovely from the shop — it won't take long!
              </p>
              <button
                onClick={onClose}
                style={{
                  marginTop: '8px',
                  padding: '10px 24px',
                  background: 'var(--terracotta)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '40px',
                  fontFamily: 'var(--font-body)',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(201,124,80,0.3)',
                }}
              >
                Browse the Shop
              </button>
              <style>{`
                @keyframes gentleBob {
                  0%, 100% { transform: translateY(0) rotate(0deg); }
                  40%      { transform: translateY(-8px) rotate(-5deg); }
                  60%      { transform: translateY(-6px) rotate(5deg); }
                }
              `}</style>
            </div>
          ) : (
            /* Item list */
            <ul style={{ listStyle: 'none', padding: '0', margin: '0' }}>
              {cart.map((item, idx) => (
                <li
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'flex-start',
                    padding: '16px 28px',
                    borderBottom: idx < cart.length - 1 ? '1px solid var(--border-soft)' : 'none',
                    animation: 'fadeSlideIn 0.3s ease both',
                    animationDelay: `${idx * 40}ms`,
                  }}
                >
                  {/* Emoji thumb */}
                  <div style={{
                    width: 56, height: 56,
                    borderRadius: '14px',
                    background: `linear-gradient(135deg, ${item.color}55, ${item.color}22)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '28px',
                    flexShrink: 0,
                  }}>
                    {item.emoji}
                  </div>

                  {/* Details */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <span style={{
                        fontFamily: 'var(--font-body)',
                        fontWeight: 600,
                        fontSize: '14px',
                        color: 'var(--ink)',
                        lineHeight: 1.3,
                      }}>
                        {item.name}
                      </span>
                      <button
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          color: 'var(--mist)',
                          fontSize: '14px',
                          padding: '2px',
                          flexShrink: 0,
                          transition: 'color 0.2s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.color = '#e07070'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--mist)'}
                      >✕</button>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: '10px',
                    }}>
                      {/* Qty stepper */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0',
                        background: 'var(--cream-dark)',
                        borderRadius: '20px',
                        overflow: 'hidden',
                      }}>
                        <button
                          onClick={() => updateQty(item.id, item.qty - 1)}
                          aria-label="Decrease quantity"
                          style={{
                            width: 32, height: 32,
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            fontSize: '16px',
                            color: 'var(--charcoal)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 600,
                          }}
                        >−</button>
                        <span style={{
                          width: 28,
                          textAlign: 'center',
                          fontFamily: 'var(--font-body)',
                          fontSize: '13px',
                          fontWeight: 700,
                          color: 'var(--ink)',
                        }}>{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          aria-label="Increase quantity"
                          style={{
                            width: 32, height: 32,
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            fontSize: '16px',
                            color: 'var(--charcoal)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 600,
                          }}
                        >+</button>
                      </div>

                      <span style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1rem',
                        fontWeight: 700,
                        color: 'var(--terracotta)',
                      }}>
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer / checkout */}
        {cart.length > 0 && (
          <div style={{
            borderTop: '1px solid var(--border)',
            padding: '20px 28px 28px',
            background: 'var(--cream)',
            position: 'sticky',
            bottom: 0,
          }}>
            {/* Subtotal */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
            }}>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--mist)' }}>
                Subtotal
              </span>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--ink)',
              }}>
                ${subtotal.toFixed(2)}
              </span>
            </div>

            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '12px',
              color: 'var(--mist)',
              margin: '0 0 16px',
              textAlign: 'center',
            }}>
              Shipping & taxes calculated at checkout
            </p>

            {/* Checkout CTA */}
            {checkoutClicked ? (
              <div style={{
                background: 'var(--sage-light)',
                borderRadius: '16px',
                padding: '16px',
                textAlign: 'center',
              }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--sage-deep)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '8px' }}>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <p style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: 'var(--sage-deep)',
                  margin: 0,
                }}>
                  Checkout coming soon!
                </p>
                <p style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '12px',
                  color: 'var(--sage-deep)',
                  margin: '4px 0 0',
                  opacity: 0.8,
                }}>
                  We're weaving the backend together.
                </p>
              </div>
            ) : (
              <button
                id="checkout-btn"
                onClick={handleCheckout}
                style={{
                  width: '100%',
                  padding: '16px',
                  background: 'linear-gradient(135deg, var(--terracotta), var(--terra-deep))',
                  color: 'white',
                  border: 'none',
                  borderRadius: '16px',
                  fontFamily: 'var(--font-body)',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 6px 24px rgba(201,124,80,0.4)',
                  letterSpacing: '0.01em',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 32px rgba(201,124,80,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(201,124,80,0.4)'; }}
              >
                Proceed to Checkout →
              </button>
            )}

            {/* Clear cart */}
            <button
              onClick={clearCart}
              style={{
                width: '100%',
                marginTop: '10px',
                padding: '10px',
                background: 'none',
                border: 'none',
                fontFamily: 'var(--font-body)',
                fontSize: '12px',
                color: 'var(--mist)',
                cursor: 'pointer',
                transition: 'color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#e07070'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--mist)'}
            >
              Clear basket
            </button>
          </div>
        )}

        <style>{`
          @keyframes fadeSlideIn {
            from { opacity: 0; transform: translateX(12px); }
            to   { opacity: 1; transform: translateX(0); }
          }
        `}</style>
      </aside>
    </>
  );
}
