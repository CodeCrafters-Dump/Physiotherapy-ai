import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MaterialIcon } from '../ui/MaterialIcon';

const PHRASE = 'Move with stillness.';
const SOFT_GLYPHS = 'abcdefghijklmnopqrstuvwxyz';

export const EditorialFooter: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [settled, setSettled] = useState(0);
  const [chars, setChars] = useState<string[]>(() => PHRASE.split(''));

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setSettled(PHRASE.length);
      setChars(PHRASE.split(''));
      return;
    }

    let step = 0;
    const stepsPerChar = 3;
    const total = PHRASE.length * stepsPerChar;

    const timer = window.setInterval(() => {
      step += 1;
      const locked = Math.min(PHRASE.length, Math.floor(step / stepsPerChar));
      setSettled(locked);

      setChars(
        PHRASE.split('').map((ch, idx) => {
          if (ch === ' ' || ch === '.') return ch;
          if (idx < locked) return ch;
          if (idx === locked) {
            return SOFT_GLYPHS[Math.floor(Math.random() * SOFT_GLYPHS.length)];
          }
          return '';
        }),
      );

      if (step >= total) {
        window.clearInterval(timer);
        setSettled(PHRASE.length);
        setChars(PHRASE.split(''));
      }
    }, 68);

    return () => window.clearInterval(timer);
  }, [inView]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      ref={sectionRef}
      className="relative overflow-hidden border-t border-ink/10 bg-white/36 backdrop-blur-2xl"
    >
      {/* Subtle rising warm ambient glow behind the footer wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[900px] h-[340px] rounded-full bg-gradient-to-t from-[#FF8E52]/24 via-[#E34D32]/14 to-transparent blur-3xl"
      />

      <div className="relative z-10 max-w-[1220px] mx-auto px-gutter-md md:px-gutter-xl pt-16 md:pt-24 pb-8 md:pb-10 flex flex-col">
        {/* Top Editorial Row — Slow Minimal Letter-Decode Tagline + Kinetic CTA */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-14 md:pb-16 border-b border-ink/10">
          <div className="flex flex-col gap-3 max-w-[540px]">
            <p
              className="font-serif italic text-[38px] sm:text-[50px] md:text-[58px] leading-[1.02] tracking-[-0.02em] min-h-[1.08em] flex flex-wrap items-baseline"
              aria-label={PHRASE}
            >
              {inView ? (
                chars.map((ch, idx) => {
                  if (!ch) return null;
                  const isLocked = idx < settled;
                  return (
                    <span
                      key={idx}
                      className={`inline-block transition-all duration-500 ${
                        ch === ' ' ? 'w-[0.24em]' : ''
                      } ${
                        isLocked
                          ? 'text-on-surface opacity-100 translate-y-0 blur-0'
                          : 'text-coral/85 opacity-80 -translate-y-0.5 blur-[0.4px]'
                      }`}
                    >
                      {ch}
                    </span>
                  );
                })
              ) : (
                <span className="opacity-0">{PHRASE}</span>
              )}
              <span
                aria-hidden="true"
                className={`inline-block w-[1.5px] h-[0.72em] ml-1.5 rounded-full bg-coral/70 ${
                  settled >= PHRASE.length ? 'opacity-0 transition-opacity duration-700' : 'opacity-100'
                }`}
              />
            </p>

            <p className="font-body text-[14.5px] leading-[1.7] text-on-surface-variant">
              Real-time posture guidance that runs privately in your browser — no wearables, no uploads, no noise.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-7 shrink-0">
            <Link
              to="/dashboard"
              className="editorial-link text-on-surface hover:text-coral"
            >
              <span className="font-serif italic text-[22px] leading-none">Start a session</span>
              <MaterialIcon name="arrow_forward" className="text-[18px] text-coral" />
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="editorial-link text-on-surface-variant hover:text-on-surface cursor-pointer"
              aria-label="Scroll back to top"
            >
              <span className="font-label text-[13px] font-medium">Back to top</span>
              <MaterialIcon name="arrow_upward" className="text-[15px] text-coral" />
            </button>
          </div>
        </div>

        {/* Middle Quiet Navigation Columns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 md:gap-12 py-12 md:py-14">
          <div className="flex flex-col gap-3.5">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-on-surface-variant/75">
              Studio
            </span>
            <nav className="flex flex-col gap-2.5">
              <a
                href="#how-it-works"
                className="group w-fit font-body text-[14px] text-on-surface/85 hover:text-coral transition-colors relative"
              >
                How it works
                <span className="block h-px w-0 bg-coral transition-all duration-300 group-hover:w-full" />
              </a>
              <Link
                to="/exercises"
                className="group w-fit font-body text-[14px] text-on-surface/85 hover:text-coral transition-colors"
              >
                Exercise library
                <span className="block h-px w-0 bg-coral transition-all duration-300 group-hover:w-full" />
              </Link>
              <Link
                to="/exercises/squat"
                className="group w-fit font-body text-[14px] text-on-surface/85 hover:text-coral transition-colors"
              >
                Squat tracker
                <span className="block h-px w-0 bg-coral transition-all duration-300 group-hover:w-full" />
              </Link>
            </nav>
          </div>

          <div className="flex flex-col gap-3.5">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-on-surface-variant/75">
              Account
            </span>
            <nav className="flex flex-col gap-2.5">
              <Link
                to="/dashboard"
                className="group w-fit font-body text-[14px] text-on-surface/85 hover:text-coral transition-colors"
              >
                Dashboard
                <span className="block h-px w-0 bg-coral transition-all duration-300 group-hover:w-full" />
              </Link>
              <Link
                to="/progress"
                className="group w-fit font-body text-[14px] text-on-surface/85 hover:text-coral transition-colors"
              >
                Progress
                <span className="block h-px w-0 bg-coral transition-all duration-300 group-hover:w-full" />
              </Link>
              <Link
                to="/signin"
                className="group w-fit font-body text-[14px] text-on-surface/85 hover:text-coral transition-colors"
              >
                Sign in
                <span className="block h-px w-0 bg-coral transition-all duration-300 group-hover:w-full" />
              </Link>
            </nav>
          </div>

          <div className="col-span-2 sm:col-span-1 flex flex-col gap-3.5">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-on-surface-variant/75">
              Privacy
            </span>
            <nav className="flex flex-col gap-2.5">
              <Link
                to="/settings"
                className="group w-fit font-body text-[14px] text-on-surface/85 hover:text-coral transition-colors"
              >
                Privacy settings
                <span className="block h-px w-0 bg-coral transition-all duration-300 group-hover:w-full" />
              </Link>
              <p className="font-body text-[13px] leading-[1.6] text-on-surface-variant/85 max-w-[230px]">
                Camera frames stay strictly on your device. Zero video is ever uploaded or stored.
              </p>
            </nav>
          </div>
        </div>

        {/* Monumental Bilingual Signature Wordmark with Slow Sunset-Coral Light Shimmer */}
        <div className="py-4 md:py-6 flex flex-col items-center justify-center gap-2 overflow-hidden">
          <span
            aria-hidden="true"
            className="text-[18px] sm:text-[22px] tracking-[0.22em] text-coral/80 select-none"
            style={{ fontFamily: "'Noto Serif Devanagari', serif" }}
          >
            कैवल्य
          </span>
          <span
            aria-hidden="true"
            className="footer-wordmark-shimmer text-[clamp(3.6rem,13vw,11rem)] leading-[1.02] tracking-[0.02em] select-none px-2"
            style={{ fontFamily: "'Samarkan', 'Cormorant Garamond', serif" }}
          >
            kaivalya
          </span>
        </div>

        {/* Bottom Hairline Meta Row */}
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
  );
};
