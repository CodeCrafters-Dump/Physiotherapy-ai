import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface DotSpec {
  x: number; // normalized 0..1 inside grid
  y: number; // normalized 0..1 inside grid
  alpha: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  alpha: number;
  tAlpha: number;
}

// Crisp pixel-grid coordinates on an 11x11 lattice
const MOON_DOTS: DotSpec[] = (() => {
  const dots: DotSpec[] = [];
  const N = 11;
  // Main crescent body + subtle dimmed inner-disk checkerboard texture like the reference video
  const cx = 5.0;
  const cy = 5.8;
  const rOuter = 3.55;
  const sx = 6.35;
  const sy = 4.65;
  const rCut = 2.75;

  for (let row = 0; row < N; row++) {
    for (let col = 0; col < N; col++) {
      const dx = col - cx;
      const dy = row - cy;
      const dOuter = Math.hypot(dx, dy);
      const dCut = Math.hypot(col - sx, row - sy);
      if (dOuter <= rOuter) {
        if (dCut > rCut) {
          // Bright lit crescent pixel
          dots.push({ x: (col + 0.5) / N, y: (row + 0.5) / N, alpha: 1 });
        } else if ((row + col) % 2 === 0) {
          // Subtle dim checkerboard shadow pixel inside moon cutout
          dots.push({ x: (col + 0.5) / N, y: (row + 0.5) / N, alpha: 0.28 });
        }
      }
    }
  }
  // Tiny "+" sparkle star in top-right
  const star: Array<[number, number, number]> = [
    [8, 2, 0.9],
    [7, 3, 0.72],
    [8, 3, 1],
    [9, 3, 0.72],
    [8, 4, 0.9],
    [9, 1, 0.45],
  ];
  for (const [col, row, alpha] of star) {
    dots.push({ x: (col + 0.5) / N, y: (row + 0.5) / N, alpha });
  }
  return dots;
})();

const SUN_DOTS: DotSpec[] = (() => {
  const dots: DotSpec[] = [];
  const N = 11;
  // Rounded 3x3/5x5 center core
  for (let row = 4; row <= 6; row++) {
    for (let col = 4; col <= 6; col++) {
      dots.push({ x: (col + 0.5) / N, y: (row + 0.5) / N, alpha: 1 });
    }
  }
  // Soft corner ticks on core
  dots.push(
    { x: (5 + 0.5) / N, y: (3 + 0.5) / N, alpha: 0.85 },
    { x: (5 + 0.5) / N, y: (7 + 0.5) / N, alpha: 0.85 },
    { x: (3 + 0.5) / N, y: (5 + 0.5) / N, alpha: 0.85 },
    { x: (7 + 0.5) / N, y: (5 + 0.5) / N, alpha: 0.85 },
  );
  // 8 dashed rays
  const rays: Array<[number, number, number]> = [
    [5, 0, 0.85], [5, 1, 1],
    [5, 9, 1], [5, 10, 0.85],
    [0, 5, 0.85], [1, 5, 1],
    [9, 5, 1], [10, 5, 0.85],
    [1, 1, 0.78], [2, 2, 0.92],
    [9, 1, 0.78], [8, 2, 0.92],
    [1, 9, 0.78], [2, 8, 0.92],
    [9, 9, 0.78], [8, 8, 0.92],
  ];
  for (const [col, row, alpha] of rays) {
    dots.push({ x: (col + 0.5) / N, y: (row + 0.5) / N, alpha });
  }
  return dots;
})();

export const ThemeSwitch: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const prevDarkRef = useRef<boolean>(isDark);
  const isDarkRef = useRef<boolean>(isDark);

  isDarkRef.current = isDark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const size = 22; // logical px for icon grid
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetDots = isDark ? MOON_DOTS : SUN_DOTS;
    const pad = 2;
    const span = size - pad * 2;
    const dotSize = Math.max(1.2, span / 13.8);

    const drawStatic = () => {
      ctx.clearRect(0, 0, size, size);
      for (const d of targetDots) {
        ctx.fillStyle = isDark
          ? `rgba(236, 242, 255, ${d.alpha})`
          : `rgba(42, 34, 30, ${d.alpha * 0.92})`;
        const px = pad + d.x * span - dotSize / 2;
        const py = pad + d.y * span - dotSize / 2;
        ctx.fillRect(px, py, dotSize, dotSize);
      }
    };

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // First mount: draw immediately with zero scatter
    if (particlesRef.current.length === 0 || prefersReduced) {
      particlesRef.current = targetDots.map((d) => ({
        x: pad + d.x * span,
        y: pad + d.y * span,
        vx: 0,
        vy: 0,
        tx: pad + d.x * span,
        ty: pad + d.y * span,
        alpha: d.alpha,
        tAlpha: d.alpha,
      }));
      prevDarkRef.current = isDark;
      drawStatic();
      return;
    }

    if (prevDarkRef.current === isDark) {
      drawStatic();
      return;
    }
    prevDarkRef.current = isDark;

    // Build morphing particle list from current positions -> new target dots
    const existing = particlesRef.current;
    const count = Math.max(existing.length, targetDots.length);
    const nextParticles: Particle[] = [];

    const cx = size / 2;
    const cy = size / 2;

    for (let i = 0; i < count; i++) {
      const src = existing[i % existing.length];
      const hasTarget = i < targetDots.length;
      const tgt = targetDots[i % targetDots.length];
      const tx = pad + tgt.x * span;
      const ty = pad + tgt.y * span;

      // Scatter burst with gentle orbital curl like the video
      const dx = src.x - cx;
      const dy = src.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.1;
      const burst = 1.6 + Math.random() * 2.1;

      nextParticles.push({
        x: src.x,
        y: src.y,
        vx: Math.cos(angle) * burst + (-dy / dist) * 0.7,
        vy: Math.sin(angle) * burst + (dx / dist) * 0.7,
        tx: hasTarget ? tx : cx,
        ty: hasTarget ? ty : cy,
        alpha: src.alpha,
        tAlpha: hasTarget ? tgt.alpha : 0,
      });
    }

    particlesRef.current = nextParticles;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    let frames = 0;
    const maxFrames = 44;

    const tick = () => {
      frames += 1;
      ctx.clearRect(0, 0, size, size);

      const darkNow = isDarkRef.current;
      let maxDelta = 0;

      for (const p of particlesRef.current) {
        const ax = (p.tx - p.x) * 0.16;
        const ay = (p.ty - p.y) * 0.16;
        p.vx = (p.vx + ax) * 0.74;
        p.vy = (p.vy + ay) * 0.74;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha += (p.tAlpha - p.alpha) * 0.14;

        maxDelta = Math.max(maxDelta, Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y));

        if (p.alpha > 0.03) {
          ctx.fillStyle = darkNow
            ? `rgba(236, 242, 255, ${Math.min(1, p.alpha)})`
            : `rgba(42, 34, 30, ${Math.min(1, p.alpha) * 0.92})`;
          ctx.fillRect(p.x - dotSize / 2, p.y - dotSize / 2, dotSize, dotSize);
        }
      }

      if (frames < maxFrames && maxDelta > 0.08) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Trim extra fade-out particles and snap cleanly
        particlesRef.current = targetDots.map((d) => ({
          x: pad + d.x * span,
          y: pad + d.y * span,
          vx: 0,
          vy: 0,
          tx: pad + d.x * span,
          ty: pad + d.y * span,
          alpha: d.alpha,
          tAlpha: d.alpha,
        }));
        drawStatic();
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isDark]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={handleClick}
      className={`theme-switch-track relative inline-flex items-center shrink-0 w-[59px] sm:w-[61px] h-[32px] sm:h-[33px] rounded-[11px] p-[2px] cursor-pointer active:scale-[0.93] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
        isDark
          ? 'bg-[#0E0F13] border border-white/10 shadow-[inset_0_2px_6px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.08)]'
          : 'bg-[#E5E1D8]/85 border border-black/10 shadow-[inset_0_2px_5px_rgba(20,18,16,0.14),0_1px_0_rgba(255,255,255,0.8)]'
      }`}
    >
      {/* Sliding Squircle Thumb (Left = Light, Right = Dark) */}
      <span
        className={`relative block w-[26px] h-[26px] sm:w-[27px] sm:h-[27px] rounded-[9px] transition-transform duration-500 ease-[cubic-bezier(0.34,1.28,0.64,1)] ${
          isDark ? 'translate-x-[27px] sm:translate-x-[28px]' : 'translate-x-0'
        }`}
      >
        {/* Outer soft optical glow bloom matching the traveling beam */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-[2.5px] rounded-[11px] overflow-hidden opacity-90 blur-[4px] transition-opacity duration-500 ${
            isDark ? 'theme-beam-dark' : 'theme-beam-light'
          }`}
        >
          <span className="theme-beam-spinner block w-full h-full" />
        </span>

        {/* Crisp glowing traveling perimeter rim arc */}
        <span
          aria-hidden="true"
          className={`relative block w-full h-full rounded-[9px] p-[1.5px] overflow-hidden ${
            isDark ? 'theme-beam-dark' : 'theme-beam-light'
          }`}
        >
          <span className="theme-beam-spinner pointer-events-none absolute -inset-[50%]" />

          {/* Inner Frosted Glass Squircle Face */}
          <span
            className={`relative w-full h-full rounded-[7.5px] flex items-center justify-center overflow-hidden transition-colors duration-500 ${
              isDark
                ? 'bg-gradient-to-br from-[#2B2E3B] via-[#1C1F29] to-[#12141B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),inset_-1px_-2px_6px_rgba(128,150,255,0.28)]'
                : 'bg-gradient-to-br from-[#FFFFFF] via-[#FBF7F2] to-[#EFE8DF] shadow-[inset_0_1px_1px_rgba(255,255,255,1),inset_1px_-2px_6px_rgba(255,160,82,0.34)]'
            }`}
          >
            {/* Subtle corner specular glow tint inside thumb */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                isDark
                  ? 'bg-[radial-gradient(circle_at_18%_85%,rgba(140,164,255,0.42),transparent_62%)]'
                  : 'bg-[radial-gradient(circle_at_82%_15%,rgba(255,176,84,0.46),transparent_62%)]'
              }`}
            />

            {/* Dot-Matrix Particle Canvas Icon */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="relative z-10 w-[22px] h-[22px]"
            />
          </span>
        </span>
      </span>
    </button>
  );
};
