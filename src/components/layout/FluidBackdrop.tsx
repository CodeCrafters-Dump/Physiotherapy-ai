import React, { useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface FluidBackdropProps {
  variant?: 'light' | 'dark';
}

interface SlatConfig {
  id: number;
  leftPct: number;
  widthPct: number;
  topPct: number;
  heightPct: number;
  delaySec: number;
  durationSec: number;
  colorStart: string;
  colorMid: string;
  colorEnd: string;
  opacity: number;
}

const SLAT_COUNT = 18;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function interpolateStops(t: number, stops: Array<[number, [number, number, number]]>): string {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (clamped >= t0 && clamped <= t1) {
      const local = (clamped - t0) / (t1 - t0);
      const r = Math.round(lerp(c0[0], c1[0], local));
      const g = Math.round(lerp(c0[1], c1[1], local));
      const b = Math.round(lerp(c0[2], c1[2], local));
      return `${r}, ${g}, ${b}`;
    }
  }
  const last = stops[stops.length - 1][1];
  return `${last[0]}, ${last[1]}, ${last[2]}`;
}

const LIGHT_UPPER_STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [248, 224, 210]], // warm mist
  [0.25, [247, 200, 162]], // soft apricot
  [0.48, [242, 162, 122]], // peach coral
  [0.7, [229, 102, 104]], // vibrant coral-rose
  [0.88, [222, 134, 152]], // dusty rose
  [1.0, [238, 206, 214]], // faint blush
];

const LIGHT_MID_STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [244, 202, 190]],
  [0.22, [242, 164, 146]],
  [0.46, [234, 106, 110]],
  [0.68, [219, 76, 102]],
  [0.85, [216, 118, 148]],
  [1.0, [235, 188, 204]],
];

const LIGHT_LOWER_STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [242, 194, 194]],
  [0.25, [236, 146, 152]],
  [0.5, [228, 96, 118]],
  [0.72, [212, 74, 114]],
  [0.9, [206, 122, 156]],
  [1.0, [232, 196, 212]],
];

const DARK_UPPER_STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [130, 74, 62]],
  [0.3, [196, 112, 78]],
  [0.55, [222, 86, 68]],
  [0.78, [186, 56, 86]],
  [1.0, [110, 52, 76]],
];

const DARK_MID_STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [108, 54, 52]],
  [0.28, [184, 88, 72]],
  [0.54, [212, 70, 74]],
  [0.78, [168, 46, 88]],
  [1.0, [92, 42, 68]],
];

const DARK_LOWER_STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [74, 42, 46]],
  [0.3, [142, 62, 66]],
  [0.56, [168, 50, 82]],
  [0.8, [132, 40, 80]],
  [1.0, [68, 32, 54]],
];

export const FluidBackdrop: React.FC<FluidBackdropProps> = ({ variant }) => {
  const { theme } = useTheme();
  const resolvedVariant = variant === 'dark' ? 'dark' : theme;
  const isDark = resolvedVariant === 'dark';

  const slats = useMemo<SlatConfig[]>(() => {
    const startPct = 2;
    const spanPct = 96;
    const widthPct = spanPct / SLAT_COUNT;

    return Array.from({ length: SLAT_COUNT }, (_, idx) => {
      const t = idx / (SLAT_COUNT - 1);
      // Bell-like intensity curve with warmer presence along the left starting edge
      const edgeFade = Math.sin(Math.PI * Math.pow(t, 0.9));
      const opacity = isDark
        ? 0.28 + edgeFade * 0.56
        : 0.44 + edgeFade * 0.54;

      // Diagonal sweep starting higher on the left so the hero opening feels luminous
      const topPct = lerp(14, -8, Math.pow(t, 0.88));
      const heightPct = lerp(78, 92, Math.sin(Math.PI * t));

      const colorStart = interpolateStops(t, isDark ? DARK_UPPER_STOPS : LIGHT_UPPER_STOPS);
      const colorMid = interpolateStops(t, isDark ? DARK_MID_STOPS : LIGHT_MID_STOPS);
      const colorEnd = interpolateStops(t, isDark ? DARK_LOWER_STOPS : LIGHT_LOWER_STOPS);

      return {
        id: idx,
        leftPct: startPct + idx * widthPct,
        widthPct,
        topPct,
        heightPct,
        // Staggered phase creates a continuous rolling wave across the slats
        delaySec: -idx * 0.42,
        durationSec: 7.2 + (idx % 3) * 1.1,
        colorStart,
        colorMid,
        colorEnd,
        opacity,
      };
    });
  }, [isDark]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none ${
        isDark ? 'bg-[#171718]' : 'bg-[#F6F6F7]'
      }`}
      style={{ contain: 'strict', transform: 'translate3d(0, 0, 0)' }}
    >
      {/* Layer 1: Flowing liquid gradient underlayer (rich animated blur on desktop, crisp GPU-friendly gradients on phone) */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className={`absolute -top-24 -left-20 w-[56vw] h-[56vw] max-w-[700px] max-h-[700px] rounded-full blur-2xl md:blur-3xl opacity-85 ${
            isDark ? 'fluid-blob-dark-1' : 'fluid-blob-1'
          }`}
        />
        <div
          className={`hidden md:block absolute -bottom-24 -left-24 w-[62vw] h-[62vw] max-w-[780px] max-h-[780px] rounded-full blur-3xl ${
            isDark ? 'fluid-blob-dark-1' : 'fluid-blob-1'
          }`}
        />
        <div
          className={`absolute top-[10%] left-[22%] w-[54vw] h-[54vw] max-w-[700px] max-h-[700px] rounded-full blur-2xl md:blur-3xl ${
            isDark ? 'fluid-blob-dark-2' : 'fluid-blob-2'
          }`}
        />
        <div
          className={`hidden md:block absolute -top-28 -right-20 w-[56vw] h-[56vw] max-w-[720px] max-h-[720px] rounded-full blur-3xl ${
            isDark ? 'fluid-blob-dark-3' : 'fluid-blob-3'
          }`}
        />
      </div>

      {/* Layer 2: Animated vertical fluted glass slats forming a diagonal rising wave */}
      <div className="absolute inset-0 fluted-stage">
        {slats.map((slat) => {
          const edgeHighlight = isDark
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(255, 255, 255, 0.72)';
          const slatBodyGradient = isDark
            ? `linear-gradient(180deg,
                rgba(${slat.colorStart}, 0) 0%,
                rgba(${slat.colorStart}, 0.58) 26%,
                rgba(${slat.colorMid}, 0.85) 54%,
                rgba(${slat.colorEnd}, 0.62) 78%,
                rgba(${slat.colorEnd}, 0) 100%)`
            : `linear-gradient(180deg,
                rgba(${slat.colorStart}, 0) 0%,
                rgba(${slat.colorStart}, 0.72) 24%,
                rgba(${slat.colorMid}, 0.92) 56%,
                rgba(${slat.colorEnd}, 0.74) 80%,
                rgba(${slat.colorEnd}, 0) 100%)`;

          const horizontalFade = `linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 45%, rgba(0,0,0,0.22) 86%, rgba(0,0,0,0) 100%)`;

          return (
            <div
              key={slat.id}
              className="fluted-slat absolute will-change-transform"
              style={{
                left: `${slat.leftPct}%`,
                width: `${slat.widthPct + 0.35}%`,
                top: `${slat.topPct}%`,
                height: `${slat.heightPct}%`,
                opacity: slat.opacity,
                animationDuration: `${slat.durationSec}s`,
                animationDelay: `${slat.delaySec}s`,
              }}
            >
              {/* Colored fluid bar with smooth horizontal feathering */}
              <div
                className="w-full h-full"
                style={{
                  background: slatBodyGradient,
                  WebkitMaskImage: horizontalFade,
                  maskImage: horizontalFade,
                }}
              />
              {/* Crisp frosted left rib crease catching the light */}
              <div
                className="absolute inset-y-[10%] left-0 w-[1.5px]"
                style={{
                  background: `linear-gradient(180deg, transparent 0%, ${edgeHighlight} 35%, ${edgeHighlight} 65%, transparent 100%)`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Layer 3: Subtle moving diagonal specular glass sheen */}
      <div
        className={`absolute inset-0 fluted-sheen ${
          isDark ? 'fluted-sheen-dark' : 'fluted-sheen-light'
        }`}
      />

      {/* Layer 4: Frosted glass backdrop veil (desktop blur; lightweight tint on mobile to keep 60fps) */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-[#171718]/22 md:bg-transparent md:glass-veil-dark'
            : 'bg-white/10 md:bg-transparent md:glass-veil'
        }`}
      />

      {/* Layer 5: Fine tactile glass grain texture (desktop only, GPU-isolated, 1 octave for crisp fast render) */}
      <svg
        className="hidden md:block absolute inset-0 w-full h-full opacity-[0.05] mix-blend-multiply dark:mix-blend-overlay"
        style={{ transform: 'translate3d(0, 0, 0)', contain: 'strict' }}
      >
        <filter id={`frosted-grain-${resolvedVariant}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="1"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#frosted-grain-${resolvedVariant})`} />
      </svg>
    </div>
  );
};
