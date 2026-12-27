import React, { useEffect, useState } from 'react';

interface Point {
  x: number;
  y: number;
}

interface FlowPose {
  head: Point;
  shoulder: Point;
  hip: Point;
  handUp: Point;
  handUpCtrl: Point;
  footFwd: Point;
  kneeFwd: Point;
  handBack: Point;
  handBackCtrl: Point;
  footBack: Point;
  kneeBack: Point;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Point, b: Point, t: number): Point => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

// 1) Calm upright starting breath (Tadasana / open stance)
const POSE_OPEN: FlowPose = {
  head: { x: 40, y: 15.5 },
  shoulder: { x: 40, y: 27 },
  hip: { x: 40, y: 44 },
  handUp: { x: 52, y: 17 },
  handUpCtrl: { x: 49, y: 25 },
  footFwd: { x: 46, y: 66 },
  kneeFwd: { x: 44, y: 55 },
  handBack: { x: 28, y: 18 },
  handBackCtrl: { x: 31, y: 25 },
  footBack: { x: 34, y: 66 },
  kneeBack: { x: 36, y: 55 },
};

// 2) Graceful Warrior / Side-Stretch Lunge (real organic human flow)
const POSE_FLOW: FlowPose = {
  head: { x: 43, y: 16.5 },
  shoulder: { x: 42, y: 28.5 },
  hip: { x: 38.5, y: 44.5 },
  handUp: { x: 63, y: 14 },
  handUpCtrl: { x: 53, y: 17 },
  footFwd: { x: 59, y: 66 },
  kneeFwd: { x: 52, y: 53 },
  handBack: { x: 18, y: 31 },
  handBackCtrl: { x: 28, y: 31 },
  footBack: { x: 22, y: 66 },
  kneeBack: { x: 29, y: 55 },
};

// 3) Seamless settlement into EXACT Kaivalya V2·B "Ribbon × Human Flow" logo mark
const POSE_LOGO: FlowPose = {
  head: { x: 38.5, y: 14.5 },
  shoulder: { x: 37.5, y: 28 },
  hip: { x: 36, y: 42 },
  handUp: { x: 60, y: 22 },
  handUpCtrl: { x: 49, y: 21 },
  footFwd: { x: 57, y: 65 },
  kneeFwd: { x: 46, y: 56 },
  handBack: { x: 23, y: 26 },
  handBackCtrl: { x: 26, y: 35 },
  footBack: { x: 25, y: 65 },
  kneeBack: { x: 26.5, y: 53 },
};

const mixPose = (a: FlowPose, b: FlowPose, t: number): FlowPose => ({
  head: lerpPt(a.head, b.head, t),
  shoulder: lerpPt(a.shoulder, b.shoulder, t),
  hip: lerpPt(a.hip, b.hip, t),
  handUp: lerpPt(a.handUp, b.handUp, t),
  handUpCtrl: lerpPt(a.handUpCtrl, b.handUpCtrl, t),
  footFwd: lerpPt(a.footFwd, b.footFwd, t),
  kneeFwd: lerpPt(a.kneeFwd, b.kneeFwd, t),
  handBack: lerpPt(a.handBack, b.handBack, t),
  handBackCtrl: lerpPt(a.handBackCtrl, b.handBackCtrl, t),
  footBack: lerpPt(a.footBack, b.footBack, t),
  kneeBack: lerpPt(a.kneeBack, b.kneeBack, t),
});

const TOTAL_MS = 2900;

export const IntroPreloader: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let raf = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const p = clamp01((now - start) / TOTAL_MS);
      setProgress(p);
      if (p < 1) {
        raf = requestAnimationFrame(loop);
      } else {
        setVisible(false);
      }
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  if (!visible) return null;

  // Timeline:
  // 0.00 - 0.14: Soft entrance & open stance breath
  // 0.14 - 0.42: Graceful lunge / reach stretch flow
  // 0.42 - 0.66: Effortlessly settles into the exact V2·B logo geometry
  // 0.50 - 0.72: Sculpted ribbons bloom & logo squircle softly materializes
  // 0.76 - 1.00: Warm editorial fade/lift reveals the real landing page
  let pose: FlowPose;
  if (progress < 0.14) {
    pose = POSE_OPEN;
  } else if (progress < 0.42) {
    pose = mixPose(POSE_OPEN, POSE_FLOW, easeInOutSine((progress - 0.14) / 0.28));
  } else if (progress < 0.66) {
    pose = mixPose(POSE_FLOW, POSE_LOGO, easeInOutCubic((progress - 0.42) / 0.24));
  } else {
    pose = POSE_LOGO;
  }

  const settleT = easeOutExpo(clamp01((progress - 0.48) / 0.24));
  const enterT = easeOutExpo(clamp01(progress / 0.22));
  const exitT = easeInOutCubic(clamp01((progress - 0.78) / 0.22));

  // Ribbon widths stay lush & calligraphic the whole time (zero stiff stick figure!)
  const bodyStroke = lerp(7.2, 11.5, settleT);
  const headR = lerp(4.6, 5.2, settleT);
  const tileOpacity = settleT;
  const wordOpacity = easeOutExpo(clamp01((progress - 0.56) / 0.18));
  const wordY = lerp(8, 0, wordOpacity);

  // Soft watercolor bloom when pose locks
  const bloomT = clamp01((progress - 0.52) / 0.28);
  const bloomScale = lerp(0.7, 1.35, easeOutExpo(bloomT));
  const bloomOpacity = (1 - bloomT) * 0.42;

  // Real organic human limb curves that smoothly interpolate into the logo's ribbons
  const backRibbon = `M ${pose.handUp.x} ${pose.handUp.y} Q ${pose.handUpCtrl.x} ${pose.handUpCtrl.y} ${pose.hip.x} ${pose.hip.y} Q ${pose.kneeFwd.x} ${pose.kneeFwd.y} ${pose.footFwd.x} ${pose.footFwd.y}`;
  const frontRibbon = `M ${pose.handBack.x} ${pose.handBack.y} Q ${pose.handBackCtrl.x} ${pose.handBackCtrl.y} ${pose.hip.x} ${pose.hip.y} Q ${pose.kneeBack.x} ${pose.kneeBack.y} ${pose.footBack.x} ${pose.footBack.y}`;

  // Subtle torso curve only during the human movement phase (melts into logo ribbons on lock)
  const torsoOpacity = (1 - settleT) * 0.9;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#F8F5F0] dark:bg-[#141112]"
      style={{
        opacity: 1 - exitT,
        transform: `translate3d(0, ${lerp(0, -18, exitT)}px, 0)`,
        pointerEvents: exitT > 0.65 ? 'none' : 'auto',
      }}
    >
      {/* Ultra-soft breathing watercolor sunset aura */}
      <div
        className="absolute w-[380px] h-[380px] sm:w-[540px] sm:h-[540px] rounded-full blur-[90px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(255,176,120,0.42) 0%, rgba(227,77,50,0.22) 45%, rgba(200,55,91,0.10) 70%, transparent 100%)',
          transform: `scale(${lerp(0.82, 1.24, progress)})`,
          opacity: enterT,
        }}
      />

      {/* Stage */}
      <div
        className="relative flex flex-col items-center gap-6"
        style={{
          opacity: enterT,
          transform: `scale(${lerp(0.95, 1, enterT) * lerp(1, 1.05, exitT)})`,
        }}
      >
        <div className="relative w-[176px] h-[176px] sm:w-[216px] sm:h-[216px] flex items-center justify-center">
          {/* Warm breathing halo on pose settle */}
          <div
            className="absolute inset-4 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(255,138,80,0.38) 0%, rgba(227,77,50,0.16) 52%, transparent 75%)',
              transform: `scale(${bloomScale})`,
              opacity: bloomOpacity,
            }}
          />

          <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="edTileLight" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFDFB" />
                <stop offset="100%" stopColor="#F6E7E0" />
              </linearGradient>
              <linearGradient id="edTileDark" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#26191B" />
                <stop offset="100%" stopColor="#121114" />
              </linearGradient>
              <linearGradient id="edFront" x1="18" y1="14" x2="48" y2="68" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFC078" />
                <stop offset="50%" stopColor="#FF7847" />
                <stop offset="100%" stopColor="#E34D32" />
              </linearGradient>
              <linearGradient id="edBack" x1="64" y1="16" x2="32" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E34D32" />
                <stop offset="55%" stopColor="#C8375B" />
                <stop offset="100%" stopColor="#761F42" />
              </linearGradient>
              <radialGradient id="edGlow" cx="45%" cy="35%" r="50%">
                <stop offset="0%" stopColor="#FF9A5A" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#FF9A5A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Logo Squircle Tile softly materializing around the pose */}
            <g style={{ opacity: tileOpacity }}>
              <rect width="80" height="80" rx="22" fill="url(#edTileLight)" className="dark:hidden" />
              <rect width="80" height="80" rx="22" fill="url(#edTileDark)" className="hidden dark:block" />
              <rect
                x="0.9"
                y="0.9"
                width="78.2"
                height="78.2"
                rx="21.1"
                strokeWidth="1.2"
                className="stroke-[rgba(227,77,50,0.2)] dark:stroke-[rgba(255,154,90,0.24)]"
              />
              <circle cx="40" cy="36" r="32" fill="url(#edGlow)" />
            </g>

            {/* Delicate shadow horizon line beneath feet during exercise */}
            <path
              d="M20 71 Q40 67.5 60 71"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="stroke-[rgba(227,77,50,0.34)] dark:stroke-[rgba(255,154,90,0.38)]"
              style={{ opacity: lerp(0.55, 1, settleT) }}
            />

            {/* Back Sculpted Ribbon — reaching arm → core → forward lunge leg */}
            <path
              d={backRibbon}
              stroke="url(#edBack)"
              strokeWidth={bodyStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M58 23.2 C48 23, 40 31, 38 40"
              stroke="rgba(255,255,255,0.36)"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ opacity: settleT }}
            />

            {/* Organic Torso Contour bridging shoulder → hip during live movement */}
            <path
              d={`M ${pose.shoulder.x} ${pose.shoulder.y} Q ${(pose.shoulder.x + pose.hip.x) / 2 + 1.5} ${(pose.shoulder.y + pose.hip.y) / 2} ${pose.hip.x} ${pose.hip.y}`}
              stroke="url(#edFront)"
              strokeWidth={lerp(8.8, 0, settleT)}
              strokeLinecap="round"
              style={{ opacity: torsoOpacity }}
            />

            {/* Front Sculpted Ribbon — supporting arm → core → back leg */}
            <path
              d={frontRibbon}
              stroke="url(#edFront)"
              strokeWidth={bodyStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M24.2 28 C27 34, 31 38, 34 40"
              stroke="rgba(255,255,255,0.52)"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ opacity: settleT }}
            />

            {/* Sculpted Head → Logo Bindu */}
            <circle cx={pose.head.x} cy={pose.head.y} r={headR} fill="url(#edFront)" />
            <circle
              cx={pose.head.x - 1.3}
              cy={pose.head.y - 1.3}
              r="1.5"
              fill="rgba(255,255,255,0.68)"
              style={{ opacity: settleT }}
            />

            {/* Quiet Core Equilibrium Pearl (no glowing sci-fi rings!) */}
            <circle
              cx={pose.hip.x}
              cy={pose.hip.y}
              r={lerp(2.2, 3.2, settleT)}
              strokeWidth="1.8"
              className="fill-[#FFFDFB] stroke-[#E34D32] dark:fill-[#17171B] dark:stroke-[#FFFDFB]"
              style={{ opacity: settleT }}
            />
          </svg>
        </div>

        {/* Pure Bilingual Editorial Wordmark (no tech/monospace text!) */}
        <div
          className="flex flex-col items-center gap-1.5"
          style={{
            opacity: wordOpacity,
            transform: `translate3d(0, ${wordY}px, 0)`,
          }}
        >
          <span
            className="text-[30px] sm:text-[36px] leading-none tracking-[0.02em] bg-gradient-to-r from-[#2D211D] via-[#E34D32] to-[#C8375B] dark:from-[#F7EFEA] dark:via-[#FF8E52] dark:to-[#E35D82] bg-clip-text text-transparent"
            style={{ fontFamily: "'Samarkan', 'Noto Serif Devanagari', serif" }}
          >
            kaivalya
          </span>
          <span
            className="text-[13px] tracking-[0.12em] text-[#5E5F5B]/75 dark:text-[#ABABA7]/80"
            style={{ fontFamily: "'Noto Serif Devanagari', serif" }}
          >
            कैवल्य
          </span>
        </div>
      </div>
    </div>
  );
};
