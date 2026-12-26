import { useEffect, useRef } from 'react';
import { generateStars } from '@/lib/stars';
import type { StarSeed } from '@/types';

interface StarfieldProps {
  density?: number;
  className?: string;
}

export default function Starfield({ density = 1, className }: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<StarSeed[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(
        Math.min(520, Math.max(220, (width * height) / 3400)) * density,
      );
      starsRef.current = generateStars(count);
      if (reducedMotion) requestAnimationFrame(draw);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = time / 1000;
      for (const s of starsRef.current) {
        const twinkle = reducedMotion
          ? 1
          : 0.62 + 0.38 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
        const alpha = s.baseAlpha * twinkle;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.radius, 0, Math.PI * 2);
        ctx.fill();

        if (s.radius > 1.5) {
          ctx.globalAlpha = alpha * 0.16;
          ctx.beginPath();
          ctx.arc(
            s.x * width,
            s.y * height,
            s.radius * (reducedMotion ? 3.2 : 3.2 + twinkle * 1.6),
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (!reducedMotion) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="starfield"
      aria-hidden="true"
      className={className ?? 'fixed inset-0 h-full w-full'}
    />
  );
}
