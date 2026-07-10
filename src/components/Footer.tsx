
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="contact"
      style={{
        background: 'var(--charcoal)',
        color: 'white',
        position: 'relative',
        zIndex: 2,
        overflow: 'hidden',
      }}
    >
      {/* Decorative yarn wave top */}
      <div style={{ lineHeight: 0, pointerEvents: 'none' }}>
        <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          style={{ display: 'block', width: '100%', height: '60px' }}>
          <path
            d="M0,30 C160,10 320,50 480,30 C640,10 800,50 960,30 C1120,10 1280,50 1440,30 L1440,60 L0,60 Z"
            fill="#3a3028"
          />
        </svg>
      </div>

      <div style={{
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '56px 40px 40px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '48px',
      }}>
        {/* Brand column */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
            <div style={{
              width: 40, height: 40,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #c97c50, #d4a5a5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px',
              flexShrink: 0,
            }}>🧶</div>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.3rem',
              fontWeight: 600,
              color: 'white',
              letterSpacing: '-0.01em',
            }}>yarn &amp; flower</span>
          </div>
          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            color: 'rgba(255,255,255,0.55)',
            lineHeight: 1.7,
            margin: '0 0 24px',
            maxWidth: '240px',
          }}>
            Handcrafted crochet goods made with love, laughter, and a lot of yarn.
            Every stitch tells a story.
          </p>

          {/* Social links */}
          <div style={{ display: 'flex', gap: '10px' }}>
            {[
              { label: 'Instagram', emoji: '📸', href: '#about' },
              { label: 'Pinterest', emoji: '📌', href: '#about' },
              { label: 'Etsy',      emoji: '🛒', href: '#about' },
            ].map(s => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                title={s.label}
                style={{
                  width: 40, height: 40,
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px',
                  textDecoration: 'none',
                  transition: 'background 0.25s, transform 0.25s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(201,124,80,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                {s.emoji}
              </a>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div id="about">
          <h3 style={{
            fontFamily: 'var(--font-body)',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--terracotta)',
            margin: '0 0 20px',
          }}>Shop</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['Flowers', 'Bags', 'Dolls', 'Accessories', 'Gift Sets'].map(link => (
              <li key={link}>
                <a href="#shop" style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '14px',
                  color: 'rgba(255,255,255,0.6)',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.color = 'white'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Info links */}
        <div>
          <h3 style={{
            fontFamily: 'var(--font-body)',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--terracotta)',
            margin: '0 0 20px',
          }}>Info</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['About Us', 'FAQ', 'Shipping & Returns', 'Care Instructions', 'Custom Orders'].map(link => (
              <li key={link}>
                <a href="#" style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '14px',
                  color: 'rgba(255,255,255,0.6)',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.color = 'white'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 style={{
            fontFamily: 'var(--font-body)',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--terracotta)',
            margin: '0 0 20px',
          }}>Say Hello</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { icon: '✉️', text: 'hello@yarnandflower.com' },
              { icon: '📍', text: 'Handmade with love' },
              { icon: '⏰', text: 'Ships in 3–5 business days' },
            ].map(item => (
              <div key={item.icon} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '16px', flexShrink: 0 }}>{item.icon}</span>
                <span style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '13px',
                  color: 'rgba(255,255,255,0.6)',
                  lineHeight: 1.5,
                }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        padding: '20px 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        maxWidth: '1100px',
        margin: '0 auto',
      }}>
        <p style={{
          fontFamily: 'var(--font-body)',
          fontSize: '12px',
          color: 'rgba(255,255,255,0.35)',
          margin: 0,
        }}>
          © {year} Yarn &amp; Flower. Made with 🧶 and ❤️
        </p>
        <div style={{ display: 'flex', gap: '20px' }}>
          {['Privacy', 'Terms', 'Cookies'].map(link => (
            <a key={link} href="#" style={{
              fontFamily: 'var(--font-body)',
              fontSize: '12px',
              color: 'rgba(255,255,255,0.35)',
              textDecoration: 'none',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.7)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}
            >{link}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}
