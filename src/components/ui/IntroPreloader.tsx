import React, { useEffect, useState } from 'react';

interface Point {
  x: number;
  y: number;
}

interface PoseState {
  head: Point;
  core: Point;
  armR: Point;      // raised reaching hand
  armRCtrl1: Point;
  armRCtrl2: Point;
  legR: Point;      // forward lunge foot
  legRCtrl1: Point;
  legRCtrl2: Point;
  armL: Point;      // grounded/back arm
  armLCtrl1: Point;
  armLCtrl2: Point;
  legL: Point;      // supporting foot
  legLCtrl1: Point;
  legLCtrl2: Point;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Point, b: Point, t: number): Point => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

// 1) Neutral standing pose (athlete ready)
const STAND_POSE: PoseState = {
  head: { x: 40, y: 14 },
  core: { x: 40, y: 40 },
  armR: { x: 54, y: 41 },
  armRCtrl1: { x: 48, y: 29 },
  armRCtrl2: { x: 44, y: 34 },
  legR: { x: 48, y: 66 },
  legRCtrl1: { x: 43, y: 50 },
  legRCtrl2: { x: 46, y: 59 },
  armL: { x: 26, y: 41 },
  armLCtrl1: { x: 32, y: 29 },
  armLCtrl2: { x: 36, y: 34 },
  legL: { x: 32, y: 66 },
  legLCtrl1: { x: 37, y: 50 },
  legLCtrl2: { x: 34, y: 59 },
};

// 2) Mid-exercise dynamic lunge + reach
const LUNGE_POSE: PoseState = {
  head: { x: 43, y: 18 },
  core: { x: 39, y: 44 },
  armR: { x: 63, y: 14 },
  armRCtrl1: { x: 55, y: 19 },
  armRCtrl2: { x: 44, y: 30 },
  legR: { x: 62, y: 66 },
  legRCtrl1: { x: 47, y: 51 },
  legRCtrl2: { x: 54, y: 59 },
  armL: { x: 18, y: 33 },
  armLCtrl1: { x: 25, y: 38 },
  armLCtrl2: { x: 32, y: 41 },
  legL: { x: 21, y: 66 },
  legLCtrl1: { x: 31, y: 51 },
  legLCtrl2: { x: 24, y: 58 },
};

// 3) Exact Kaivalya V2·B "Ribbon × Human Flow" logo geometry
const LOGO_POSE: PoseState = {
  head: { x: 38.5, y: 14.5 },
  core: { x: 36, y: 42 },
  armR: { x: 60, y: 22 },
  armRCtrl1: { x: 49, y: 21 },
  armRCtrl2: { x: 38, y: 30 },
  legR: { x: 57, y: 65 },
  legRCtrl1: { x: 38, y: 51 },
  legRCtrl2: { x: 46, y: 59 },
  armL: { x: 23, y: 26 },
  armLCtrl1: { x: 26, y: 35 },
  armLCtrl2: { x: 31, y: 39 },
  legL: { x: 25, y: 65 },
  legLCtrl1: { x: 29, y: 48 },
  legLCtrl2: { x: 25, y: 56 },
};

const interpolatePose = (a: PoseState, b: PoseState, t: number): PoseState => ({
  head: lerpPt(a.head, b.head, t),
  core: lerpPt(a.core, b.core, t),
  armR: lerpPt(a.armR, b.armR, t),
  armRCtrl1: lerpPt(a.armRCtrl1, b.armRCtrl1, t),
  armRCtrl2: lerpPt(a.armRCtrl2, b.armRCtrl2, t),
  legR: lerpPt(a.legR, b.legR, t),
  legRCtrl1: lerpPt(a.legRCtrl1, b.legRCtrl1, t),
  legRCtrl2: lerpPt(a.legRCtrl2, b.legRCtrl2, t),
  armL: lerpPt(a.armL, b.armL, t),
  armLCtrl1: lerpPt(a.armLCtrl1, b.armLCtrl1, t),
  armLCtrl2: lerpPt(a.armLCtrl2, b.armLCtrl2, t),
  legL: lerpPt(a.legL, b.legL, t),
  legLCtrl1: lerpPt(a.legLCtrl1, b.legLCtrl1, t),
  legLCtrl2: lerpPt(a.legLCtrl2, b.legLCtrl2, t),
});

const TOTAL_DURATION_MS = 2850;

export const IntroPreloader: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return !reduced;
  });
  const [progress, setProgress] = useState(0); // 0 → 1

  useEffect(() => {
    if (!visible) return;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const p = clamp01(elapsed / TOTAL_DURATION_MS);
      setProgress(p);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setVisible(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [visible]);

  if (!visible) return null;

  // Timeline stages (normalized 0..1 of 2.85s)
  // 0.00 - 0.14: Stand ready
  // 0.14 - 0.38: Dynamic lunge + reach exercise
  // 0.38 - 0.62: Smooth morph into EXACT Kaivalya logo pose
  // 0.44 - 0.72: Stroke thickens from AI skeleton (2.6px) → silk ribbons (11.5px) + tile appears
  // 0.74 - 1.00: Radial sunset iris wipe reveals the real screen
  let pose: PoseState;
  if (progress < 0.14) {
    pose = STAND_POSE;
  } else if (progress < 0.38) {
    pose = interpolatePose(STAND_POSE, LUNGE_POSE, easeInOutCubic((progress - 0.14) / 0.24));
  } else if (progress < 0.62) {
    pose = interpolatePose(LUNGE_POSE, LOGO_POSE, easeOutQuint((progress - 0.38) / 0.24));
  } else {
    pose = LOGO_POSE;
  }

  const morphT = easeOutQuint(clamp01((progress - 0.44) / 0.24));
  const strokeWidth = lerp(2.8, 11.5, morphT);
  const headRadius = lerp(3.9, 5.2, morphT);
  const tileOpacity = easeOutQuint(clamp01((progress - 0.5) / 0.18));
  const skeletonOpacity = 1 - morphT;
  const wordmarkOpacity = easeOutQuint(clamp01((progress - 0.56) / 0.16));
  const wordmarkShift = lerp(10, 0, wordmarkOpacity);

  // Lock-on ring expands once right as the pose matches
  const pulseT = clamp01((progress - 0.52) / 0.22);
  const pulseRadius = lerp(3.5, 22, easeOutQuint(pulseT));
  const pulseOpacity = pulseT > 0 && pulseT < 1 ? (1 - pulseT) * 0.75 : 0;

  // Exit reveal: container fades + scales slightly as a luminous ring opens
  const exitT = easeInOutCubic(clamp01((progress - 0.76) / 0.24));
  const overlayOpacity = 1 - exitT;
  const stageScale = lerp(1, 1.12, exitT);

  const backPath = `M ${pose.armR.x} ${pose.armR.y} C ${pose.armRCtrl1.x} ${pose.armRCtrl1.y}, ${pose.armRCtrl2.x} ${pose.armRCtrl2.y}, ${pose.core.x} ${pose.core.y} C ${pose.legRCtrl1.x} ${pose.legRCtrl1.y}, ${pose.legRCtrl2.x} ${pose.legRCtrl2.y}, ${pose.legR.x} ${pose.legR.y}`;
  const frontPath = `M ${pose.armL.x} ${pose.armL.y} C ${pose.armLCtrl1.x} ${pose.armLCtrl1.y}, ${pose.armLCtrl2.x} ${pose.armLCtrl2.y}, ${pose.core.x} ${pose.core.y} C ${pose.legLCtrl1.x} ${pose.legLCtrl1.y}, ${pose.legLCtrl2.x} ${pose.legLCtrl2.y}, ${pose.legL.x} ${pose.legL.y}`;

  const statusText =
    progress < 0.38
      ? 'TRACKING · 33 LANDMARKS'
      : progress < 0.58
      ? 'ALIGNING POSTURE'
      : 'POSE LOCKED · KAIVALYA';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden"
      style={{
        opacity: overlayOpacity,
        pointerEvents: exitT > 0.65 ? 'none' : 'auto',
        background:
          'radial-gradient(circle at 50% 42%, #2B1A1C 0%, #161418 52%, #0D0C0F 100%)',
      }}
    >
      {/* Ambient sunset aura blooming behind the figure */}
      <div
        className="absolute w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(255,154,90,0.28) 0%, rgba(227,77,50,0.22) 45%, rgba(200,55,91,0.08) 72%, transparent 100%)',
          transform: `scale(${lerp(0.85, 1.35, exitT)})`,
        }}
      />

      {/* Centered Animated Stage */}
      <div
        className="relative flex flex-col items-center gap-5"
        style={{ transform: `scale(${stageScale})` }}
      >
        {/* Viewfinder corner brackets that fade away as the logo tile forms */}
        <div className="relative w-[172px] h-[172px] sm:w-[208px] sm:h-[208px] flex items-center justify-center">
          <svg
            viewBox="0 0 80 80"
            fill="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ opacity: skeletonOpacity * 0.68 }}
          >
            <g stroke="#FF9A5A" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 17 L9 11 Q9 9 11 9 L17 9" />
              <path d="M63 9 L69 9 Q71 9 71 11 L71 17" />
              <path d="M71 63 L71 69 Q71 71 69 71 L63 71" />
              <path d="M17 71 L11 71 Q9 71 9 69 L9 63" />
            </g>
            {/* Subtle tracking ground line */}
            <line
              x1="15"
              y1="67"
              x2="65"
              y2="67"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="0.7"
              strokeDasharray="2 2.5"
            />
          </svg>

          {/* The Live Morphing Figure → Kaivalya Logo */}
          <svg viewBox="0 0 80 80" fill="none" className="w-full h-full drop-shadow-[0_18px_42px_rgba(227,77,50,0.34)]">
            <defs>
              <linearGradient id="introBg" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#24181A" />
                <stop offset="100%" stopColor="#111115" />
              </linearGradient>
              <linearGradient id="introFront" x1="18" y1="14" x2="48" y2="68" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFC078" />
                <stop offset="50%" stopColor="#FF7847" />
                <stop offset="100%" stopColor="#E34D32" />
              </linearGradient>
              <linearGradient id="introBack" x1="64" y1="16" x2="32" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E34D32" />
                <stop offset="55%" stopColor="#C8375B" />
                <stop offset="100%" stopColor="#761F42" />
              </linearGradient>
              <radialGradient id="introGlow" cx="45%" cy="35%" r="50%">
                <stop offset="0%" stopColor="#FF9A5A" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#FF9A5A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Logo Squircle Tile fading in around the locked pose */}
            <g style={{ opacity: tileOpacity }}>
              <rect width="80" height="80" rx="22" fill="url(#introBg)" />
              <rect
                x="0.9"
                y="0.9"
                width="78.2"
                height="78.2"
                rx="21.1"
                stroke="rgba(255,154,90,0.28)"
                strokeWidth="1.2"
              />
              <circle cx="40" cy="36" r="32" fill="url(#introGlow)" />
            </g>

            {/* Lock-on ripple ring */}
            {pulseOpacity > 0 && (
              <circle
                cx={pose.core.x}
                cy={pose.core.y}
                r={pulseRadius}
                stroke="#FF9A5A"
                strokeWidth="1.4"
                opacity={pulseOpacity}
              />
            )}

            {/* Back ribbon (becomes reaching arm + forward lunge leg) */}
            <path
              d={backPath}
              stroke="url(#introBack)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
            <path
              d="M58 23.2 C48 23, 40 31, 38 40"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ opacity: morphT }}
            />

            {/* Front ribbon (becomes grounded spine + supporting leg) */}
            <path
              d={frontPath}
              stroke="url(#introFront)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
            <path
              d="M24.2 28 C27 34, 31 38, 34 40"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ opacity: morphT }}
            />

            {/* Skeleton alignment spine line (fades out once ribbons fill in) */}
            <line
              x1={pose.head.x}
              y1={pose.head.y}
              x2={pose.core.x}
              y2={pose.core.y}
              stroke="#FFFDFB"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeDasharray="2 2"
              style={{ opacity: skeletonOpacity * 0.72 }}
            />

            {/* Head node → Floating Bindu */}
            <circle cx={pose.head.x} cy={pose.head.y} r={headRadius} fill="url(#introFront)" />
            <circle
              cx={pose.head.x - 1.3}
              cy={pose.head.y - 1.3}
              r="1.5"
              fill="rgba(255,255,255,0.68)"
              style={{ opacity: morphT }}
            />

            {/* Active AI joint landmark dots (fade smoothly as logo solidifies) */}
            <g style={{ opacity: skeletonOpacity }}>
              <circle cx={pose.armR.x} cy={pose.armR.y} r="2.2" fill="#FFFDFB" />
              <circle cx={pose.armL.x} cy={pose.armL.y} r="2.2" fill="#FFFDFB" />
              <circle cx={pose.legR.x} cy={pose.legR.y} r="2.2" fill="#FF9A5A" />
              <circle cx={pose.legL.x} cy={pose.legL.y} r="2.2" fill="#FF9A5A" />
            </g>

            {/* Core Equilibrium Pivot Node */}
            <circle cx={pose.core.x} cy={pose.core.y} r="5.8" fill="rgba(255,255,255,0.22)" />
            <circle
              cx={pose.core.x}
              cy={pose.core.y}
              r="3.2"
              fill="#17171B"
              stroke="#FFFDFB"
              strokeWidth="1.8"
            />

            {/* Balance baseline arc beneath stance */}
            <path
              d="M20 71 Q40 67.5 60 71"
              stroke="rgba(255,154,90,0.46)"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ opacity: morphT }}
            />
          </svg>
        </div>

        {/* Exact Samarkan wordmark + subtle live telemetry status */}
        <div className="flex flex-col items-center gap-2 min-h-[58px]">
          <span
            className="text-[28px] sm:text-[34px] leading-none tracking-[0.02em] bg-gradient-to-r from-[#F7EFEA] via-[#FF8E52] to-[#E35D82] bg-clip-text text-transparent"
            style={{
              fontFamily: "'Samarkan', 'Noto Serif Devanagari', serif",
              opacity: wordmarkOpacity,
              transform: `translateY(${wordmarkShift}px)`,
            }}
          >
            kaivalya
          </span>
          <span
            className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#FFB168]/80 uppercase"
            style={{ opacity: progress < 0.78 ? 0.85 : 0 }}
          >
            {statusText}
          </span>
        </div>
      </div>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute bottom-6 right-6 px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-wide text-white/55 hover:text-white border border-white/15 hover:border-white/30 bg-white/5 backdrop-blur-md transition-colors cursor-pointer"
      >
        Skip
      </button>
    </div>
  );
};
