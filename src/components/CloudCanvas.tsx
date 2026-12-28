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
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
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
      const count = Math.min(34, Math.max(16, Math.floor(width / 46)));
      for (let i = 0; i < count; i += 1) {
        const roll = i % 5;
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: roll === 0 ? 2.4 + Math.random() * 2.2 : 1.2 + Math.random() * 1.8,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.06 - Math.random() * 0.14,
          tone: roll === 0 ? 'gold' : roll <= 2 ? 'azure' : 'mist',
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const drawFrame = (time: number) => {
      raf = 0;
      if (document.hidden || !inView) return;
      const isNight = document.documentElement.dataset.theme === 'night';

      pointerX += (targetX - pointerX) * 0.06;
      pointerY += (targetY - pointerY) * 0.06;

      ctx.clearRect(0, 0, width, height);

      // Soft dual-chromatic heterochromia halos (Azure left, Bell Gold right)
      const leftHalo = ctx.createRadialGradient(
        width * 0.24 + pointerX * 24,
        height * 0.32 + pointerY * 16,
        10,
        width * 0.24 + pointerX * 24,
        height * 0.32 + pointerY * 16,
        Math.max(width, height) * 0.48
      );
      leftHalo.addColorStop(0, isNight ? 'rgba(108, 192, 245, 0.20)' : 'rgba(108, 192, 245, 0.26)');
      leftHalo.addColorStop(1, 'rgba(108, 192, 245, 0)');
      ctx.fillStyle = leftHalo;
      ctx.fillRect(0, 0, width, height);

      const rightHalo = ctx.createRadialGradient(
        width * 0.78 - pointerX * 22,
        height * 0.36 - pointerY * 14,
        10,
        width * 0.78 - pointerX * 22,
        height * 0.36 - pointerY * 14,
        Math.max(width, height) * 0.44
      );
      rightHalo.addColorStop(0, isNight ? 'rgba(245, 196, 81, 0.16)' : 'rgba(248, 214, 141, 0.32)');
      rightHalo.addColorStop(1, 'rgba(245, 196, 81, 0)');
      ctx.fillStyle = rightHalo;
      ctx.fillRect(0, 0, width, height);

      // Gentle drifting bell-light motes
      for (const m of motes) {
        if (!reducedMotion.matches) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -16) m.y = height + 16;
          if (m.x < -16) m.x = width + 16;
          if (m.x > width + 16) m.x = -16;
        }

        const pulse = 0.42 + 0.45 * Math.sin(time * 0.0014 + m.phase);
        const mx = m.x + pointerX * (m.r * 3.5);
        const my = m.y + pointerY * (m.r * 2.5);

        ctx.beginPath();
        if (m.tone === 'gold') {
          ctx.fillStyle = isNight
            ? `rgba(245, 196, 81, ${(pulse * 0.85).toFixed(3)})`
            : `rgba(220, 152, 28, ${(pulse * 0.55).toFixed(3)})`;
        } else if (m.tone === 'azure') {
          ctx.fillStyle = isNight
            ? `rgba(108, 192, 245, ${(pulse * 0.8).toFixed(3)})`
            : `rgba(41, 121, 200, ${(pulse * 0.42).toFixed(3)})`;
        } else {
          ctx.fillStyle = isNight
            ? `rgba(240, 245, 252, ${(pulse * 0.45).toFixed(3)})`
            : `rgba(255, 255, 255, ${(pulse * 0.85).toFixed(3)})`;
        }
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion.matches) {
        raf = window.requestAnimationFrame(drawFrame);
      }
    };

    const start = () => {
      if (!raf && inView && !document.hidden) raf = window.requestAnimationFrame(drawFrame);
    };

    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              inView = Boolean(entries[0]?.isIntersecting);
              if (!inView && raf) {
                window.cancelAnimationFrame(raf);
                raf = 0;
              } else if (inView) {
                start();
              }
            },
            { threshold: 0.02 }
          )
        : null;
    observer?.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion.matches || e.pointerType === 'touch') return;
      targetX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      targetY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      } else {
        start();
      }
    };

    resize();
    start();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('katsiy:themechange', start);

    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('katsiy:themechange', start);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
