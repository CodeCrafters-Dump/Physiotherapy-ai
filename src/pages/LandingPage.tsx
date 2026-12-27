import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { EditorialFooter } from '../components/layout/EditorialFooter';
import { Navbar } from '../components/layout/Navbar';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { HeroPostureVisual } from '../components/ui/HeroPostureVisual';
import { ProcessShowcase } from '../components/ui/ProcessShowcase';
import { Reveal, ScrollProgressBar } from '../components/ui/Reveal';
import { EXERCISES } from '../data/exercises';

const MARQUEE_ITEMS = [
  'Posture',
  'Mobility',
  'Strength',
  'Balance',
  'Recovery',
  'Alignment',
];

const HERO_METRICS = [
  {
    value: 100,
    unit: '%',
    title: 'Private in browser',
    detail: 'Zero video recorded or uploaded',
    anchor: 14, // % position along the kinetic horizon
  },
  {
    value: 33,
    unit: 'pts',
    title: 'Live joint tracking',
    detail: 'Full-body biomechanical posture map',
    anchor: 50,
  },
  {
    value: 96,
    unit: '%',
    title: 'Pose confidence',
    detail: 'Real-time alignment calibration',
    anchor: 86,
  },
];

const TICK_COUNT = 61;

const HeroMetricsStrip: React.FC = () => {
  const [counts, setCounts] = useState([0, 0, 0]);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [cursorPct, setCursorPct] = useState<number | null>(null);
  const [driftPct, setDriftPct] = useState(50);

  // Smooth count-up once on load
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCounts(HERO_METRICS.map((m) => m.value));
      return;
    }

    let raf = 0;
    const start = performance.now();
    const duration = 1150;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCounts(HERO_METRICS.map((m) => Math.round(m.value * eased)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    const delayId = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, 180);

    return () => {
      window.clearTimeout(delayId);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Living sunset breath drift along the vernier axis when idle
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const start = performance.now();

    const breathe = (now: number) => {
      const t = (now - start) / 4200;
      const wave = 50 + Math.sin(t) * 34; // glides 16% -> 84% -> 16%
      setDriftPct(wave);
      raf = requestAnimationFrame(breathe);
    };

    raf = requestAnimationFrame(breathe);
    return () => cancelAnimationFrame(raf);
  }, []);

  const focusPct = cursorPct ?? (activeIdx !== null ? HERO_METRICS[activeIdx].anchor : driftPct);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, pct));
    setCursorPct(clamped);

    // Automatically magnetize closest metric
    let nearest = 0;
    let minDist = Infinity;
    HERO_METRICS.forEach((m, i) => {
      const d = Math.abs(m.anchor - clamped);
      if (d < minDist) {
        minDist = d;
        nearest = i;
      }
    });
    setActiveIdx(nearest);
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setCursorPct(null);
        setActiveIdx(null);
      }}
      className="mt-12 md:mt-14 pt-2 select-none"
    >
      {/* Kinetic Horizon — Zero Boxes, Zero Stars, Interactive Vernier Scale */}
      <div className="relative">
        {/* Top Row: Floating Pure Numerals & Whisper Labels */}
        <div className="grid grid-cols-3 items-end gap-2 sm:gap-6 pb-5">
          {HERO_METRICS.map((metric, idx) => {
            const dist = Math.abs(focusPct - metric.anchor);
            const intensity = Math.max(0, 1 - dist / 32); // 0..1 glow proximity
            const isSelected = activeIdx === idx;
            const alignClass =
              idx === 0
                ? 'items-start text-left'
                : idx === 1
                ? 'items-center text-center'
                : 'items-end text-right';

            return (
              <button
                key={metric.title}
                type="button"
                onClick={() => setActiveIdx(isSelected ? null : idx)}
                className={`group flex flex-col ${alignClass} bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`}
                style={{
                  transform: `translate3d(0, ${-intensity * 6}px, 0)`,
                }}
              >
                <div className="flex items-start tabular-nums leading-none">
                  <span
                    className={`font-serif italic text-[38px] sm:text-[50px] md:text-[58px] leading-[0.86] tracking-[-0.03em] transition-all duration-300 ${
                      intensity > 0.55
                        ? 'bg-gradient-to-r from-[#FF8C42] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent'
                        : 'text-on-surface/85 dark:text-white/80'
                    }`}
                  >
                    {counts[idx]}
                  </span>
                  <span
                    className="font-serif italic text-[16px] sm:text-[20px] leading-none mt-1 ml-0.5 transition-colors duration-300"
                    style={{
                      color:
                        intensity > 0.35
                          ? '#E34D32'
                          : 'var(--tw-prose-body, rgba(120,120,120,0.8))',
                    }}
                  >
                    {metric.unit}
                  </span>
                </div>

                {/* Single clean line swapping to poetic detail when illuminated */}
                <span className="mt-2 font-body text-[11px] sm:text-[12px] tracking-[0.02em] text-on-surface-variant transition-opacity duration-300">
                  {intensity > 0.65 && (
                    <span className="hidden sm:inline text-on-surface font-medium">
                      {metric.detail}
                    </span>
                  )}
                  <span className={intensity > 0.65 ? 'sm:hidden' : ''}>
                    {metric.title}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Continuous Precision Vernier Tick Ruler with Living Sunset Light Beam */}
        <div className="relative h-7 flex items-center">
          {/* Base hairline */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-ink/10 dark:bg-white/10" />

          {/* Traveling sunset light sheen along the axis */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-[2px] w-[38%] -translate-x-1/2 rounded-full blur-[0.5px]"
            style={{
              left: `${focusPct}%`,
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,154,90,0.85) 35%, #E34D32 50%, rgba(200,55,91,0.85) 65%, transparent 100%)',
              transition: cursorPct !== null ? 'left 80ms linear' : 'none',
            }}
          />

          {/* Warm vertical needle tracking cursor/breath */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 bottom-0 w-px -translate-x-1/2"
            style={{
              left: `${focusPct}%`,
              background:
                'linear-gradient(180deg, rgba(227,77,50,0) 0%, rgba(227,77,50,0.9) 55%, rgba(227,77,50,0) 100%)',
              transition: cursorPct !== null ? 'left 80ms linear' : 'none',
            }}
          />

          {/* Precision calibration ticks reacting to light proximity */}
          <div className="relative z-10 w-full flex items-center justify-between">
            {Array.from({ length: TICK_COUNT }, (_, i) => {
              const pct = (i / (TICK_COUNT - 1)) * 100;
              const isMajor = i % 10 === 0;
              const isMid = i % 5 === 0 && !isMajor;
              const dist = Math.abs(focusPct - pct);
              const prox = Math.max(0, 1 - dist / 18); // smooth wave ripple!
              const baseH = isMajor ? 14 : isMid ? 9 : 5;
              const height = baseH + prox * 12;

              return (
                <span
                  key={i}
                  className={`w-px rounded-full ${
                    prox > 0.25
                      ? ''
                      : isMajor
                      ? 'bg-ink/25 dark:bg-white/30'
                      : 'bg-ink/12 dark:bg-white/14'
                  }`}
                  style={{
                    height: `${height}px`,
                    backgroundColor:
                      prox > 0.25 ? `rgba(227, 77, 50, ${0.35 + prox * 0.65})` : undefined,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Quiet bottom scroll cue aligned right */}
        <div className="mt-3 flex items-center justify-between text-[11px] font-body text-on-surface-variant/75">
          <span className="tracking-[0.04em]">
            {HERO_METRICS[activeIdx ?? 1].title}
          </span>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2.5 hover:text-on-surface transition-colors"
          >
            <span>Scroll to discover</span>
            <span className="w-8 h-px bg-ink/30 dark:bg-white/30" />
          </a>
        </div>
      </div>
    </div>
  );
};

export const LandingPage: React.FC = () => {
  const [activeExerciseId, setActiveExerciseId] = useState(EXERCISES[0].id);
  const activeExercise = EXERCISES.find((e) => e.id === activeExerciseId) ?? EXERCISES[0];

  return (
    <div className="min-h-screen relative">
      <FluidBackdrop variant="light" />
      <ScrollProgressBar />

      {/* Signature Animated Floating Glass Navbar */}
      <Navbar />

      <main>
        {/* Editorial Hero Section — Borderless Sculpture Floating Over Animated Fluted Glass */}
        <section className="relative overflow-hidden">
          <div className="max-w-[1220px] mx-auto px-gutter-md md:px-gutter-xl pt-8 md:pt-12 pb-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center min-h-[520px] md:min-h-[580px]">
              {/* Left Editorial Typography */}
              <div className="lg:col-span-6 relative z-10 flex flex-col items-start gap-6">
                <h1 className="text-[64px] sm:text-[82px] md:text-[96px] leading-[0.94] tracking-[-0.02em] text-on-surface flex flex-col gap-0">
                  <span className="block font-serif italic font-normal">Move,</span>
                  <span className="flex flex-wrap items-baseline gap-x-2 sm:gap-x-2.5 font-serif italic font-normal -mt-1 sm:-mt-1.5">
                    <span>made</span>
                    <span className="font-script not-italic font-normal text-[78px] sm:text-[98px] md:text-[116px] leading-[0.88] bg-gradient-to-r from-[#FF7B39] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent inline-block pr-2">
                      effortless.
                    </span>
                  </span>
                </h1>

                <p className="font-body text-[15px] md:text-[16px] leading-[1.7] text-on-surface-variant max-w-[440px]">
                  Kaivalya reads your posture live in your browser — guiding every squat, stretch,
                  and recovery rep so mindful movement becomes the most natural part of your day.
                </p>
              </div>

              {/* Right Slender Arched Posture Visual with Minimal Animated Pose Overlay */}
              <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end pt-2 lg:pt-0">
                <HeroPostureVisual />
              </div>
            </div>

            {/* Bottom Editorial Metrics Strip — Zero Stars, Pure Typography & Motion */}
            <HeroMetricsStrip />
          </div>

          {/* Smooth Seamless Editorial Marquee Ticker with Soft Edge Fades */}
          <div className="border-y border-ink/10 bg-white/32 backdrop-blur-md py-4 overflow-hidden">
            <div
              className="overflow-hidden"
              style={{
                WebkitMaskImage:
                  'linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%)',
                maskImage:
                  'linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%)',
              }}
            >
              <div className="animate-marquee items-center gap-10">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
                  (word, idx) => (
                    <React.Fragment key={`${word}-${idx}`}>
                      <span className="font-serif italic text-[26px] md:text-[30px] leading-none text-on-surface/85 whitespace-nowrap">
                        {word}
                      </span>
                      <span className="text-coral text-[13px] select-none">✦</span>
                    </React.Fragment>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        {/* How It Works — Editorial Alternating Showcase (No Boxed Grid) */}
        <section
          id="how-it-works"
          className="max-w-[1220px] mx-auto px-gutter-md md:px-gutter-xl py-20 md:py-28"
        >
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-20">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.24em] text-coral mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                The Process
              </span>
              <h2 className="font-serif italic text-[46px] sm:text-[58px] md:text-[68px] leading-[0.98] text-on-surface text-balance">
                Three quiet steps
                <span className="block">
                  to better{' '}
                  <span className="font-script not-italic text-[58px] sm:text-[74px] md:text-[86px] leading-[0.82] bg-gradient-to-r from-[#FF7B39] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent pr-2">
                    form.
                  </span>
                </span>
              </h2>
            </div>
            <p className="font-body text-[14px] md:text-[15px] leading-[1.7] text-on-surface-variant max-w-[320px]">
              No wearables, no accounts, no downloads. Open your browser and start moving in seconds.
            </p>
          </Reveal>

          {/* Scroll-Choreographed Atelier Arch Showcase */}
          <ProcessShowcase />
        </section>

        {/* Capabilities — Open Editorial Typographic Ledger (No Box Grid) */}
        <section className="max-w-[1220px] mx-auto px-gutter-md md:px-gutter-xl py-20 md:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <Reveal className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.24em] text-coral mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                Precision
              </span>
              <h2 className="font-serif italic text-[44px] sm:text-[54px] md:text-[62px] leading-[1.0] text-on-surface text-balance">
                Feedback that moves at the speed of your body.
              </h2>
              <p className="font-body text-[15px] leading-[1.7] text-on-surface-variant mt-5 max-w-[380px]">
                Designed to feel calm and intuitive — real biomechanical intelligence running quietly underneath an uncluttered interface.
              </p>
            </Reveal>

            <div className="lg:col-span-7 flex flex-col">
              {[
                {
                  metric: '< 16 ms',
                  title: 'Live posture cues',
                  desc: '“Keep knees aligned.” Gentle, encouraging prompts help you refine your depth and balance right inside the set.',
                },
                {
                  metric: '33 joints',
                  title: 'True repetition counting',
                  desc: 'Calculated directly from real hip and knee angle thresholds so only complete, controlled reps ever count.',
                },
                {
                  metric: 'Local only',
                  title: 'Progress you can feel',
                  desc: 'Track consistency, depth trends, and daily streaks smoothly right inside your browser with zero cloud lock-in.',
                },
              ].map((item, idx) => (
                <Reveal
                  key={item.title}
                  delayMs={idx * 90}
                  className="group border-t border-ink/12 last:border-b py-8 md:py-10 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 hover:bg-white/25 transition-colors duration-300 px-3 -mx-3 rounded-2xl"
                >
                  <div className="flex flex-col gap-2 max-w-[440px]">
                    <h3 className="font-serif italic text-[30px] md:text-[36px] leading-[1.08] text-on-surface group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="font-body text-[14.5px] leading-[1.68] text-on-surface-variant">
                      {item.desc}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] font-semibold text-coral tracking-[0.06em] shrink-0">
                    {item.metric}
                  </span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Supported Exercises — Asymmetric Magazine Feature + Interactive List */}
        <section
          id="exercises"
          className="max-w-[1220px] mx-auto px-gutter-md md:px-gutter-xl py-20 md:py-28"
        >
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.24em] text-coral mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                Library
              </span>
              <h2 className="font-serif italic text-[46px] sm:text-[56px] md:text-[64px] leading-[0.98] text-on-surface">
                Choose how you move.
              </h2>
            </div>
            <Link
              to="/exercises"
              className="editorial-link text-on-surface hover:text-coral self-start sm:self-auto"
            >
              <span className="font-label text-[13.5px] font-medium">View all exercises</span>
              <MaterialIcon name="arrow_forward" className="text-[15px] text-coral" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Interactive Live Cross-Fade Featured Movement */}
            <Reveal direction="left" className="lg:col-span-7 flex">
              <Link
                to={`/exercises/${activeExercise.id}`}
                className="w-full group relative rounded-3xl overflow-hidden min-h-[380px] md:min-h-[460px] flex flex-col justify-end border border-white/75 shadow-[0_26px_60px_-22px_rgba(227,77,50,0.3)]"
              >
                {EXERCISES.map((ex) => {
                  const isActive = ex.id === activeExercise.id;
                  return (
                    <img
                      key={ex.id}
                      src={ex.imageUrl}
                      alt={ex.name}
                      className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out ${
                        isActive
                          ? 'opacity-100 scale-100 group-hover:scale-[1.04]'
                          : 'opacity-0 scale-[1.03]'
                      }`}
                    />
                  );
                })}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/78 via-ink/20 to-transparent"
                />
                <div className="relative z-10 p-6 md:p-8 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/82 backdrop-blur-xl text-on-surface font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          activeExercise.trackingSupported ? 'bg-coral' : 'bg-ink/45'
                        }`}
                      />
                      {activeExercise.trackingSupported ? 'Live AI Tracking' : 'Coming soon'}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white font-body text-[12px]">
                      {activeExercise.durationMinutes} min
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-serif italic text-[40px] md:text-[52px] leading-[0.98] text-white transition-all duration-300">
                        {activeExercise.name}
                      </h3>
                      <span className="font-body text-[13px] text-white/80">
                        {activeExercise.targetArea} · {activeExercise.defaultReps} reps
                      </span>
                    </div>
                    <span className="w-11 h-11 rounded-full bg-white/85 backdrop-blur-md text-on-surface flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-0.5">
                      <MaterialIcon name="arrow_forward" className="text-[19px]" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>

            {/* Interactive Glass Exercise Selector List */}
            <Reveal
              delayMs={120}
              direction="right"
              className="lg:col-span-5 rounded-3xl bg-white/42 backdrop-blur-2xl border border-white/75 p-5 sm:p-6 flex flex-col justify-between shadow-[0_18px_48px_-22px_rgba(20,20,20,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]"
            >
              <div className="flex flex-col divide-y divide-ink/10">
                {EXERCISES.map((ex) => {
                  const isActive = ex.id === activeExercise.id;
                  return (
                    <Link
                      key={ex.id}
                      to={`/exercises/${ex.id}`}
                      onMouseEnter={() => setActiveExerciseId(ex.id)}
                      onFocus={() => setActiveExerciseId(ex.id)}
                      className={`group py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 transition-all duration-300 rounded-xl px-2.5 -mx-2.5 ${
                        isActive ? 'bg-white/55' : 'hover:bg-white/35'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-1 h-7 rounded-full transition-all duration-300 shrink-0 ${
                            isActive
                              ? 'bg-gradient-to-b from-[#FF8E52] to-[#C8375B] opacity-100'
                              : 'bg-ink/15 opacity-0'
                          }`}
                        />
                        <div className="flex flex-col min-w-0">
                          <span
                            className={`font-serif italic text-[22px] leading-tight transition-colors truncate ${
                              isActive ? 'text-on-surface' : 'text-on-surface/70 group-hover:text-on-surface'
                            }`}
                          >
                            {ex.shortName}
                          </span>
                          <span className="font-body text-[11.5px] text-on-surface-variant">
                            {ex.targetArea} · {ex.durationMinutes} min
                          </span>
                        </div>
                      </div>
                      <MaterialIcon
                        name="arrow_forward"
                        className={`text-[15px] shrink-0 transition-all duration-300 ${
                          isActive
                            ? 'text-coral translate-x-0.5 opacity-100'
                            : 'text-on-surface-variant/60 opacity-60 group-hover:opacity-100'
                        }`}
                      />
                    </Link>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Privacy Sanctuary — Floating Frosted Glass Panel */}
        <section
          id="privacy"
          className="max-w-[1220px] mx-auto px-gutter-md md:px-gutter-xl pb-20 md:pb-28"
        >
          <Reveal className="relative rounded-[32px] overflow-hidden">
            {/* Soft warm orange-rose glow behind the glass sanctuary */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 bg-gradient-to-tr from-[#FF9A5A]/28 via-[#E34D32]/18 to-[#D94F70]/24 blur-2xl"
            />
            <div className="relative rounded-[32px] bg-white/55 backdrop-blur-2xl border border-white/85 ring-1 ring-inset ring-white/75 p-8 sm:p-12 md:p-16 shadow-[0_24px_60px_-22px_rgba(227,77,50,0.22),inset_0_1.5px_0_rgba(255,255,255,0.92)] flex flex-col lg:flex-row lg:items-end justify-between gap-10">
              <div className="max-w-[580px] flex flex-col gap-5">
                <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-white/65 border border-white/85 font-mono text-[11px] uppercase tracking-[0.18em] text-on-surface-variant">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                  Privacy by design
                </span>
                <h2 className="font-serif italic text-[46px] sm:text-[58px] md:text-[66px] leading-[0.98] text-on-surface text-balance">
                  Your movement stays completely{' '}
                  <span className="font-script not-italic text-[58px] sm:text-[72px] md:text-[82px] leading-[0.82] bg-gradient-to-r from-[#FF7B39] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent pr-2">
                    yours.
                  </span>
                </h2>
                <p className="font-body text-[15px] leading-[1.72] text-on-surface-variant max-w-[500px]">
                  Every frame is processed locally inside your browser with MediaPipe Pose. Raw video
                  is never recorded, stored, or sent anywhere.
                </p>

                <div className="flex flex-wrap items-center gap-7 pt-3">
                  <Link
                    to="/exercises/squat"
                    className="editorial-link text-on-surface hover:text-coral"
                  >
                    <span className="font-serif italic text-[22px] leading-none">Try Squat tracker</span>
                    <MaterialIcon name="arrow_forward" className="text-[18px] text-coral" />
                  </Link>
                  <Link
                    to="/settings"
                    className="editorial-link text-on-surface-variant hover:text-on-surface font-label text-[13.5px] font-medium"
                  >
                    <span>Privacy settings</span>
                  </Link>
                </div>
              </div>

              {/* Minimal inline trust metrics */}
              <div className="flex flex-col divide-y divide-ink/10 lg:w-[270px] shrink-0">
                {[
                  { label: 'Inference', value: 'In-browser' },
                  { label: 'Raw video saved', value: 'Never' },
                  { label: 'Session storage', value: 'localStorage' },
                ].map((row) => (
                  <div key={row.label} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <span className="font-body text-[13px] text-on-surface-variant">{row.label}</span>
                    <span className="font-mono text-[13px] font-semibold text-on-surface">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Monumental Editorial Footer */}
      <EditorialFooter />
    </div>
  );
};
