import React, { useEffect, useRef } from 'react';
import { MaterialIcon } from './MaterialIcon';

export type DominoOtpPhase = 'idle' | 'checking' | 'error' | 'success';

interface DominoOtpInputProps {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (code: string) => void;
  onVerifiedContinue?: () => void;
  phase: DominoOtpPhase;
  length?: number;
  lastErrorCode?: string | null;
  disabled?: boolean;
}

// Lightweight Web Audio API sound designer (no external MP3s needed)
let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioContextClass();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playDominoClick(ctx: AudioContext, startTime: number, pitchHz: number, gainPeak = 0.14) {
  // Crisp ceramic/wooden click body
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(pitchHz, startTime);
  osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.34, startTime + 0.055);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.075);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + 0.085);

  // Subtle short percussive transient (wood/tile tap texture)
  const bufSize = Math.floor(ctx.sampleRate * 0.018);
  const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.28));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(pitchHz * 2.1, startTime);
  filter.Q.setValueAtTime(3.2, startTime);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(gainPeak * 0.7, startTime);
  nGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.02);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(startTime);
}

function playTypeTick(digitIndex: number) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  playDominoClick(ctx, now, 620 + digitIndex * 42, 0.08);
}

function playDominoCascadeSound(length: number) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Pendulum metallic sphere strike
  playDominoClick(ctx, now + 0.16, 420, 0.13);

  // Cascading domino clacks matched to CSS animationDelay (240 + idx * 95ms)
  for (let i = 0; i < length; i++) {
    const t = now + 0.24 + i * 0.095;
    playDominoClick(ctx, t, 540 + i * 78, 0.12 + i * 0.008);
  }

  // Serene botanical completion chord as Verified pill appears
  const chordStart = now + 0.24 + length * 0.095 + 0.06;
  const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, chordStart + idx * 0.035);
    gain.gain.setValueAtTime(0.0001, chordStart + idx * 0.035);
    gain.gain.linearRampToValueAtTime(0.045, chordStart + idx * 0.035 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, chordStart + idx * 0.035 + 0.58);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(chordStart + idx * 0.035);
    osc.stop(chordStart + idx * 0.035 + 0.62);
  });
}

function playErrorSound() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [210, 175].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const t = now + i * 0.09;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.82, t + 0.11);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  });
}

export const DominoOtpInput: React.FC<DominoOtpInputProps> = ({
  value,
  onChange,
  onComplete,
  onVerifiedContinue,
  phase,
  length = 6,
  lastErrorCode,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const prevPhaseRef = useRef<DominoOtpPhase>(phase);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');
  const isSuccess = phase === 'success';
  const isError = phase === 'error';
  const isChecking = phase === 'checking';

  useEffect(() => {
    if (phase === 'idle' && !disabled) {
      inputRef.current?.focus();
    }
  }, [phase, disabled]);

  useEffect(() => {
    if (prevPhaseRef.current !== phase) {
      if (phase === 'success') {
        playDominoCascadeSound(length);
      } else if (phase === 'error') {
        playErrorSound();
      }
      prevPhaseRef.current = phase;
    }
  }, [phase, length]);

  const handleContainerClick = () => {
    if (!disabled && !isSuccess) {
      inputRef.current?.focus();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, length);
    if (cleaned.length > value.length) {
      playTypeTick(Math.max(0, cleaned.length - 1));
    }
    onChange(cleaned);
    if (cleaned.length === length && onComplete) {
      onComplete(cleaned);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    e.preventDefault();
    playTypeTick(Math.max(0, pasted.length - 1));
    onChange(pasted);
    if (pasted.length === length && onComplete) {
      onComplete(pasted);
    }
  };

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Borderless, seamlessly embedded 3D Isometric Domino Stage */}
      <div
        onClick={handleContainerClick}
        className={`relative w-full h-[168px] cursor-text select-none flex items-center justify-center overflow-visible ${
          isError ? 'domino-stage-shake' : ''
        }`}
      >
        {/* Real accessible numeric input overlaid invisibly */}
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          value={value}
          disabled={disabled || isSuccess || isChecking}
          onChange={handleInputChange}
          onPaste={handlePaste}
          aria-label="6-digit verification code"
          className="absolute inset-0 w-full h-full opacity-0 cursor-text z-30"
        />

        {/* Soft ambient floor glow directly on the studio canvas */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[82%] h-7 rounded-full blur-2xl transition-colors duration-700 ${
            isSuccess
              ? 'bg-[#1F7A4C]/32'
              : isError
                ? 'bg-[#BA1A1A]/24'
                : 'bg-[#E34D32]/12'
          }`}
        />

        {/* 3D Isometric Domino Track + Pendulum Striker */}
        <div
          className={`relative flex items-end justify-center w-full max-w-[368px] h-[126px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isSuccess ? 'domino-stage-flatten' : ''
          }`}
          style={{
            perspective: '900px',
          }}
        >
          {/* Minimal recessed hairline rail */}
          <div
            aria-hidden="true"
            className={`absolute bottom-[10px] left-[28px] right-[10px] h-[16px] rounded-full border transition-all duration-500 ${
              isSuccess
                ? 'border-[#1F7A4C]/30 bg-[#DFF2E7]/45'
                : isError
                  ? 'border-[#BA1A1A]/28 bg-[#BA1A1A]/8'
                  : 'border-ink/12 bg-white/35'
            }`}
            style={{
              transform: 'rotateX(66deg) skewX(-24deg)',
            }}
          >
            {isChecking && (
              <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-coral/70 to-transparent domino-rail-scan" />
            )}
          </div>

          {/* Minimalist Pendulum Striker Arm */}
          <div
            aria-hidden="true"
            className={`absolute left-[8px] bottom-[18px] w-[42px] h-[98px] z-20 transition-opacity duration-500 ${
              isSuccess ? 'domino-pendulum-fade' : 'opacity-100'
            }`}
          >
            <div className="absolute bottom-0 left-[6px] w-[20px] h-[7px] rounded-full bg-white/85 border border-ink/18 shadow-sm" />
            <div className="absolute bottom-[3px] left-[15px] w-[2px] h-[84px] rounded-full bg-gradient-to-b from-ink/35 to-ink/18" />
            <div className="absolute top-[11px] left-[15px] w-[26px] h-[2px] rounded-full bg-ink/30 origin-left rotate-[10deg]" />
            <div className="absolute top-[13px] left-[38px] w-[6px] h-[6px] rounded-full bg-coral shadow-[0_0_8px_rgba(227,77,50,0.65)]" />

            <div
              className={`absolute top-[16px] left-[40px] origin-top ${
                isSuccess
                  ? 'domino-pendulum-swing'
                  : isChecking
                    ? 'domino-pendulum-ready'
                    : 'rotate-[22deg]'
              }`}
              style={{
                transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <div className="w-[1.5px] h-[44px] bg-ink/30 mx-auto" />
              <div className="w-[18px] h-[18px] -ml-[8px] -mt-[2px] rounded-full bg-gradient-to-br from-[#FFFDFB] via-[#D8CFC8] to-[#8C7E75] border border-white/80 shadow-[0_6px_14px_-2px_rgba(30,22,18,0.32),inset_0_2px_4px_rgba(255,255,255,0.9)]" />
            </div>
          </div>

          {/* 6 3D Frosted Glass Domino Tiles */}
          <div className="relative flex items-end gap-[9px] sm:gap-[12px] pl-[44px] pr-[6px] pb-[18px] z-10">
            {digits.map((digit, idx) => {
              const isFilled = digit !== '';
              const isActiveSlot =
                !isSuccess &&
                !isError &&
                !isChecking &&
                (idx === value.length || (value.length === length && idx === length - 1));

              return (
                <div
                  key={idx}
                  className="relative"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: `translateY(${-idx * 4.5}px)`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-[7px] left-1/2 -translate-x-1/2 w-[30px] h-[8px] rounded-full blur-[4px] transition-all duration-300 ${
                      isSuccess
                        ? 'bg-[#1F7A4C]/50'
                        : isError
                          ? 'bg-[#BA1A1A]/45'
                          : isActiveSlot
                            ? 'bg-coral/60 scale-110'
                            : isFilled
                              ? 'bg-coral/35'
                              : 'bg-ink/10'
                    }`}
                  />

                  <div
                    className={`relative w-[36px] sm:w-[42px] h-[64px] sm:h-[70px] rounded-[11px] flex items-center justify-center origin-bottom transition-all duration-300 ${
                      isSuccess
                        ? 'domino-tile-fall bg-gradient-to-br from-[#2B9A62] via-[#1F7A4C] to-[#17613B] border border-[#6EE7A8]/55 text-white'
                        : isError
                          ? 'bg-gradient-to-br from-[#D94250] via-[#BA1A1A] to-[#8E1515] border border-[#FCA5A5]/60 text-white'
                          : isActiveSlot
                            ? 'bg-gradient-to-br from-white via-[#FFF9F5] to-[#FCECE4] border-[1.5px] border-coral/75 text-on-surface -translate-y-1'
                            : isFilled
                              ? 'bg-gradient-to-br from-white via-[#FAF6F3] to-[#EFE7E1] border border-coral/35 text-on-surface'
                              : 'bg-gradient-to-br from-white/85 via-[#FAF6F3]/80 to-[#EBE4DE]/75 border border-ink/14 text-on-surface-variant/40'
                    }`}
                    style={{
                      transform: isSuccess
                        ? undefined
                        : `perspective(600px) rotateY(-18deg) ${isActiveSlot ? 'translateY(-3px)' : ''}`,
                      animationDelay: isSuccess ? `${240 + idx * 95}ms` : undefined,
                      boxShadow: isSuccess
                        ? '3px 2px 0 #145332, 6px 8px 16px -6px rgba(31,122,76,0.42)'
                        : isError
                          ? '3px 2px 0 #7A1111, 6px 8px 16px -6px rgba(186,26,26,0.38)'
                          : isActiveSlot
                            ? '3px 2px 0 rgba(227,77,50,0.28), 6px 10px 18px -8px rgba(227,77,50,0.36)'
                            : '3px 2px 0 rgba(30,22,18,0.09), 5px 8px 14px -8px rgba(30,22,18,0.18)',
                    }}
                  >
                    <span
                      className={`font-mono text-[22px] sm:text-[24px] font-bold leading-none transition-all duration-200 ${
                        isFilled ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                      }`}
                    >
                      {digit}
                    </span>

                    {isActiveSlot && !isFilled && (
                      <span
                        aria-hidden="true"
                        className="absolute w-[14px] h-[2px] bottom-[18px] rounded-full bg-coral animate-pulse"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Success Morph Overlay: Glowing Verified Pill floating directly on canvas */}
        {isSuccess && (
          <div className="absolute inset-0 z-40 flex items-center justify-center domino-verified-reveal">
            <button
              type="button"
              onClick={onVerifiedContinue}
              className="group w-full max-w-[290px] h-[54px] rounded-full bg-gradient-to-r from-[#24945D] via-[#1F7A4C] to-[#1A6B42] text-white border border-[#86EFAC]/55 shadow-[0_16px_38px_-10px_rgba(31,122,76,0.52),inset_0_1px_0_rgba(255,255,255,0.38)] flex items-center justify-between px-5 cursor-pointer transition-transform duration-300 hover:scale-[1.02]"
            >
              <span className="w-6" />
              <span className="inline-flex items-center gap-2 font-label text-[15px] font-semibold tracking-[0.01em]">
                <MaterialIcon name="check" className="text-[19px] font-bold" />
                <span>Verified</span>
              </span>
              <span className="w-8 h-8 rounded-full bg-white/18 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
                <MaterialIcon name="arrow_forward" className="text-[16px]" />
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Subtle caption line directly beneath */}
      <div className="min-h-[20px] flex items-center justify-center text-center">
        {isChecking && (
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-coral animate-pulse">
            Checking the code…
          </span>
        )}
        {isError && lastErrorCode && (
          <span className="font-body text-[12.5px] text-error">
            <span className="line-through font-mono font-semibold mr-1.5 opacity-85">
              {lastErrorCode.slice(0, 3)} {lastErrorCode.slice(3)}
            </span>
            didn’t match · try again
          </span>
        )}
        {isSuccess && (
          <span className="font-body text-[12.5px] text-success font-medium">
            You’re in · opening your dashboard…
          </span>
        )}
        {phase === 'idle' && (
          <span className="font-body text-[12px] text-on-surface-variant/75">
            Tap the tiles and type or paste your 6-digit code
          </span>
        )}
      </div>
    </div>
  );
};
