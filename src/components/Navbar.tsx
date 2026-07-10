
export function Navbar() {
  return (
    <header style={{
      position: 'absolute',
      top: '32px',
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      zIndex: 100,
      pointerEvents: 'none',
    }}>
      <a href="#" style={{ 
        textDecoration: 'none', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '10px',
        pointerEvents: 'auto',
      }}>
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
    </header>
  );
}
