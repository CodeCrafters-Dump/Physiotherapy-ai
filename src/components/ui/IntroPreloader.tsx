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

// 1) Calm standing inhale — grounded in open space
const POSE_STAND: FlowPose = {
  head: { x: 40, y: 15 },
  shoulder: { x: 40, y: 27 },
  hip: { x: 40, y: 44 },
  handUp: { x: 50, y: 40 },
  handUpCtrl: { x: 48, y: 31 },
  footFwd: { x: 45, y: 66 },
  kneeFwd: { x: 43.5, y: 55 },
  handBack: { x: 30, y: 40 },
  handBackCtrl: { x: 32, y: 31 },
  footBack: { x: 35, y: 66 },
  kneeBack: { x: 36.5, y: 55 },
};

// 2) Full skyward arm rise (opening stretch)
const POSE_RISE: FlowPose = {
  head: { x: 40, y: 14 },
  shoulder: { x: 40, y: 26 },
  hip: { x: 40, y: 43 },
  handUp: { x: 52, y: 12 },
  handUpCtrl: { x: 49, y: 23 },
  footFwd: { x: 47, y: 66 },
  kneeFwd: { x: 44.5, y: 55 },
  handBack: { x: 28, y: 12 },
  handBackCtrl: { x: 31, y: 23 },
  footBack: { x: 33, y: 66 },
  kneeBack: { x: 35.5, y: 55 },
};

// 3) Deep graceful lunge & overhead side-reach
const POSE_LUNGE: FlowPose = {
  head: { x: 43.5, y: 16.5 },
  shoulder: { x: 42, y: 28.5 },
  hip: { x: 38.5, y: 44.5 },
  handUp: { x: 64, y: 14 },
  handUpCtrl: { x: 53, y: 17 },
  footFwd: { x: 60, y: 66 },
  kneeFwd: { x: 52.5, y: 53 },
  handBack: { x: 17, y: 30 },
  handBackCtrl: { x: 27.5, y: 31 },
  footBack: { x: 21, y: 66 },
  kneeBack: { x: 28.5, y: 55 },
};

// 4) Pure open-canvas settlement into exact Kaivalya V2·B "Ribbon × Human Flow" silhouette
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

const TOTAL_MS = 4400;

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

  // Extended 4-beat breathing choreography (4.4s total, NO box/tile):
  // 0.00 - 0.14: Calm open-canvas entrance & grounding stance
  // 0.14 - 0.34: Smooth skyward arm rise (inhale)
  // 0.34 - 0.58: Graceful wide lunge & overhead side-reach (flow)
  // 0.58 - 0.76: Effortlessly settles into exact V2·B logo mark in open space
  // 0.76 - 0.85: Quiet hold with kaivalya · कैवल्य breathing beneath
  // 0.85 - 1.00: Warm editorial dissolve upward into the landing page
  let pose: FlowPose;
  if (progress < 0.14) {
    pose = POSE_STAND;
  } else if (progress < 0.34) {
    pose = mixPose(POSE_STAND, POSE_RISE, easeInOutSine((progress - 0.14) / 0.2));
  } else if (progress < 0.58) {
    pose = mixPose(POSE_RISE, POSE_LUNGE, easeInOutSine((progress - 0.34) / 0.24));
  } else if (progress < 0.76) {
    pose = mixPose(POSE_LUNGE, POSE_LOGO, easeInOutCubic((progress - 0.58) / 0.18));
  } else {
    pose = POSE_LOGO;
  }

  const enterT = easeOutExpo(clamp01(progress / 0.18));
  const settleT = easeOutExpo(clamp01((progress - 0.6) / 0.2));
  const exitT = easeInOutCubic(clamp01((progress - 0.85) / 0.15));

  const bodyStroke = lerp(7.4, 11.5, settleT);
  const headR = lerp(4.7, 5.2, settleT);
  const torsoOpacity = (1 - settleT) * 0.9;
  const wordOpacity = easeOutExpo(clamp01((progress - 0.64) / 0.16));
  const wordY = lerp(10, 0, wordOpacity);

  // Soft watercolor bloom radiating as the final pose locks in open space
  const bloomT = clamp01((progress - 0.62) / 0.24);
  const bloomScale = lerp(0.75, 1.45, easeOutExpo(bloomT));
  const bloomOpacity = bloomT > 0 ? (1 - bloomT * 0.65) * 0.45 : 0;

  const backRibbon = `M ${pose.handUp.x} ${pose.handUp.y} Q ${pose.handUpCtrl.x} ${pose.handUpCtrl.y} ${pose.hip.x} ${pose.hip.y} Q ${pose.kneeFwd.x} ${pose.kneeFwd.y} ${pose.footFwd.x} ${pose.footFwd.y}`;
  const frontRibbon = `M ${pose.handBack.x} ${pose.handBack.y} Q ${pose.handBackCtrl.x} ${pose.handBackCtrl.y} ${pose.hip.x} ${pose.hip.y} Q ${pose.kneeBack.x} ${pose.kneeBack.y} ${pose.footBack.x} ${pose.footBack.y}`;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#F8F5F0] dark:bg-[#141112]"
      style={{
        opacity: 1 - exitT,
        transform: `translate3d(0, ${lerp(0, -22, exitT)}px, 0)`,
        pointerEvents: exitT > 0.65 ? 'none' : 'auto',
      }}
    >
      {/* Free-flowing breathing watercolor sunset aura across the full canvas */}
      <div
        className="absolute w-[420px] h-[420px] sm:w-[620px] sm:h-[620px] rounded-full blur-[100px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(255,178,120,0.44) 0%, rgba(227,77,50,0.22) 45%, rgba(200,55,91,0.10) 70%, transparent 100%)',
          transform: `scale(${lerp(0.84, 1.32, progress)})`,
          opacity: enterT,
        }}
      />

      {/* Open-Canvas Freeform Figure (ZERO box / tile / border) */}
      <div
        className="relative flex flex-col items-center gap-5"
        style={{
          opacity: enterT,
          transform: `scale(${lerp(0.94, 1, enterT) * lerp(1, 1.06, exitT)})`,
        }}
      >
        <div className="relative w-[220px] h-[220px] sm:w-[270px] sm:h-[270px] flex items-center justify-center">
          {/* Quiet warm glow blooming when the pose settles into the logo */}
          <div
            className="absolute inset-4 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(255,140,82,0.34) 0%, rgba(227,77,50,0.14) 50%, transparent 74%)',
              transform: `scale(${bloomScale})`,
              opacity: bloomOpacity,
            }}
          />

          <svg viewBox="0 0 80 80" fill="none" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="freeFront" x1="18" y1="14" x2="48" y2="68" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFC078" />
                <stop offset="50%" stopColor="#FF7847" />
                <stop offset="100%" stopColor="#E34D32" />
              </linearGradient>
              <linearGradient id="freeBack" x1="64" y1="16" x2="32" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E34D32" />
                <stop offset="55%" stopColor="#C8375B" />
                <stop offset="100%" stopColor="#761F42" />
              </linearGradient>
            </defs>

            {/* Delicate curved horizon shadow beneath feet */}
            <path
              d="M18 71 Q40 67.2 62 71"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="stroke-[rgba(227,77,50,0.34)] dark:stroke-[rgba(255,154,90,0.38)]"
              style={{ opacity: lerp(0.5, 1, settleT) }}
            />

            {/* Back Sculpted Ribbon — reaching arm → hip → forward lunge leg */}
            <path
              d={backRibbon}
              stroke="url(#freeBack)"
              strokeWidth={bodyStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M58 23.2 C48 23, 40 31, 38 40"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ opacity: settleT }}
            />

            {/* Smooth Torso Contour bridging shoulder → hip during the flow */}
            <path
              d={`M ${pose.shoulder.x} ${pose.shoulder.y} Q ${(pose.shoulder.x + pose.hip.x) / 2 + 1.4} ${(pose.shoulder.y + pose.hip.y) / 2} ${pose.hip.x} ${pose.hip.y}`}
              stroke="url(#freeFront)"
              strokeWidth={lerp(8.6, 0, settleT)}
              strokeLinecap="round"
              style={{ opacity: torsoOpacity }}
            />

            {/* Front Sculpted Ribbon — supporting arm → hip → grounded leg */}
            <path
              d={frontRibbon}
              stroke="url(#freeFront)"
              strokeWidth={bodyStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M24.2 28 C27 34, 31 38, 34 40"
              stroke="rgba(255,255,255,0.56)"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ opacity: settleT }}
            />

            {/* Sculpted Head → Floating Bindu */}
            <circle cx={pose.head.x} cy={pose.head.y} r={headR} fill="url(#freeFront)" />
            <circle
              cx={pose.head.x - 1.3}
              cy={pose.head.y - 1.3}
              r="1.5"
              fill="rgba(255,255,255,0.72)"
              style={{ opacity: settleT }}
            />

            {/* Quiet Core Equilibrium Pearl */}
            <circle
              cx={pose.hip.x}
              cy={pose.hip.y}
              r={lerp(2.2, 3.3, settleT)}
              strokeWidth="1.8"
              className="fill-[#F8F5F0] stroke-[#E34D32] dark:fill-[#141112] dark:stroke-[#FFFDFB]"
              style={{ opacity: settleT }}
            />
          </svg>
        </div>

        {/* Pure Bilingual Wordmark rising gently beneath the freeform logo */}
        <div
          className="flex flex-col items-center gap-1.5"
          style={{
            opacity: wordOpacity,
            transform: `translate3d(0, ${wordY}px, 0)`,
          }}
        >
          <span
            className="text-[32px] sm:text-[38px] leading-none tracking-[0.02em] bg-gradient-to-r from-[#2D211D] via-[#E34D32] to-[#C8375B] dark:from-[#F7EFEA] dark:via-[#FF8E52] dark:to-[#E35D82] bg-clip-text text-transparent"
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
