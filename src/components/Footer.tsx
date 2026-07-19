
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
              flexShrink: 0,
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="white" style={{ display: 'block' }}>
                <path d="M12 1a3 3 0 0 0-3 3v1.75a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zm0 16.25a3 3 0 0 0-3 3V22a3 3 0 0 0 6 0v-1.75a3 3 0 0 0-3-3zM1 12a3 3 0 0 0 3 3h1.75a3 3 0 0 0 0-6H4a3 3 0 0 0-3 3zm16.25 0a3 3 0 0 0 3 3H22a3 3 0 0 0 0-6h-1.75a3 3 0 0 0-3 3z" />
                <circle cx="12" cy="12" r="3.5" fill="#fde68a" />
              </svg>
            </div>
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
              { label: 'Instagram', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>, href: '#about' },
              { label: 'Pinterest', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 22a8.2 8.2 0 0 1-1.84-5.69c0-2.33.74-4.58 2.07-6.5C9.43 8.1 11.16 6 13.5 6c2 0 3.5 1.5 3.5 3.5 0 3.33-2 6.5-4.5 6.5-1.16 0-2.12-.88-1.87-2.22l1.08-4.58c.25-1.11-.25-2.2-1.37-2.2-1.3 0-2.34 1.34-2.34 3.12 0 1.25.5 2.18.5 2.18l-1.5 6.34A12 12 0 0 1 8 22z"></path></svg>, href: '#about' },
              { label: 'Etsy',      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>, href: '#about' },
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
                {s.icon}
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
              { icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '2px' }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>, text: 'hello@yarnandflower.com' },
              { icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '2px' }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>, text: 'Handmade with love' },
              { icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '2px' }}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>, text: 'Ships in 3–5 business days' },
            ].map(item => (
              <div key={item.text} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '18px', flexShrink: 0 }}>{item.icon}</span>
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
          © {year} Yarn &amp; Flower. Made with yarn and love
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
