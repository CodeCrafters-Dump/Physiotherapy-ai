import React, { useState } from 'react';
import step1Img from '../../assets/step-1.jpg';
import step2Img from '../../assets/step-2.jpg';
import step3Img from '../../assets/step-3.jpg';

interface StepItem {
  num: string;
  tag: string;
  title: string;
  desc: string;
  img: string;
  alt: string;
  caption: string;
  overlayType: 'select' | 'frame' | 'flow';
  offsetClass: string;
}

const STEPS: StepItem[] = [
  {
    num: '01',
    tag: 'Select',
    title: 'Pick your movement',
    desc: 'Choose Bodyweight Squat for full real-time MediaPipe tracking and set a comfortable rep goal for today.',
    img: step1Img,
    alt: 'Minimalist wellness space with a rolled terracotta yoga mat on light oak floor',
    caption: 'Bodyweight Squat • Live AI',
    overlayType: 'select',
    offsetClass: 'md:mt-0',
  },
  {
    num: '02',
    tag: 'Frame',
    title: 'Prop up any camera',
    desc: 'Rest your phone or laptop nearby. Kaivalya automatically verifies framing, lighting, and pose clarity.',
    img: step2Img,
    alt: 'Minimalist smartphone on a matte stone stand beside a cream yoga mat',
    caption: 'Auto-framing check',
    overlayType: 'frame',
    offsetClass: 'md:mt-8',
  },
  {
    num: '03',
    tag: 'Flow',
    title: 'Move with live cues',
    desc: 'Follow whisper-quiet skeleton alignment overlays and watch every controlled repetition count automatically.',
    img: step3Img,
    alt: 'Sleek laptop on a travertine bench facing a sunlit yoga mat',
    caption: 'Real-time angle tracking',
    overlayType: 'flow',
    offsetClass: 'md:mt-0',
  },
];

// Subtle tactile chime when focusing a column
let hoverAudioCtx: AudioContext | null = null;
function playSoftTick(index: number) {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!hoverAudioCtx) hoverAudioCtx = new AudioCtx();
    if (hoverAudioCtx.state !== 'running') return;

    const now = hoverAudioCtx.currentTime;
    const osc = hoverAudioCtx.createOscillator();
    const gain = hoverAudioCtx.createGain();
    const freq = 520 + index * 70;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(hoverAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  } catch {
    // Ignore audio restrictions
  }
}

const StepOverlay: React.FC<{ type: StepItem['overlayType']; hovered: boolean }> = ({
  type,
  hovered,
}) => {
  if (type === 'select') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-500 ${
          hovered ? 'opacity-95' : 'opacity-45'
        }`}
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 320 380"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle
            cx="160"
            cy="190"
            r="64"
            stroke="rgba(255,255,255,0.52)"
            strokeWidth="1"
            className="process-ring-breathe"
          />
          <circle
            cx="160"
            cy="190"
            r="98"
            stroke="rgba(255,255,255,0.24)"
            strokeWidth="1"
            strokeDasharray="3 7"
            className="process-ring-rotate"
          />
          <circle cx="160" cy="190" r="3.5" fill="#FF8A47" className="process-dot-pulse" />
        </svg>
      </div>
    );
  }

  if (type === 'frame') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 overflow-hidden p-6 flex items-center justify-center transition-opacity duration-500 ${
          hovered ? 'opacity-100' : 'opacity-50'
        }`}
      >
        <div className="relative w-full h-full max-w-[82%] max-h-[78%] process-frame-lock">
          <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-white/85" />
          <span className="absolute top-0 right-0 w-5 h-5 border-t border-r border-white/85" />
          <span className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-white/85" />
          <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-white/85" />
          {hovered && (
            <div className="absolute inset-x-1 h-px bg-gradient-to-r from-transparent via-[#FF9A5A] to-transparent shadow-[0_0_12px_rgba(255,138,71,0.85)] process-horizon-scan" />
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-500 ${
        hovered ? 'opacity-100' : 'opacity-55'
      }`}
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 320 380"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M 156 112 C 154 150, 158 182, 164 218 L 138 278 L 154 328"
          stroke="rgba(255,255,255,0.88)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="process-pose-trace"
        />
        <path
          d="M 164 218 L 190 272 L 178 326"
          stroke="rgba(255,154,90,0.9)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="process-pose-trace-delayed"
        />
        {[
          { cx: 156, cy: 112, delay: '0s' },
          { cx: 164, cy: 218, delay: '0.3s' },
          { cx: 138, cy: 278, delay: '0.6s' },
          { cx: 190, cy: 272, delay: '0.9s' },
        ].map((node, i) => (
          <g key={i}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="8"
              stroke="rgba(255,255,255,0.52)"
              strokeWidth="1"
              className="hero-node-ring"
              style={{ animationDelay: node.delay }}
            />
            <circle cx={node.cx} cy={node.cy} r="2.8" fill="#FFFFFF" />
          </g>
        ))}
      </svg>
    </div>
  );
};

export const ProcessShowcase: React.FC = () => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [tilt, setTilt] = useState<{ idx: number; x: number; y: number } | null>(null);

  const handleMouseMove = (idx: number, e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ idx, x: nx, y: ny });
  };

  return (
    <div className="relative w-full">
      {/* Subtle animated horizontal connecting hairline across all 3 steps (desktop) */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute top-[185px] left-[12%] right-[12%] h-px bg-ink/10 z-0 overflow-hidden"
      >
        <div
          className="h-full w-1/3 bg-gradient-to-r from-transparent via-coral/70 to-transparent domino-rail-scan"
          style={{ animationDuration: '4.6s' }}
        />
      </div>

      {/* Borderless 3-Column Open Architectural Triptych — All 3 Visible Simultaneously */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-9 lg:gap-12 items-start">
        {STEPS.map((step, idx) => {
          const isHovered = hoveredIdx === idx;
          const isMuted = hoveredIdx !== null && hoveredIdx !== idx;
          const activeTilt = tilt?.idx === idx ? tilt : null;

          return (
            <article
              key={step.num}
              onMouseEnter={() => {
                setHoveredIdx(idx);
                playSoftTick(idx);
              }}
              onMouseLeave={() => {
                setHoveredIdx(null);
                setTilt(null);
              }}
              onMouseMove={(e) => handleMouseMove(idx, e)}
              className={`group flex flex-col gap-6 ${step.offsetClass} transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`}
              style={{
                opacity: isMuted ? 0.68 : 1,
                transform: isHovered ? 'translate3d(0, -10px, 0)' : 'translate3d(0, 0, 0)',
              }}
            >
              {/* Sculptural Arched Photographic Portal (no card box around text) */}
              <div
                className="relative w-full aspect-[4/4.6] rounded-t-[200px] rounded-b-[24px] overflow-hidden border border-white/85"
                style={{
                  transform: activeTilt
                    ? `perspective(900px) rotateY(${(activeTilt.x * 10).toFixed(2)}deg) rotateX(${(-activeTilt.y * 8).toFixed(2)}deg)`
                    : 'perspective(900px) rotateY(0deg) rotateX(0deg)',
                  transition: activeTilt
                    ? 'transform 140ms ease-out, box-shadow 450ms ease'
                    : 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 450ms ease',
                  boxShadow: isHovered
                    ? '0 30px 60px -22px rgba(30, 22, 18, 0.28), 0 10px 24px -10px rgba(227, 77, 50, 0.22)'
                    : '0 20px 42px -24px rgba(30, 22, 18, 0.2)',
                }}
              >
                <img
                  src={step.img}
                  alt={step.alt}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out"
                  style={{
                    transform: activeTilt
                      ? `translate3d(${(-activeTilt.x * 10).toFixed(1)}px, ${(-activeTilt.y * 8).toFixed(1)}px, 0) scale(1.07)`
                      : isHovered
                        ? 'scale(1.05)'
                        : 'scale(1.01)',
                  }}
                />

                {/* Soft warm gradient for depth */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1A1310]/48 via-transparent to-[#1A1310]/10"
                />

                {/* Cursor-reactive warm specular light */}
                {activeTilt && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `radial-gradient(280px circle at ${(activeTilt.x + 0.5) * 100}% ${(activeTilt.y + 0.5) * 100}%, rgba(255, 212, 182, 0.3), transparent 62%)`,
                    }}
                  />
                )}

                {/* Whisper-quiet bespoke AI micro-overlay */}
                <StepOverlay type={step.overlayType} hovered={isHovered} />

                {/* Etched floating numeral inside bottom-left of arch */}
                <span className="absolute bottom-5 left-6 z-20 font-serif italic text-[46px] lg:text-[52px] leading-none text-white drop-shadow-sm select-none">
                  {step.num}
                </span>

                {/* Small tag pill top-right inside arch */}
                <span className="absolute bottom-6 right-6 z-20 font-mono text-[10px] uppercase tracking-[0.2em] text-white/90">
                  {step.tag}
                </span>
              </div>

              {/* Open Borderless Typography Directly on Studio Canvas */}
              <div className="flex flex-col gap-3 px-1">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-[1.5px] rounded-full bg-gradient-to-r from-[#FF8A47] to-[#C8375B] transition-all duration-500 ease-out ${
                      isHovered ? 'w-10 opacity-100' : 'w-5 opacity-55'
                    }`}
                  />
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-coral">
                    {step.caption}
                  </span>
                </div>

                <h3
                  className={`font-serif italic text-[32px] lg:text-[36px] leading-[1.04] transition-colors duration-300 ${
                    isHovered ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  {step.title}
                </h3>

                <p className="font-body text-[14.5px] leading-[1.7] text-on-surface-variant">
                  {step.desc}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
