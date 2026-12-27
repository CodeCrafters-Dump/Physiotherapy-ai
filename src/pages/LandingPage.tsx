import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { EditorialFooter } from '../components/layout/EditorialFooter';
import { Navbar } from '../components/layout/Navbar';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { HeroPostureVisual } from '../components/ui/HeroPostureVisual';
import { IntentionDrawing, type IntentionId } from '../components/ui/IntentionDrawings';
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

const HERO_INTENTIONS: Array<{
  id: IntentionId;
  label: string;
  line: string;
}> = [
  {
    id: 'posture',
    label: 'Posture',
    line: 'Realign shoulders and hips naturally in minutes a day, right in your browser.',
  },
  {
    id: 'knees',
    label: 'Knees',
    line: 'Build steady, resilient joints through controlled depth and gentle guidance.',
  },
  {
    id: 'spine',
    label: 'Spine',
    line: 'Release daily tension with unhurried movement and quiet alignment cues.',
  },
  {
    id: 'balance',
    label: 'Balance',
    line: 'Restore symmetry and ease — zero equipment, zero video ever recorded.',
  },
  {
    id: 'recovery',
    label: 'Recovery',
    line: 'Ease back into mindful strength at your own calm, sustainable pace.',
  },
];

const HeroIntentionStrip: React.FC = () => {
  const [selectedId, setSelectedId] = useState<IntentionId>('posture');
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const active =
    HERO_INTENTIONS.find((item) => item.id === selectedId) ?? HERO_INTENTIONS[0];

  return (
    <div
      ref={sectionRef}
      className="mt-12 md:mt-16 pt-6 border-t border-ink/10 dark:border-white/10"
    >
      {/* Top Row: Intention Words + Quiet Scroll Cue */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-wrap items-baseline gap-x-7 sm:gap-x-9 gap-y-2.5">
          {HERO_INTENTIONS.map((item) => {
            const isActive = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setSelectedId(item.id)}
                onFocus={() => setSelectedId(item.id)}
                onClick={() => setSelectedId(item.id)}
                className="group relative bg-transparent border-0 p-0 pb-1.5 cursor-pointer focus-visible:outline-none text-left"
              >
                <span
                  className={`font-serif italic text-[22px] sm:text-[26px] leading-none transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#FF8C42] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent'
                      : 'text-on-surface/40 hover:text-on-surface/80 dark:text-white/35 dark:hover:text-white/75'
                  }`}
                >
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#FF9A5A] via-[#E34D32] to-[#C8375B] origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <a
          href="#how-it-works"
          className="hidden lg:inline-flex items-center gap-3 font-body text-[12px] tracking-[0.04em] text-on-surface-variant hover:text-on-surface transition-colors shrink-0"
        >
          <span>Scroll to discover</span>
          <span className="w-9 h-px bg-ink/30 dark:bg-white/30" />
        </a>
      </div>

      {/* Whispered Response Line + Quiet Action */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-h-[28px]">
        <p
          key={active.id}
          className="font-body text-[14px] leading-[1.6] text-on-surface-variant max-w-[540px]"
          style={{ animation: 'appleReveal 0.45s cubic-bezier(0.16, 1, 0.3, 1) both' }}
        >
          {active.line}
        </p>

        <Link
          to="/exercises"
          className="editorial-link font-body text-[12px] font-medium tracking-[0.04em] text-on-surface hover:text-primary shrink-0 self-start sm:self-auto"
        >
          <span>Start moving</span>
          <MaterialIcon name="arrow_forward" className="text-[14px]" />
        </Link>
      </div>

      {/* Scroll-Triggered Self-Drawing Editorial Line-Art Gallery (Open Canvas, Zero Heavy Boxes) */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
        {HERO_INTENTIONS.map((item, idx) => {
          const isSelected = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setSelectedId(item.id)}
              onClick={() => setSelectedId(item.id)}
              className={`group flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              } ${isSelected ? 'scale-[1.03]' : 'opacity-70 hover:opacity-100'}`}
              style={{
                transitionDelay: inView ? `${idx * 90}ms` : '0ms',
              }}
            >
              <div className="w-full max-w-[168px] aspect-square transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
                <IntentionDrawing id={item.id} active={inView} />
              </div>
              <span
                className={`mt-1 font-serif italic text-[17px] leading-none transition-colors duration-300 ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#FF8C42] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent'
                    : 'text-on-surface-variant group-hover:text-on-surface'
                }`}
              >
                {item.label}
              </span>
              <span
                aria-hidden="true"
                className={`mt-1.5 h-px w-8 bg-gradient-to-r from-[#FF9A5A] to-[#C8375B] transition-all duration-500 ${
                  isSelected ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                }`}
              />
            </button>
          );
        })}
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

            {/* Bottom Editorial Intention Strip — Pure Calm Kaivalya Vibe */}
            <HeroIntentionStrip />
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
