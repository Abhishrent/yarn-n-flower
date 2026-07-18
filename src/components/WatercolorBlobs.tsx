import { useEffect, useRef } from 'react';

export function WatercolorBlobs() {
  const blobsRef = useRef<(HTMLDivElement | null)[]>([]);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const container = blobsRef.current[0]?.parentElement?.parentElement;
    let rafId: number | null = null;
    let running = false;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth) - 0.5;
      targetY = (e.clientY / window.innerHeight) - 0.5;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const animate = () => {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      blobsRef.current.forEach((el, index) => {
        if (el) {
          const parallax = (index + 1) * 0.08;
          el.style.transform = `translate(${currentX * 800 * parallax}px, ${currentY * 800 * parallax}px)`;
        }
      });

      if (running) {
        rafId = requestAnimationFrame(animate);
        frameRef.current = rafId;
      }
    };

    // Pause the RAF loop when blobs are fully off-screen (e.g. shop is visible).
    // IntersectionObserver fires off the main thread and is essentially free.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true;
          rafId = requestAnimationFrame(animate);
          frameRef.current = rafId;
        } else if (!entry.isIntersecting && running) {
          running = false;
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }
      },
      { threshold: 0 }
    );

    if (container) io.observe(container);

    // Also start immediately if already visible
    running = true;
    rafId = requestAnimationFrame(animate);
    frameRef.current = rafId;

    return () => {
      running = false;
      io.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const blobs = [
    { id: 1, color: 'var(--terracotta)', size: '45vw', top: '-10%', left: '-10%', animDelay: '0s' },
    { id: 2, color: 'var(--rose)', size: '55vw', top: '30%', right: '-15%', animDelay: '-5s' },
    { id: 3, color: 'var(--cream-deep)', size: '40vw', bottom: '-20%', left: '10%', animDelay: '-12s' },
    { id: 4, color: 'var(--terra-light)', size: '35vw', top: '15%', left: '40%', animDelay: '-8s' },
    { id: 5, color: 'var(--rose-light)', size: '30vw', bottom: '10%', right: '20%', animDelay: '-3s' },
  ];

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: '#fdf9f5',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0, // Behind the rope canvas
      }}
    >
      <div style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        // extremely heavy blur for watercolor effect
        filter: 'blur(80px)',
      }}>
        {blobs.map((blob, index) => (
          <div
            key={blob.id}
            ref={(el) => { blobsRef.current[index] = el; }}

            style={{
              position: 'absolute',
              width: blob.size,
              height: blob.size,
              top: blob.top,
              left: blob.left,
              right: blob.right,
              bottom: blob.bottom,
              willChange: 'transform',
            }}
          >
            <div
              className="watercolor-blob-inner"
              style={{
                width: '100%',
                height: '100%',
                backgroundColor: blob.color,
                borderRadius: '45% 55% 60% 40% / 55% 45% 60% 40%', // organic starting shape
                opacity: 0.6,
                animation: `blobDrift 24s ease-in-out infinite alternate ${blob.animDelay}`,
                mixBlendMode: 'multiply',
              }}
            />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes blobDrift {
          0% {
            transform: scale(1) translate(0px, 0px) rotate(0deg);
            border-radius: 45% 55% 60% 40% / 55% 45% 60% 40%;
          }
          33% {
            transform: scale(1.1) translate(50px, -40px) rotate(45deg);
            border-radius: 55% 45% 50% 50% / 45% 55% 50% 50%;
          }
          66% {
            transform: scale(0.9) translate(-30px, 40px) rotate(-30deg);
            border-radius: 40% 60% 45% 55% / 60% 40% 55% 45%;
          }
          100% {
            transform: scale(1.05) translate(-50px, -20px) rotate(15deg);
            border-radius: 50% 50% 40% 60% / 50% 50% 60% 40%;
          }
        }
      `}</style>
    </div>
  );
}
