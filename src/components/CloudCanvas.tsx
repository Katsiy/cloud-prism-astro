import { useEffect, useRef } from 'react';

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  tone: 'azure' | 'gold' | 'mist';
  phase: number;
}

export default function CloudCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let lastDraw = 0;
    let inView = true;

    const motes: Mote[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      motes.length = 0;
      const count = Math.min(24, Math.max(12, Math.floor(width / 64)));
      for (let i = 0; i < count; i += 1) {
        const roll = i % 5;
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: roll === 0 ? 2.1 + Math.random() * 1.8 : 1.1 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 0.14,
          vy: -0.05 - Math.random() * 0.11,
          tone: roll === 0 ? 'gold' : roll <= 2 ? 'azure' : 'mist',
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const paint = (time: number) => {
      const isNight = document.documentElement.dataset.theme === 'night';
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        if (!reducedMotion.matches) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -12) m.y = height + 12;
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;
        }

        const pulse = 0.36 + 0.42 * Math.sin(time * 0.0012 + m.phase);
        ctx.beginPath();
        if (m.tone === 'gold') {
          ctx.fillStyle = isNight
            ? `rgba(245, 208, 115, ${(pulse * 0.78).toFixed(3)})`
            : `rgba(220, 152, 28, ${(pulse * 0.48).toFixed(3)})`;
        } else if (m.tone === 'azure') {
          ctx.fillStyle = isNight
            ? `rgba(108, 189, 242, ${(pulse * 0.74).toFixed(3)})`
            : `rgba(30, 99, 181, ${(pulse * 0.36).toFixed(3)})`;
        } else {
          ctx.fillStyle = isNight
            ? `rgba(238, 243, 250, ${(pulse * 0.4).toFixed(3)})`
            : `rgba(255, 255, 255, ${(pulse * 0.72).toFixed(3)})`;
        }
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const stop = () => {
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const tick = (time: number) => {
      raf = 0;
      if (document.hidden || !inView || reducedMotion.matches) return;

      // Throttle to ~28fps while Hero is visible; completely stops when scrolled away
      if (time - lastDraw >= 36) {
        lastDraw = time;
        paint(time);
      }
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (document.hidden || !inView) return;
      if (reducedMotion.matches) {
        stop();
        paint(performance.now());
        return;
      }
      if (!raf) {
        lastDraw = 0;
        raf = window.requestAnimationFrame(tick);
      }
    };

    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              inView = Boolean(entries[0]?.isIntersecting);
              if (!inView) {
                stop();
              } else {
                start();
              }
            },
            { threshold: 0.02 }
          )
        : null;
    observer?.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    const onThemeChange = () => {
      if (!inView || document.hidden) return;
      paint(performance.now());
    };

    const onResize = () => {
      resize();
      if (inView && !document.hidden) paint(performance.now());
    };

    resize();
    start();

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('katsiy:themechange', onThemeChange);

    return () => {
      observer?.disconnect();
      stop();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('katsiy:themechange', onThemeChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
