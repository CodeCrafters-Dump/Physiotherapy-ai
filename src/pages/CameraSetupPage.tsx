import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { PoseCanvasOverlay } from '../components/pose/PoseCanvasOverlay';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { getExerciseById } from '../data/exercises';
import {
  evaluateSetupChecks,
  sampleVideoBrightness,
} from '../services/pose/geometry';
import { getPoseLandmarker } from '../services/pose/poseEngine';
import type { PoseLandmarkPoint, SetupChecks } from '../types/pose';

const INITIAL_CHECKS: SetupChecks = {
  cameraReady: false,
  bodyVisible: false,
  lightingOk: false,
  confidenceOk: false,
  distanceOk: false,
  brightnessScore: 0,
  poseConfidence: 0,
};

export const CameraSetupPage: React.FC = () => {
  const { exerciseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { settings } = useApp();
  const { isDark } = useTheme();
  const exercise = getExerciseById(exerciseId);
  const routeState = (location.state ?? {}) as {
    targetReps?: number;
    restSeconds?: number;
    feedbackLevel?: 'Gentle' | 'Standard' | 'Detailed';
  };

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const lastBrightnessSampleRef = useRef<number>(0);

  const [status, setStatus] = useState<'initializing' | 'ready' | 'error'>('initializing');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [checks, setChecks] = useState<SetupChecks>(INITIAL_CHECKS);
  const [landmarks, setLandmarks] = useState<PoseLandmarkPoint[] | null>(null);
  const [videoDims, setVideoDims] = useState<{ w: number; h: number }>({ w: 640, h: 480 });

  useEffect(() => {
    let cancelled = false;
    scratchCanvasRef.current = document.createElement('canvas');

    async function setup() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Webcam access is not supported in this browser.');
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
          setVideoDims({
            w: video.videoWidth || 640,
            h: video.videoHeight || 480,
          });
        }

        const landmarker = await getPoseLandmarker();
        if (cancelled) return;
        setStatus('ready');

        const tick = () => {
          if (cancelled) return;
          const vid = videoRef.current;
          if (vid && vid.readyState >= 2) {
            const now = performance.now();
            if (vid.currentTime !== lastVideoTimeRef.current) {
              lastVideoTimeRef.current = vid.currentTime;
              const result = landmarker.detectForVideo(vid, now);
              const firstPose = (result.landmarks?.[0] ?? null) as PoseLandmarkPoint[] | null;
              setLandmarks(firstPose);

              // Sample lighting brightness ~2x per second
              let brightness = checks.brightnessScore || 128;
              if (
                scratchCanvasRef.current &&
                now - lastBrightnessSampleRef.current > 450
              ) {
                lastBrightnessSampleRef.current = now;
                brightness = sampleVideoBrightness(vid, scratchCanvasRef.current);
              }

              setChecks(evaluateSetupChecks(true, brightness, firstPose));
              if (vid.videoWidth && vid.videoHeight) {
                setVideoDims((prev) =>
                  prev.w === vid.videoWidth && prev.h === vid.videoHeight
                    ? prev
                    : { w: vid.videoWidth, h: vid.videoHeight }
                );
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        if (cancelled) return;
        setStatus('error');
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Could not access your camera. Please allow camera permission or use Demo mode.'
        );
      }
    }

    setup();

    return () => {
      cancelled = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const allCoreReady =
    checks.cameraReady && checks.lightingOk && checks.bodyVisible && checks.confidenceOk;

  const launchTracking = (mode: 'camera' | 'demo') => {
    navigate(`/exercises/${exercise.id}/track`, {
      state: {
        mode,
        targetReps: routeState.targetReps ?? settings.defaultTargetReps,
        restSeconds: routeState.restSeconds ?? 45,
        feedbackLevel: routeState.feedbackLevel ?? settings.feedbackLevel,
      },
    });
  };

  const rows = [
    {
      label: 'Optical feed',
      ok: checks.cameraReady,
      value: checks.cameraReady
        ? 'ACTIVE'
        : status === 'error'
          ? 'BLOCKED'
          : 'LINKING',
    },
    {
      label: 'Ambient light',
      ok: checks.lightingOk,
      value: checks.lightingOk
        ? 'BALANCED'
        : checks.brightnessScore < 45
          ? 'TOO DIM'
          : 'READING',
    },
    {
      label: 'Full frame',
      ok: checks.bodyVisible,
      value: checks.bodyVisible ? 'LOCKED' : 'STEP BACK',
    },
  ];

  const confidencePct = Math.max(0, Math.min(100, checks.poseConfidence));

  return (
    <div className="min-h-screen relative flex flex-col">
      <FluidBackdrop />

      {/* Floating Minimal Header — lets the fluted sunset backdrop breathe edge-to-edge */}
      <header className="relative z-30 pt-4 sm:pt-6 px-4 sm:px-8">
        <div className="max-w-[1220px] mx-auto flex items-center justify-between gap-4">
          <Link
            to={`/exercises/${exercise.id}`}
            className={`group inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-xl border transition-all duration-300 ${
              isDark
                ? 'bg-white/[0.06] border-white/[0.12] text-white/80 hover:text-white hover:bg-white/[0.12]'
                : 'bg-white/55 border-white/80 text-[#3A2B26] hover:bg-white/85 shadow-[0_6px_20px_-10px_rgba(20,16,14,0.14)]'
            }`}
          >
            <MaterialIcon
              name="arrow_back"
              className="text-[16px] transition-transform duration-300 group-hover:-translate-x-0.5"
            />
            <span className="font-label text-[12.5px] font-medium">Back</span>
          </Link>

          {/* Signature Bilingual Brand Accent + Exercise Label */}
          <div className="flex items-center gap-2.5">
            <span
              className="hidden sm:inline text-[20px] leading-none tracking-[0.02em] bg-gradient-to-r from-[#2D211D] via-[#E34D32] to-[#C8375B] dark:from-[#FFF5EE] dark:via-[#FF8E52] dark:to-[#E35D82] bg-clip-text text-transparent pb-[1px]"
              style={{ fontFamily: "'Samarkan', 'Cormorant Garamond', serif" }}
            >
              kaivalya
            </span>
            <span
              aria-hidden="true"
              className={`hidden sm:inline w-1 h-1 rounded-full ${
                isDark ? 'bg-white/30' : 'bg-[#2D211D]/25'
              }`}
            />
            <span
              className={`font-mono text-[11px] uppercase tracking-[0.18em] ${
                isDark ? 'text-white/70' : 'text-[#4A3832]/85'
              }`}
            >
              {exercise.name}
            </span>
          </div>

          {/* Quiet Local-Only Status Tag */}
          <span
            className={`hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full backdrop-blur-xl border font-mono text-[10.5px] uppercase tracking-[0.14em] ${
              isDark
                ? 'bg-white/[0.05] border-white/[0.1] text-white/60'
                : 'bg-white/45 border-white/75 text-[#5E4A42]'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            On-device
          </span>
          <span className="sm:hidden w-12" />
        </div>
      </header>

      {/* Main Optical Studio Canvas */}
      <main className="relative z-10 flex-1 max-w-[1220px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* Left: Sculptural Optical Viewfinder */}
          <section
            className={`lg:col-span-8 relative min-h-[380px] sm:min-h-[500px] lg:min-h-[560px] rounded-[28px] overflow-hidden flex items-center justify-center apple-enter ${
              isDark
                ? 'bg-[#121114]/95 border border-white/[0.14] shadow-[0_32px_70px_-24px_rgba(0,0,0,0.8)]'
                : 'bg-[#1A1615]/95 border border-white/75 shadow-[0_32px_68px_-26px_rgba(140,48,32,0.34)]'
            }`}
          >
            <video
              ref={videoRef}
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover ${
                settings.mirrorCamera ? '-scale-x-100' : ''
              } ${status === 'error' ? 'opacity-0' : 'opacity-100'}`}
            />

            {/* Soft edge vignette for cinema/atelier depth */}
            {status !== 'error' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 78% 72% at 50% 50%, transparent 45%, rgba(12,10,12,0.42) 100%)',
                }}
              />
            )}

            {settings.showSkeletonOverlay && status === 'ready' && (
              <PoseCanvasOverlay
                landmarks={landmarks}
                width={videoDims.w}
                height={videoDims.h}
                mirrored={settings.mirrorCamera}
              />
            )}

            {/* Leica-style Optical Corner Calibration Brackets (replaces clunky dashed box) */}
            {status !== 'error' && (
              <div className="pointer-events-none relative w-[62%] max-w-[300px] aspect-[3/4]">
                {/* Subtle sweeping horizontal scan filament while acquiring full body */}
                {status === 'ready' && !checks.bodyVisible && (
                  <div
                    aria-hidden="true"
                    className="hero-scan-line absolute left-2 right-2 h-px bg-gradient-to-r from-transparent via-[#FF8E52]/90 to-transparent shadow-[0_0_14px_rgba(255,142,82,0.8)]"
                  />
                )}

                {/* Top-left bracket */}
                <span
                  className={`absolute top-0 left-0 w-7 h-7 border-t-[1.75px] border-l-[1.75px] rounded-tl-[10px] transition-colors duration-500 ${
                    checks.bodyVisible ? 'border-[#54D38A]' : 'border-white/80'
                  }`}
                />
                {/* Top-right bracket */}
                <span
                  className={`absolute top-0 right-0 w-7 h-7 border-t-[1.75px] border-r-[1.75px] rounded-tr-[10px] transition-colors duration-500 ${
                    checks.bodyVisible ? 'border-[#54D38A]' : 'border-white/80'
                  }`}
                />
                {/* Bottom-left bracket */}
                <span
                  className={`absolute bottom-0 left-0 w-7 h-7 border-b-[1.75px] border-l-[1.75px] rounded-bl-[10px] transition-colors duration-500 ${
                    checks.bodyVisible ? 'border-[#54D38A]' : 'border-white/80'
                  }`}
                />
                {/* Bottom-right bracket */}
                <span
                  className={`absolute bottom-0 right-0 w-7 h-7 border-b-[1.75px] border-r-[1.75px] rounded-br-[10px] transition-colors duration-500 ${
                    checks.bodyVisible ? 'border-[#54D38A]' : 'border-white/80'
                  }`}
                />

                {/* Quiet center reticle dot */}
                <span
                  className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                    checks.bodyVisible
                      ? 'bg-[#54D38A] scale-125 shadow-[0_0_12px_rgba(84,211,138,0.9)]'
                      : 'bg-white/40'
                  }`}
                />
              </div>
            )}

            {/* Top-left minimal live indicator */}
            <div className="absolute top-4 left-4 sm:top-5 sm:left-5 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  status === 'ready'
                    ? allCoreReady
                      ? 'bg-[#54D38A] shadow-[0_0_8px_#54D38A]'
                      : 'bg-coral shadow-[0_0_8px_#E34D32] animate-pulse'
                    : status === 'error'
                      ? 'bg-error'
                      : 'bg-[#FFAA5B] animate-pulse'
                }`}
              />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/90">
                {status === 'ready'
                  ? allCoreReady
                    ? 'Frame locked'
                    : 'Live preview'
                  : status === 'error'
                    ? 'No camera'
                    : 'Calibrating'}
              </span>
            </div>

            {/* Bottom floating optical HUD strip */}
            {status === 'ready' && (
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 px-4 py-3 rounded-[16px] bg-black/45 backdrop-blur-md border border-white/15 flex items-center gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/65 shrink-0">
                  Pose lock
                </span>
                <div className="flex-1 h-[2px] rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300 ease-out"
                    style={{
                      width: `${confidencePct}%`,
                      background: checks.confidenceOk
                        ? 'linear-gradient(90deg, #54D38A 0%, #31B26D 100%)'
                        : 'linear-gradient(90deg, #FF9A5A 0%, #E34D32 65%, #C8375B 100%)',
                    }}
                  />
                </div>
                <span className="font-mono text-[12px] font-semibold tabular-nums text-white shrink-0 w-9 text-right">
                  {confidencePct}%
                </span>
              </div>
            )}

            {status === 'error' && (
              <div className="relative z-10 max-w-sm mx-auto p-8 text-center flex flex-col items-center gap-4">
                <span className="w-12 h-12 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#FF9E7A]">
                  <MaterialIcon name="videocam_off" className="text-[22px]" />
                </span>
                <h2 className="font-serif italic text-[30px] leading-tight text-white">
                  Camera unavailable
                </h2>
                <p className="font-body text-[13.5px] leading-relaxed text-white/65">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => launchTracking('demo')}
                  className="mt-2 px-6 py-3 rounded-full bg-white text-[#141414] font-label text-[13px] font-semibold hover:bg-[#FFF0E8] transition-colors cursor-pointer"
                >
                  Continue in Demo mode
                </button>
              </div>
            )}
          </section>

          {/* Right: Ultra-Minimalist Editorial Glass Calibration Sheet */}
          <aside
            className={`lg:col-span-4 rounded-[28px] backdrop-blur-2xl border p-7 sm:p-8 flex flex-col justify-between gap-8 apple-enter apple-delay-1 ${
              isDark
                ? 'bg-[#19161A]/70 border-white/[0.12] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'bg-white/60 border-white/85 shadow-[0_28px_60px_-24px_rgba(176,66,52,0.22),inset_0_1px_0_rgba(255,255,255,0.92)]'
            }`}
          >
            <div className="flex flex-col gap-7">
              {/* Editorial Signature Title Block */}
              <div className="flex flex-col gap-2.5">
                <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-coral">
                  <span className="w-4 h-px bg-coral/70" />
                  Studio Calibration
                </span>

                <h1 className="font-serif italic font-medium text-[42px] sm:text-[46px] leading-[1.02] tracking-[-0.02em] text-on-surface">
                  Align your
                  <br />
                  silhouette.
                </h1>

                <p className="font-body text-[13.5px] leading-relaxed text-on-surface-variant max-w-[28ch] pt-1">
                  Step back until shoulders, hips, knees, and ankles rest cleanly inside the frame.
                </p>
              </div>

              {/* Hairline Calibration Ledger — zero chunky SaaS pastel pills */}
              <div
                className={`divide-y border-y ${
                  isDark
                    ? 'divide-white/[0.09] border-white/[0.09]'
                    : 'divide-[#2D211D]/10 border-[#2D211D]/10'
                }`}
              >
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                          row.ok
                            ? 'bg-success shadow-[0_0_8px_rgba(31,122,76,0.55)]'
                            : 'bg-coral/80 animate-pulse'
                        }`}
                      />
                      <span className="font-body text-[13.5px] text-on-surface/85">
                        {row.label}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[11px] uppercase tracking-[0.12em] font-medium ${
                        row.ok ? 'text-success' : 'text-on-surface-variant'
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}

                {/* Confidence row with live hairline sunset meter */}
                <div className="py-3.5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                          checks.confidenceOk
                            ? 'bg-success shadow-[0_0_8px_rgba(31,122,76,0.55)]'
                            : 'bg-coral/80'
                        }`}
                      />
                      <span className="font-body text-[13.5px] text-on-surface/85">
                        Pose confidence
                      </span>
                    </div>
                    <span className="font-mono text-[12px] font-semibold tabular-nums text-on-surface">
                      {confidencePct}%
                    </span>
                  </div>
                  <div
                    className={`h-[2px] w-full rounded-full overflow-hidden ${
                      isDark ? 'bg-white/10' : 'bg-[#2D211D]/10'
                    }`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300 ease-out"
                      style={{
                        width: `${confidencePct}%`,
                        background: checks.confidenceOk
                          ? 'linear-gradient(90deg, #1F7A4C 0%, #3FBF7A 100%)'
                          : 'linear-gradient(90deg, #FF9A5A 0%, #E34D32 60%, #C8375B 100%)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {!checks.distanceOk && checks.bodyVisible && (
                <p className="font-serif italic text-[15px] text-coral/90 leading-snug">
                  Ease slightly back to center your full stance.
                </p>
              )}
            </div>

            {/* Quiet Luxury Actions */}
            <div className="flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={() => launchTracking('camera')}
                disabled={status !== 'ready'}
                className={`group w-full py-3.5 px-6 rounded-full liquid-glass-primary inline-flex items-center justify-center gap-2 font-label text-[13.5px] font-semibold cursor-pointer ${
                  status !== 'ready' ? 'opacity-40 pointer-events-none' : ''
                }`}
              >
                <span>{allCoreReady ? 'Begin session' : 'Begin with camera'}</span>
                <MaterialIcon name="arrow_forward" className="text-[16px]" />
              </button>

              <button
                type="button"
                onClick={() => launchTracking('demo')}
                className="editorial-link font-label text-[12.5px] font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span>Use demo mode instead</span>
                <MaterialIcon name="arrow_forward" className="text-[14px]" />
              </button>

              <p
                className={`pt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-center ${
                  isDark ? 'text-white/40' : 'text-[#5E4A42]/65'
                }`}
              >
                Processed live · Never recorded
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
