import React from 'react';
import { Link } from 'react-router-dom';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { Navbar } from '../components/layout/Navbar';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { Reveal, ScrollProgressBar } from '../components/ui/Reveal';
import { EXERCISES } from '../data/exercises';
import heroSculpture from '../assets/hero-sculpture.jpg';
import step1Img from '../assets/step-1.jpg';
import step2Img from '../assets/step-2.jpg';
import step3Img from '../assets/step-3.jpg';

const MARQUEE_ITEMS = [
  'Posture',
  'Mobility',
  'Strength',
  'Balance',
  'Recovery',
  'Alignment',
];

export const LandingPage: React.FC = () => {
  const featured = EXERCISES.slice(0, 4);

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
                <span className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/50 backdrop-blur-md border border-white/75 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                  <span className="font-body text-[12px] font-medium tracking-[0.02em] text-on-surface-variant">
                    In-browser AI physiotherapy &amp; movement studio
                  </span>
                </span>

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

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full liquid-glass-primary"
                  >
                    <span className="font-label text-[14px] font-semibold">Start moving</span>
                    <MaterialIcon name="arrow_forward" className="text-[18px]" />
                  </Link>
                  <a
                    href="#exercises"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full liquid-glass-secondary text-on-surface"
                  >
                    <span className="font-label text-[14px] font-semibold">Explore exercises</span>
                    <MaterialIcon name="arrow_forward" className="text-[16px] text-coral" />
                  </a>
                </div>
              </div>

              {/* Right Borderless Floating Sculpture */}
              <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end">
                {/* Soft warm coral glow aura behind the sculpture (no box/edges) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] md:w-[480px] md:h-[480px] rounded-full bg-gradient-to-tr from-[#FF9C5C]/25 via-[#E34D32]/15 to-[#E08AA4]/20 blur-3xl"
                />

                <div className="relative w-full max-w-[560px] flex items-center justify-center">
                  <img
                    src={heroSculpture}
                    alt="Sculptural iridescent frosted glass kinetic Möbius ribbon refracting warm coral, peach, and rose light"
                    className="w-full h-auto max-h-[520px] object-contain mix-blend-multiply contrast-[1.08] brightness-[1.06] select-none pointer-events-none"
                    style={{
                      WebkitMaskImage:
                        'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 97%)',
                      maskImage:
                        'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 97%)',
                    }}
                  />

                  {/* Subtle Floating Annotation Callout 1 (Upper Right) */}
                  <div className="hidden sm:flex items-center gap-2.5 absolute top-[20%] right-0 px-3.5 py-2 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/85 ring-1 ring-inset ring-white/50 shadow-[0_10px_28px_-10px_rgba(227,77,50,0.22)]">
                    <span className="text-coral text-[12px] leading-none shrink-0">✦</span>
                    <div className="flex flex-col leading-tight">
                      <span className="font-label text-[12px] font-semibold text-on-surface">
                        Spine alignment
                      </span>
                      <span className="font-body text-[11px] text-on-surface-variant">
                        33 tracked landmarks
                      </span>
                    </div>
                  </div>

                  {/* Subtle Floating Annotation Callout 2 (Lower Left) */}
                  <div className="hidden sm:flex items-center gap-2.5 absolute bottom-[14%] left-2 md:left-0 px-3.5 py-2 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/85 ring-1 ring-inset ring-white/50 shadow-[0_10px_28px_-10px_rgba(227,77,50,0.22)]">
                    <span className="text-coral text-[12px] leading-none shrink-0">✦</span>
                    <div className="flex flex-col leading-tight">
                      <span className="font-label text-[12px] font-semibold text-on-surface">
                        On-device AI
                      </span>
                      <span className="font-body text-[11px] text-on-surface-variant">
                        Zero video uploaded
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Editorial Stats Row */}
            <div className="mt-8 pt-6 border-t border-ink/10 flex flex-wrap items-end justify-between gap-8">
              <div className="flex flex-wrap items-center gap-10 md:gap-14">
                <div className="flex flex-col">
                  <span className="font-serif italic text-[32px] md:text-[36px] leading-none text-on-surface">
                    100%
                  </span>
                  <span className="font-body text-[12px] text-on-surface-variant mt-1">
                    Private in browser
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif italic text-[32px] md:text-[36px] leading-none text-on-surface">
                    33 pts
                  </span>
                  <span className="font-body text-[12px] text-on-surface-variant mt-1">
                    Live joint tracking
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif italic text-[32px] md:text-[36px] leading-none text-on-surface inline-flex items-center gap-1">
                    96% <span className="text-coral text-[22px] not-italic">✦</span>
                  </span>
                  <span className="font-body text-[12px] text-on-surface-variant mt-1">
                    Pose confidence
                  </span>
                </div>
              </div>

              <a
                href="#how-it-works"
                className="hidden sm:inline-flex items-center gap-3 font-body text-[12px] text-on-surface-variant hover:text-on-surface transition-colors"
              >
                <span>Scroll to discover</span>
                <span className="w-10 h-px bg-ink/30" />
              </a>
            </div>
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

          <div className="flex flex-col">
            {[
              {
                num: '01',
                tag: 'Select',
                title: 'Pick your movement',
                desc: 'Choose Bodyweight Squat for full real-time MediaPipe tracking and set a comfortable rep goal for today.',
                img: step1Img,
                alt: 'Minimalist wellness space with a rolled terracotta yoga mat on light oak floor',
                caption: 'Bodyweight Squat • Live AI',
                reverse: false,
              },
              {
                num: '02',
                tag: 'Frame',
                title: 'Prop up any camera',
                desc: 'Rest your phone or laptop nearby. Kaivalya automatically verifies framing, lighting, and pose clarity.',
                img: step2Img,
                alt: 'Minimalist smartphone on a matte stone stand beside a cream yoga mat',
                caption: 'Auto-framing check',
                reverse: true,
              },
              {
                num: '03',
                tag: 'Flow',
                title: 'Move with live cues',
                desc: 'Follow whisper-quiet skeleton alignment overlays and watch every controlled repetition count automatically.',
                img: step3Img,
                alt: 'Sleek laptop on a travertine bench facing a sunlit yoga mat',
                caption: 'Real-time angle tracking',
                reverse: false,
              },
            ].map((step) => (
              <div
                key={step.num}
                className="group border-t border-ink/10 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                <Reveal
                  direction={step.reverse ? 'right' : 'left'}
                  className={`lg:col-span-5 flex flex-col gap-4 ${
                    step.reverse ? 'lg:order-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="font-serif italic text-[52px] md:text-[64px] leading-none bg-gradient-to-br from-[#FF8A47] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent">
                      {step.num}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/55 backdrop-blur-md border border-white/75 font-mono text-[11px] uppercase tracking-[0.18em] text-on-surface-variant">
                      {step.tag}
                    </span>
                  </div>
                  <h3 className="font-serif italic text-[32px] md:text-[40px] leading-[1.08] text-on-surface">
                    {step.title}
                  </h3>
                  <p className="font-body text-[15px] leading-[1.7] text-on-surface-variant max-w-[400px]">
                    {step.desc}
                  </p>
                </Reveal>

                <Reveal
                  delayMs={120}
                  direction={step.reverse ? 'left' : 'right'}
                  className={`lg:col-span-7 ${
                    step.reverse ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="relative rounded-3xl overflow-hidden shadow-[0_24px_56px_-22px_rgba(227,77,50,0.28)] border border-white/70 bg-white/30">
                    <img
                      src={step.img}
                      alt={step.alt}
                      className="w-full h-[240px] sm:h-[300px] md:h-[330px] object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 backdrop-blur-xl border border-white/85 font-label text-[12px] font-medium text-on-surface shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                      {step.caption}
                    </span>
                  </div>
                </Reveal>
              </div>
            ))}
          </div>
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
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full liquid-glass-secondary text-on-surface self-start sm:self-auto"
            >
              <span className="font-label text-[13px] font-semibold">All exercises</span>
              <MaterialIcon
                name="arrow_forward"
                className="text-[15px] text-coral transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Hero Featured Movement */}
            <Reveal direction="left" className="lg:col-span-7 flex">
              <Link
                to={`/exercises/${featured[0].id}`}
                className="w-full group relative rounded-3xl overflow-hidden min-h-[380px] md:min-h-[460px] flex flex-col justify-end border border-white/75 shadow-[0_26px_60px_-22px_rgba(227,77,50,0.3)]"
              >
                <img
                  src={featured[0].imageUrl}
                  alt={featured[0].name}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/20 to-transparent"
                />
                <div className="relative z-10 p-6 md:p-8 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 backdrop-blur-xl text-on-surface font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
                      <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                      Live AI Tracking
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white font-body text-[12px]">
                      {featured[0].durationMinutes} min
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <h3 className="font-serif italic text-[40px] md:text-[52px] leading-[0.98] text-white">
                      {featured[0].name}
                    </h3>
                    <span className="w-12 h-12 rounded-full liquid-glass-primary flex items-center justify-center shrink-0">
                      <MaterialIcon
                        name="arrow_forward"
                        className="text-[20px] transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>

            {/* Sleek Glass List for Remaining Exercises */}
            <Reveal
              delayMs={120}
              direction="right"
              className="lg:col-span-5 rounded-3xl bg-white/42 backdrop-blur-2xl border border-white/75 p-5 sm:p-6 flex flex-col justify-between shadow-[0_18px_48px_-22px_rgba(20,20,20,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]"
            >
              <div className="flex flex-col divide-y divide-ink/10">
                {EXERCISES.slice(1).map((ex) => (
                  <Link
                    key={ex.id}
                    to={`/exercises/${ex.id}`}
                    className="group py-4 first:pt-1 last:pb-1 flex items-center justify-between gap-4 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={ex.imageUrl}
                        alt={ex.name}
                        className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-white/80 shadow-sm transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-serif italic text-[24px] leading-tight text-on-surface group-hover:text-primary transition-colors truncate">
                          {ex.shortName}
                        </span>
                        <span className="font-body text-[12px] text-on-surface-variant">
                          {ex.targetArea} · {ex.durationMinutes} min
                        </span>
                      </div>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white/60 border border-white/80 flex items-center justify-center shrink-0 text-on-surface-variant group-hover:text-coral group-hover:border-coral/40 transition-colors">
                      <MaterialIcon
                        name="arrow_forward"
                        className="text-[15px] transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </span>
                  </Link>
                ))}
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

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    to="/exercises/squat"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full liquid-glass-primary"
                  >
                    <span className="font-label text-[14px] font-semibold">Try Squat tracker</span>
                    <MaterialIcon name="arrow_forward" className="text-[16px]" />
                  </Link>
                  <Link
                    to="/settings"
                    className="inline-flex items-center justify-center px-6 py-3.5 rounded-full liquid-glass-secondary text-on-surface font-label text-[14px] font-semibold"
                  >
                    Privacy settings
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

      {/* Calm Editorial Footer */}
      <footer className="border-t border-ink/10 bg-white/32 backdrop-blur-xl">
        <div className="max-w-[1220px] mx-auto px-gutter-md md:px-gutter-xl py-12 md:py-16 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex flex-col gap-2">
              <span className="font-serif italic text-[46px] sm:text-[58px] leading-none text-on-surface/90">
                Kaivalya
              </span>
              <span className="font-body text-[13px] text-on-surface-variant">
                Mindful, private AI movement guidance.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6 sm:gap-8">
              <a href="#how-it-works" className="font-label text-[13px] text-on-surface-variant hover:text-on-surface transition-colors">
                How it works
              </a>
              <Link to="/exercises" className="font-label text-[13px] text-on-surface-variant hover:text-on-surface transition-colors">
                Exercises
              </Link>
              <Link to="/progress" className="font-label text-[13px] text-on-surface-variant hover:text-on-surface transition-colors">
                Progress
              </Link>
              <Link to="/settings" className="font-label text-[13px] text-on-surface-variant hover:text-on-surface transition-colors">
                Privacy
              </Link>
            </div>
          </div>

          <div className="pt-6 border-t border-ink/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="font-body text-[12px] text-on-surface-variant">
              General movement feedback only. Not medical advice.
            </p>
            <p className="font-body text-[12px] text-on-surface-variant">
              © 2026 Kaivalya Movement Technologies.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
