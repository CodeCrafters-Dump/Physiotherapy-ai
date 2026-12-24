import React, { useEffect, useState } from 'react';

const TARGET = 'Coming soon';
const SCRAMBLE_CHARS = 'abcdefghijklmnopqrstuvwxyz·';

export const HeroPostureVisual: React.FC = () => {
  const [settledCount, setSettledCount] = useState(0);
  const [displayChars, setDisplayChars] = useState<string[]>(() => TARGET.split(''));
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setSettledCount(TARGET.length);
      setDisplayChars(TARGET.split(''));
      return;
    }

    let step = 0;
    const totalSteps = TARGET.length * 4;
    let holdTimer: number | undefined;

    const interval = window.setInterval(() => {
      step += 1;
      const locked = Math.min(TARGET.length, Math.floor(step / 4));
      setSettledCount(locked);

      const next = TARGET.split('').map((ch, idx) => {
        if (ch === ' ') return ' ';
        if (idx < locked) return ch;
        if (idx <= locked + 1) {
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
        return '';
      });

      setDisplayChars(next);

      if (step >= totalSteps) {
        window.clearInterval(interval);
        setDisplayChars(TARGET.split(''));
        setSettledCount(TARGET.length);
        holdTimer = window.setTimeout(() => {
          setCycle((c) => c + 1);
        }, 3200);
      }
    }, 52);

    return () => {
      window.clearInterval(interval);
      if (holdTimer) window.clearTimeout(holdTimer);
    };
  }, [cycle]);

  const progressPct = (settledCount / TARGET.length) * 100;

  return (
    <div className="hidden lg:flex w-full min-h-[260px] items-center justify-center">
      <div className="flex flex-col items-start gap-3 select-none">
        <div
          className="font-serif italic text-[54px] xl:text-[64px] leading-[1.05] tracking-[-0.02em] min-h-[1.1em] flex items-baseline"
          aria-label="Coming soon"
        >
          {displayChars.map((ch, idx) => {
            if (!ch) return null;
            const isLocked = idx < settledCount;
            const isLeading = idx === settledCount && ch !== ' ';

            return (
              <span
                key={`${cycle}-${idx}`}
                className={`inline-block transition-all duration-300 ${
                  ch === ' ' ? 'w-[0.26em]' : ''
                } ${
                  isLocked
                    ? 'coming-soon-text opacity-100 translate-y-0 blur-0'
                    : isLeading
                      ? 'text-coral opacity-90 -translate-y-1'
                      : 'text-on-surface/35 opacity-60 blur-[0.8px]'
                }`}
              >
                {ch}
              </span>
            );
          })}

          {/* Sleek slender vertical coral caret */}
          <span
            aria-hidden="true"
            className={`inline-block w-[2px] h-[0.78em] ml-1.5 rounded-full bg-gradient-to-b from-[#FF8E52] to-[#C8375B] transition-opacity duration-300 ${
              settledCount === TARGET.length ? 'animate-pulse opacity-80' : 'opacity-100'
            }`}
          />
        </div>

        {/* Hairline sunset-coral progress line synced to the letter decode */}
        <div className="w-full h-px bg-ink/12 overflow-hidden relative">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#FF8E52] via-[#E34D32] to-[#C8375B] transition-all duration-200 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
