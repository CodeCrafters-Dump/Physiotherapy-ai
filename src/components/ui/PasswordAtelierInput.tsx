import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MaterialIcon } from './MaterialIcon';

export type PasswordInputPhase = 'idle' | 'checking' | 'error' | 'success';

interface PasswordAtelierInputProps {
  value: string;
  onChange: (next: string) => void;
  phase: PasswordInputPhase;
  isSignUp?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

// Crisp machined hardware sound engine (Web Audio API)
let sharedPwCtx: AudioContext | null = null;

function getPwCtx(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedPwCtx) sharedPwCtx = new Ctx();
    if (sharedPwCtx.state === 'suspended') void sharedPwCtx.resume();
    return sharedPwCtx;
  } catch {
    return null;
  }
}

function playMechanicalTick(ctx: AudioContext, startTime: number, freq: number, vol = 0.06) {
  // Short metallic impulse
  const bufSize = Math.floor(ctx.sampleRate * 0.014);
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(freq, startTime);
  bp.Q.setValueAtTime(5.5, startTime);

  const g = ctx.createGain();
  g.gain.setValueAtTime(vol * 1.4, startTime);
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.016);
  src.connect(bp);
  bp.connect(g);
  g.connect(ctx.destination);
  src.start(startTime);

  // Subtle brass housing body click
  const osc = ctx.createOscillator();
  const og = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 0.28, startTime);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.11, startTime + 0.03);
  og.gain.setValueAtTime(0.0001, startTime);
  og.gain.linearRampToValueAtTime(vol * 0.65, startTime + 0.002);
  og.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.036);
  osc.connect(og);
  og.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + 0.042);
}

function playDrumRoll(drumIndex: number, reverse = false) {
  const ctx = getPwCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const base = reverse ? 1350 : 1700;
  playMechanicalTick(ctx, now, base + drumIndex * 240, 0.065);
}

function playVaultError() {
  const ctx = getPwCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [210, 160].forEach((freq, i) => {
    const t = now + i * 0.095;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.12);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.17);
  });
}

function playVaultUnlock() {
  const ctx = getPwCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Crisp triple tumbler bolt latch: clack-clack-CLACK
  playMechanicalTick(ctx, now + 0.02, 1600, 0.08);
  playMechanicalTick(ctx, now + 0.11, 1950, 0.085);
  playMechanicalTick(ctx, now + 0.21, 2400, 0.1);

  // Subtle serene completion chord
  [523.25, 659.25, 783.99].forEach((freq, idx) => {
    const t = now + 0.28 + idx * 0.04;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.042, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.6);
  });
}

function computeStrength(pw: string): number {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 6) score += 0.34;
  if (pw.length >= 10) score += 0.22;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 0.16;
  if (/\d/.test(pw)) score += 0.14;
  if (/[^A-Za-z0-9]/.test(pw)) score += 0.14;
  return Math.min(1, score);
}

// Physical cylindrical drum characters (each drum shows real rolling numerals/marks)
const DRUM_ITEMS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const CELL_H = 38;

interface TumblerDrumProps {
  position: number;
  isChecking: boolean;
  isError: boolean;
  isSuccess: boolean;
  drumIndex: number;
  revealed: boolean;
  charHint: string;
}

const TumblerDrum: React.FC<TumblerDrumProps> = ({
  position,
  isChecking,
  isError,
  isSuccess,
  drumIndex,
  revealed,
  charHint,
}) => {
  // Wrap seamlessly across 0..9
  const normalized = ((position % 10) + 10) % 10;
  const extended = useMemo(() => [...DRUM_ITEMS, ...DRUM_ITEMS, ...DRUM_ITEMS], []);
  const translateY = -(normalized + 10) * CELL_H + CELL_H; // centers selected digit in 3-row aperture

  return (
    <div
      className="relative w-[56px] sm:w-[64px] h-[114px] overflow-hidden rounded-[9px]"
      style={{
        background: isSuccess
          ? 'linear-gradient(180deg, #17613B 0%, #1F7A4C 32%, #2B9A62 50%, #1F7A4C 68%, #145332 100%)'
          : isError
            ? 'linear-gradient(180deg, #7A1111 0%, #BA1A1A 32%, #D94250 50%, #BA1A1A 68%, #7A1111 100%)'
            : 'linear-gradient(180deg, rgba(235,227,220,0.86) 0%, rgba(248,243,239,0.92) 24%, rgba(255,255,255,0.98) 50%, rgba(248,243,239,0.92) 76%, rgba(230,220,212,0.88) 100%)',
        boxShadow: isSuccess
          ? 'inset 0 10px 16px -8px rgba(10,40,22,0.34), inset 0 -10px 16px -8px rgba(10,40,22,0.34)'
          : isError
            ? 'inset 0 10px 16px -8px rgba(60,10,10,0.34), inset 0 -10px 16px -8px rgba(60,10,10,0.34)'
            : 'inset 0 10px 14px -8px rgba(30,22,18,0.16), inset 0 -10px 14px -8px rgba(30,22,18,0.18), inset 1px 0 0 rgba(255,255,255,0.85), inset -1px 0 0 rgba(30,22,18,0.06)',
        transition: 'background 420ms ease',
      }}
    >
      {/* Subtle knurled vertical grip lines on drum shoulders */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[6px] opacity-30"
        style={{
          background:
            'repeating-linear-gradient(180deg, rgba(20,16,12,0.5) 0px, rgba(20,16,12,0.5) 1px, transparent 1px, transparent 4px)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[6px] opacity-30"
        style={{
          background:
            'repeating-linear-gradient(180deg, rgba(20,16,12,0.5) 0px, rgba(20,16,12,0.5) 1px, transparent 1px, transparent 4px)',
        }}
      />

      {/* Rolling physical digit column */}
      <div
        className={`flex flex-col items-center ${isChecking ? 'pw-drum-spin' : ''}`}
        style={{
          transform: isChecking ? undefined : `translate3d(0, ${translateY}px, 0)`,
          transition: isSuccess
            ? `transform ${420 + drumIndex * 110}ms cubic-bezier(0.22, 1.28, 0.36, 1)`
            : 'transform 340ms cubic-bezier(0.22, 1.32, 0.36, 1)',
          animationDelay: isChecking ? `${drumIndex * 90}ms` : undefined,
        }}
      >
        {extended.map((num, i) => (
          <div
            key={i}
            style={{ height: `${CELL_H}px` }}
            className={`w-full flex items-center justify-center font-mono text-[19px] sm:text-[21px] font-bold select-none transition-colors duration-300 ${
              isSuccess || isError ? 'text-white' : 'text-[#1E1916]'
            }`}
          >
            {isSuccess
              ? '•'
              : revealed && charHint && i === normalized + 10
                ? charHint
                : num}
          </div>
        ))}
      </div>

      {/* Cylindrical shadow curvature veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(20,16,12,0.34) 0%, rgba(20,16,12,0.06) 26%, rgba(255,255,255,0.16) 46%, rgba(255,255,255,0.0) 54%, rgba(20,16,12,0.08) 74%, rgba(20,16,12,0.38) 100%)',
        }}
      />
    </div>
  );
};

export const PasswordAtelierInput: React.FC<PasswordAtelierInputProps> = ({
  value,
  onChange,
  phase,
  isSignUp = false,
  disabled = false,
  placeholder = '••••••••',
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);
  const [drums, setDrums] = useState<[number, number, number]>([0, 0, 0]);
  const prevPhaseRef = useRef<PasswordInputPhase>(phase);

  const isError = phase === 'error';
  const isChecking = phase === 'checking';
  const isSuccess = phase === 'success';
  const strength = computeStrength(value);

  useEffect(() => {
    if (prevPhaseRef.current !== phase) {
      if (phase === 'error') {
        playVaultError();
        // Scramble drums on wrong password
        setDrums(([a, b, c]) => [a + 5, b + 3, c + 7]);
      } else if (phase === 'success') {
        playVaultUnlock();
        // Snap all 3 drums cleanly into exact zero alignment
        setDrums([0, 0, 0]);
      }
      prevPhaseRef.current = phase;
    }
  }, [phase]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (next.length > value.length) {
      const targetDrum = (next.length - 1) % 3;
      const charCode = next.charCodeAt(next.length - 1);
      const step = (charCode % 4) + 1;
      setDrums((prev) => {
        const copy: [number, number, number] = [...prev];
        copy[targetDrum] = prev[targetDrum] + step;
        return copy;
      });
      playDrumRoll(targetDrum, false);
    } else if (next.length < value.length) {
      const targetDrum = Math.max(0, next.length) % 3;
      setDrums((prev) => {
        const copy: [number, number, number] = [...prev];
        copy[targetDrum] = prev[targetDrum] - 1;
        return copy;
      });
      playDrumRoll(targetDrum, true);
    }
    onChange(next);
  };

  const drumHints = [
    value[value.length - 3] ?? '',
    value[value.length - 2] ?? '',
    value[value.length - 1] ?? '',
  ];

  const railColor = isSuccess
    ? 'bg-gradient-to-r from-[#1F7A4C] via-[#2B9A62] to-[#1F7A4C]'
    : isError
      ? 'bg-gradient-to-r from-[#BA1A1A] to-[#D94250]'
      : isSignUp && value.length > 0
        ? strength >= 0.8
          ? 'bg-gradient-to-r from-[#24945D] to-[#1F7A4C]'
          : strength >= 0.5
            ? 'bg-gradient-to-r from-[#FF8A47] to-[#E34D32]'
            : 'bg-gradient-to-r from-ink/40 to-coral/75'
        : 'bg-gradient-to-r from-[#FF8A47] via-[#E34D32] to-[#C8375B]';

  const railWidthPct =
    isSuccess || isError || isChecking
      ? 100
      : isSignUp && value.length > 0
        ? Math.max(12, Math.round(strength * 100))
        : focused || value.length > 0
          ? 100
          : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Real Physical 3-Drum Machined Combination Cylinder (no outer box wrapper!) */}
      <div
        aria-hidden="true"
        className={`relative w-full py-2 flex items-center justify-center select-none pointer-events-none ${
          isError ? 'pw-micro-shake' : ''
        }`}
      >
        {/* Subtle studio floor shadow beneath cylinder */}
        <div
          className={`absolute bottom-0 w-[230px] h-5 rounded-full blur-xl transition-colors duration-500 ${
            isSuccess
              ? 'bg-[#1F7A4C]/30'
              : isError
                ? 'bg-[#BA1A1A]/26'
                : 'bg-[#1E1612]/16'
          }`}
        />

        {/* Machined Horizontal Axle & Housing Assembly */}
        <div className="relative flex items-center justify-center gap-0">
          {/* Left warm frosted-ivory axle cap */}
          <div
            className="w-[10px] h-[48px] rounded-l-[5px] border-y border-l border-white/85"
            style={{
              background:
                'linear-gradient(180deg, rgba(224,215,207,0.72) 0%, rgba(255,255,255,0.92) 50%, rgba(218,208,200,0.72) 100%)',
              boxShadow: '-2px 4px 10px -5px rgba(30,22,18,0.18)',
            }}
          />

          {/* Warm Frosted Glass Recessed Tumbler Chassis */}
          <div
            className="relative flex items-center gap-[6px] px-[7px] py-[6px] rounded-[13px] border border-white/85 backdrop-blur-xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.52) 0%, rgba(244,238,233,0.44) 50%, rgba(235,227,220,0.52) 100%)',
              boxShadow:
                '0 14px 30px -16px rgba(30,22,18,0.22), 0 4px 12px -6px rgba(227,77,50,0.12), inset 0 1px 0 rgba(255,255,255,0.92), inset 0 -1px 2px rgba(30,22,18,0.06)',
            }}
          >
            {/* Precision horizontal alignment needle across center of all 3 drums */}
            <div
              className={`pointer-events-none absolute -inset-x-[5px] top-1/2 -translate-y-1/2 h-[38px] rounded-[7px] border-y transition-all duration-500 z-20 ${
                isSuccess
                  ? 'border-[#2B9A62]/75 shadow-[0_0_16px_rgba(31,122,76,0.28)]'
                  : isError
                    ? 'border-[#BA1A1A]/70 shadow-[0_0_14px_rgba(186,26,26,0.24)]'
                    : focused || value.length > 0
                      ? 'border-coral/55'
                      : 'border-ink/12'
              }`}
            />

            {/* Tiny machined coral/emerald alignment notch on left & right */}
            <span
              className={`pointer-events-none absolute -left-[2.5px] top-1/2 -translate-y-1/2 w-[3px] h-[14px] rounded-full z-30 transition-colors duration-400 ${
                isSuccess
                  ? 'bg-[#2B9A62]'
                  : isError
                    ? 'bg-[#BA1A1A]'
                    : 'bg-coral'
              }`}
            />
            <span
              className={`pointer-events-none absolute -right-[2.5px] top-1/2 -translate-y-1/2 w-[3px] h-[14px] rounded-full z-30 transition-colors duration-400 ${
                isSuccess
                  ? 'bg-[#2B9A62]'
                  : isError
                    ? 'bg-[#BA1A1A]'
                    : 'bg-coral'
              }`}
            />

            {/* Three Real Rotating Tumbler Drums */}
            {drums.map((pos, idx) => (
              <TumblerDrum
                key={idx}
                position={pos}
                isChecking={isChecking}
                isError={isError}
                isSuccess={isSuccess}
                drumIndex={idx}
                revealed={showPassword}
                charHint={drumHints[idx]}
              />
            ))}
          </div>

          {/* Right warm frosted-ivory axle cap */}
          <div
            className="w-[10px] h-[48px] rounded-r-[5px] border-y border-r border-white/85"
            style={{
              background:
                'linear-gradient(180deg, rgba(224,215,207,0.72) 0%, rgba(255,255,255,0.92) 50%, rgba(218,208,200,0.72) 100%)',
              boxShadow: '2px 4px 10px -5px rgba(30,22,18,0.18)',
            }}
          />
        </div>
      </div>

      {/* Borderless Architectural Input Underneath */}
      <div className={`flex flex-col gap-1 ${isError ? 'pw-micro-shake' : ''}`}>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`font-mono text-[10.5px] uppercase tracking-[0.2em] transition-colors duration-300 ${
              isSuccess
                ? 'text-success'
                : isError
                  ? 'text-error'
                  : focused
                    ? 'text-coral'
                    : 'text-on-surface-variant'
            }`}
          >
            Password
          </span>

          <span
            className={`font-mono text-[10px] uppercase tracking-[0.14em] transition-all duration-300 ${
              isSuccess
                ? 'text-success opacity-100'
                : isChecking
                  ? 'text-coral opacity-100 animate-pulse'
                  : isError
                    ? 'text-error opacity-100'
                    : isSignUp && value.length > 0
                      ? strength >= 0.8
                        ? 'text-success/85 opacity-100'
                        : strength >= 0.5
                          ? 'text-coral/85 opacity-100'
                          : 'text-on-surface-variant/70 opacity-100'
                      : 'opacity-0'
            }`}
          >
            {isSuccess
              ? isSignUp
                ? 'Aligned'
                : 'Unlocked'
              : isChecking
                ? 'Aligning'
                : isError
                  ? 'Mismatch'
                  : isSignUp && value.length > 0
                    ? strength >= 0.8
                      ? 'Strong'
                      : strength >= 0.5
                        ? 'Good'
                        : value.length < 6
                          ? 'Min 6 chars'
                          : 'Fair'
                    : ''}
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type={showPassword ? 'text' : 'password'}
            value={value}
            disabled={disabled || isChecking || isSuccess}
            onChange={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            className={`w-full py-2.5 pr-10 bg-transparent border-0 text-[15.5px] font-body text-on-surface placeholder:text-on-surface-variant/45 focus:outline-none transition-all duration-500 ${
              showPassword ? 'tracking-[0.01em]' : 'tracking-[0.18em]'
            } ${isSuccess ? 'opacity-0 -translate-y-1 pointer-events-none' : 'opacity-100 translate-y-0'}`}
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isSuccess || isChecking}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className={`absolute right-0 p-1.5 text-on-surface-variant/65 hover:text-coral transition-all duration-300 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
              isSuccess ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100'
            }`}
          >
            <MaterialIcon
              name={showPassword ? 'visibility_off' : 'visibility'}
              className="text-[19px]"
            />
          </button>

          {isSuccess && (
            <div className="absolute inset-0 flex items-center gap-2 text-success pw-success-enter pointer-events-none">
              <span className="font-serif italic text-[20px] leading-none">
                {isSignUp ? 'Account ready.' : 'You’re in.'}
              </span>
            </div>
          )}
        </div>

        {/* Razor-thin Animated Hairline Rail */}
        <div className="relative w-full h-[1.5px] bg-ink/15 overflow-hidden rounded-full">
          {isChecking ? (
            <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-coral to-transparent domino-rail-scan" />
          ) : (
            <div
              className={`h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${railColor}`}
              style={{ width: `${railWidthPct}%` }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
