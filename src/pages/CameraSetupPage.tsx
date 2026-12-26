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
  isPlausibleHumanBody,
  sampleVideoBrightness,
  smoothLandmarks,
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
  const brightnessRef = useRef<number>(128);
  const smoothedLandmarksRef = useRef<PoseLandmarkPoint[] | null>(null);
  const lastUiCommitRef = useRef<number>(0);

  const [status, setStatus] = useState<'initializing' | 'ready' | 'error'>('initializing');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [checks, setChecks] = useState<SetupChecks>(INITIAL_CHECKS);
  const [landmarks, setLandmarks] = useState<PoseLandmarkPoint[] | null>(null);
  const [videoDims, setVideoDims] = useState<{ w: number; h: number }>({ w: 640, h: 480 });
  const [showStanceDemo, setShowStanceDemo] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const demoTimerRef = useRef<number | null>(null);

  const triggerStanceDemo = () => {
    if (demoTimerRef.current) window.clearTimeout(demoTimerRef.current);
    setDemoRunKey((k) => k + 1);
    setShowStanceDemo(true);
    demoTimerRef.current = window.setTimeout(() => {
      setShowStanceDemo(false);
      demoTimerRef.current = null;
    }, 2150);
  };

  useEffect(() => {
    return () => {
      if (demoTimerRef.current) window.clearTimeout(demoTimerRef.current);
    };
  }, []);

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
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 30, max: 30 },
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
        triggerStanceDemo();

        const tick = () => {
          if (cancelled) return;
          const vid = videoRef.current;
          if (vid && vid.readyState >= 2) {
            const now = performance.now();
            if (vid.currentTime !== lastVideoTimeRef.current) {
              lastVideoTimeRef.current = vid.currentTime;

              // Throttle React + pose inference slightly (~15–18 Hz max) to eliminate lag & CPU spikes
              if (now - lastUiCommitRef.current >= 55) {
                lastUiCommitRef.current = now;
                const result = landmarker.detectForVideo(vid, now);
                const rawPose = (result.landmarks?.[0] ?? null) as PoseLandmarkPoint[] | null;

                // Filter out non-body / furniture hallucinations strictly
                const validPose = isPlausibleHumanBody(rawPose) ? rawPose : null;
                if (validPose) {
                  smoothedLandmarksRef.current = smoothLandmarks(
                    smoothedLandmarksRef.current,
                    validPose,
                    0.48
                  );
                } else {
                  smoothedLandmarksRef.current = null;
                }

                // Sample lighting brightness ~2x per second using fresh ref (fixes stale closure!)
                if (
                  scratchCanvasRef.current &&
                  now - lastBrightnessSampleRef.current > 500
                ) {
                  lastBrightnessSampleRef.current = now;
                  brightnessRef.current = sampleVideoBrightness(vid, scratchCanvasRef.current);
                }

                setLandmarks(smoothedLandmarksRef.current);
                setChecks(
                  evaluateSetupChecks(true, brightnessRef.current, smoothedLandmarksRef.current)
                );

                if (vid.videoWidth && vid.videoHeight) {
                  setVideoDims((prev) =>
                    prev.w === vid.videoWidth && prev.h === vid.videoHeight
                      ? prev
                      : { w: vid.videoWidth, h: vid.videoHeight }
                  );
                }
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
  const confidencePct = Math.max(0, Math.min(100, checks.poseConfidence));
  const canStart = status === 'ready' && confidencePct > 90;

  const launchTracking = (mode: 'camera' | 'demo') => {
    if (mode === 'camera') {
      try {
        sessionStorage.setItem('kaivalya_camera_calibrated', 'true');
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
    }
    navigate(`/exercises/${exercise.id}/track`, {
      state: {
        mode,
        targetReps: routeState.targetReps ?? settings.defaultTargetReps,
        restSeconds: routeState.restSeconds ?? 45,
        feedbackLevel: routeState.feedbackLevel ?? settings.feedbackLevel,
      },
    });
  };

  const statusAspects = [
    {
      id: 'feed',
      icon: 'videocam',
      label: 'Camera',
      ok: checks.cameraReady,
      value: checks.cameraReady
        ? 'Ready'
        : status === 'error'
          ? 'Blocked'
          : 'Starting',
    },
    {
      id: 'light',
      icon: 'wb_sunny',
      label: 'Light',
      ok: checks.lightingOk,
      value: checks.lightingOk
        ? 'Balanced'
        : checks.brightnessScore < 45
          ? 'Too dim'
          : 'Checking',
    },
    {
      id: 'body',
      icon: 'accessibility_new',
      label: 'Body',
      ok: checks.bodyVisible,
      value: checks.bodyVisible ? 'Locked' : 'Step back',
    },
  ];

  return (
    <div className="min-h-screen relative flex flex-col overflow-x-hidden">
      <FluidBackdrop />

      {/* Minimal Floating Top Header — Universal for ALL exercises */}
      <header className="relative z-30 pt-3.5 sm:pt-5 px-4 sm:px-8 shrink-0">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
          <Link
            to={`/exercises/${exercise.id}`}
            className={`group inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full backdrop-blur-xl border transition-all duration-300 ${
              isDark
                ? 'bg-white/[0.06] border-white/[0.12] text-white/80 hover:text-white hover:bg-white/[0.12]'
                : 'bg-white/55 border-white/85 text-[#3A2B26] hover:bg-white/85 shadow-[0_6px_20px_-10px_rgba(20,16,14,0.14)]'
            }`}
          >
            <MaterialIcon
              name="arrow_back"
              className="text-[16px] transition-transform duration-300 group-hover:-translate-x-0.5"
            />
            <span className="font-label text-[12.5px] font-medium">Back</span>
          </Link>

          {/* Signature Kaivalya Wordmark + Universal Label */}
          <div className="flex items-center gap-2.5">
            <span
              className="text-[20px] sm:text-[22px] leading-none tracking-[0.02em] bg-gradient-to-r from-[#2D211D] via-[#E34D32] to-[#C8375B] dark:from-[#FFF5EE] dark:via-[#FF8E52] dark:to-[#E35D82] bg-clip-text text-transparent pb-[1px]"
              style={{ fontFamily: "'Samarkan', 'Cormorant Garamond', serif" }}
            >
              kaivalya
            </span>
            <span
              aria-hidden="true"
              className={`w-1 h-1 rounded-full ${
                isDark ? 'bg-white/30' : 'bg-[#2D211D]/25'
              }`}
            />
            <span
              className={`font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] ${
                isDark ? 'text-white/70' : 'text-[#4A3832]/85'
              }`}
            >
              Body Setup
            </span>
          </div>

          <span className="w-16 sm:w-20" aria-hidden="true" />
        </div>
      </header>

      {/* Main Stage — Full Priority to the Camera */}
      <main className="relative z-10 flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-8 pt-3 sm:pt-4 pb-32 sm:pb-8 flex flex-col justify-center">
        {/* Hero Camera Frame */}
        <section
          className={`relative w-full min-h-[58vh] sm:min-h-[68vh] lg:h-[calc(100vh-148px)] lg:max-h-[760px] rounded-[28px] sm:rounded-[32px] overflow-hidden flex items-center justify-center apple-enter ${
            isDark
              ? 'bg-[#121114]/95 border border-white/[0.14] shadow-[0_36px_80px_-24px_rgba(0,0,0,0.82)]'
              : 'bg-[#1A1615]/95 border border-white/75 shadow-[0_34px_76px_-26px_rgba(140,48,32,0.34)]'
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

          {/* Soft cinematic edge vignette */}
          {status !== 'error' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 80% 76% at 50% 48%, transparent 48%, rgba(10,8,10,0.46) 100%)',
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

          {/* Top-center quiet editorial cue floating inside viewfinder (no badge pill) */}
          {status !== 'error' && (
            <div className="pointer-events-none absolute top-5 sm:top-7 inset-x-6 flex flex-col items-center z-20">
              <p className="font-serif italic text-[21px] sm:text-[27px] md:text-[31px] leading-tight text-white/95 drop-shadow-[0_2px_20px_rgba(0,0,0,0.6)] text-center transition-all duration-500">
                {status !== 'ready'
                  ? 'Warming up the camera.'
                  : canStart
                    ? 'Perfect — confidence locked above 90%.'
                    : allCoreReady
                      ? 'Hold steady to lock confidence above 90%.'
                      : 'Step back until your full body fits the frame.'}
              </p>
            </div>
          )}

          {/* Leica-style Optical Corner Calibration Brackets */}
          {status !== 'error' && (
            <div className="pointer-events-none relative z-10 w-[56%] sm:w-[34%] max-w-[320px] aspect-[3/4]">
              {/* Sweeping horizontal calibration scan filament */}
              {status === 'ready' && !checks.bodyVisible && (
                <div
                  aria-hidden="true"
                  className="hero-scan-line absolute left-2 right-2 h-px bg-gradient-to-r from-transparent via-[#FF8E52]/90 to-transparent shadow-[0_0_16px_rgba(255,142,82,0.85)]"
                />
              )}

              <span
                className={`absolute top-0 left-0 w-7 h-7 sm:w-8 sm:h-8 border-t-[1.75px] border-l-[1.75px] rounded-tl-[12px] transition-all duration-500 ${
                  checks.bodyVisible
                    ? 'border-[#54D38A] scale-105'
                    : 'border-white/80'
                }`}
              />
              <span
                className={`absolute top-0 right-0 w-7 h-7 sm:w-8 sm:h-8 border-t-[1.75px] border-r-[1.75px] rounded-tr-[12px] transition-all duration-500 ${
                  checks.bodyVisible
                    ? 'border-[#54D38A] scale-105'
                    : 'border-white/80'
                }`}
              />
              <span
                className={`absolute bottom-0 left-0 w-7 h-7 sm:w-8 sm:h-8 border-b-[1.75px] border-l-[1.75px] rounded-bl-[12px] transition-all duration-500 ${
                  checks.bodyVisible
                    ? 'border-[#54D38A] scale-105'
                    : 'border-white/80'
                }`}
              />
              <span
                className={`absolute bottom-0 right-0 w-7 h-7 sm:w-8 sm:h-8 border-b-[1.75px] border-r-[1.75px] rounded-br-[12px] transition-all duration-500 ${
                  checks.bodyVisible
                    ? 'border-[#54D38A] scale-105'
                    : 'border-white/80'
                }`}
              />

              {/* Center Reticle Dot */}
              <span
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                  checks.bodyVisible
                    ? 'bg-[#54D38A] scale-125 shadow-[0_0_12px_rgba(84,211,138,0.9)]'
                    : 'bg-white/40'
                }`}
              />

              {/* Quick ~2s translucent stance hologram showing ideal A-pose & ~6 ft distance */}
              {showStanceDemo && !checks.bodyVisible && (
                <div
                  key={`stance-demo-${demoRunKey}`}
                  aria-hidden="true"
                  className="stance-demo-overlay absolute inset-0 flex flex-col items-center justify-center p-4"
                >
                  <svg
                    viewBox="0 0 160 280"
                    fill="none"
                    className="w-full h-full max-h-[90%] drop-shadow-[0_0_16px_rgba(255,142,82,0.55)]"
                  >
                    {/* Subtle head */}
                    <circle
                      cx="80"
                      cy="38"
                      r="17"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="2.2"
                      fill="rgba(255,142,82,0.12)"
                    />
                    {/* Spine & shoulders (clean A-pose for instant lock) */}
                    <line
                      x1="80"
                      y1="55"
                      x2="80"
                      y2="146"
                      stroke="rgba(255,255,255,0.88)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    {/* Shoulders */}
                    <line
                      x1="46"
                      y1="74"
                      x2="114"
                      y2="74"
                      stroke="#FF9E62"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    {/* Left & Right arms angled slightly outward */}
                    <path
                      d="M46 74 L30 122 L20 160"
                      stroke="rgba(255,255,255,0.88)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M114 74 L130 122 L140 160"
                      stroke="rgba(255,255,255,0.88)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Hips */}
                    <line
                      x1="58"
                      y1="146"
                      x2="102"
                      y2="146"
                      stroke="#FF9E62"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    {/* Legs hip-width apart */}
                    <path
                      d="M58 146 L54 202 L50 256"
                      stroke="rgba(255,255,255,0.88)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M102 146 L106 202 L110 256"
                      stroke="rgba(255,255,255,0.88)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Glowing key joint dots */}
                    {[
                      [46, 74],
                      [114, 74],
                      [58, 146],
                      [102, 146],
                      [54, 202],
                      [106, 202],
                      [50, 256],
                      [110, 256],
                    ].map(([cx, cy]) => (
                      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="#FF8E52" />
                    ))}
                  </svg>
                  <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.7)] whitespace-nowrap">
                    ~6 ft back · arms relaxed
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Subtle top-right replay button for the quick stance demo */}
          {status === 'ready' && !checks.bodyVisible && (
            <button
              type="button"
              onClick={triggerStanceDemo}
              aria-label="Replay stance guide"
              title="Show stance guide"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-md border border-white/15 text-white/75 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <MaterialIcon name="accessibility_new" className="text-[18px]" />
            </button>
          )}

          {/* Error Fallback */}
          {status === 'error' && (
            <div className="relative z-10 max-w-sm mx-auto p-8 text-center flex flex-col items-center gap-4">
              <span className="w-12 h-12 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#FF9E7A]">
                <MaterialIcon name="videocam_off" className="text-[22px]" />
              </span>
              <h2 className="font-serif italic text-[32px] leading-tight text-white">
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

          {/* Floating Animated Horizontal Bottom Pill Dock (Desktop — inside camera stage) */}
          <div className="hidden md:flex absolute bottom-5 inset-x-5 justify-center z-30 pointer-events-none">
            <div className="pointer-events-auto relative rounded-full p-[1px] overflow-hidden shadow-[0_22px_54px_-12px_rgba(0,0,0,0.68),0_0_0_1px_rgba(255,255,255,0.12)] apple-enter apple-delay-1">
              {/* Animated orbiting shimmer rim */}
              <div
                aria-hidden="true"
                className="navbar-shimmer-ring pointer-events-none absolute -inset-[2px] opacity-80"
              />

              {/* Frosted dark-glass horizontal pill containing ALL calibration aspects */}
              <div className="relative rounded-full bg-[#151316]/82 backdrop-blur-2xl px-2.5 py-2 flex items-center gap-1">
                {statusAspects.map((item, idx) => (
                  <React.Fragment key={item.id}>
                    <div
                      className={`px-3.5 py-2 rounded-full flex items-center gap-2.5 transition-all duration-300 ${
                        item.ok ? 'bg-white/[0.06]' : 'bg-transparent'
                      }`}
                    >
                      <span
                        className={`relative w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                          item.ok
                            ? 'bg-[#54D38A]/18 text-[#54D38A]'
                            : 'bg-coral/18 text-[#FF9369]'
                        }`}
                      >
                        <MaterialIcon name={item.icon} className="text-[14px]" />
                        {!item.ok && (
                          <span className="absolute inset-0 rounded-full border border-coral/50 animate-ping opacity-45" />
                        )}
                      </span>
                      <div className="flex flex-col leading-none">
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/50">
                          {item.label}
                        </span>
                        <span
                          className={`font-label text-[12px] font-medium mt-0.5 transition-colors duration-300 whitespace-nowrap ${
                            item.ok ? 'text-[#7BE6A8]' : 'text-white/90'
                          }`}
                        >
                          {item.value}
                        </span>
                      </div>
                    </div>
                    {idx < statusAspects.length - 1 && (
                      <span className="w-px h-6 bg-white/10 shrink-0" aria-hidden="true" />
                    )}
                  </React.Fragment>
                ))}

                <span className="w-px h-6 bg-white/10 shrink-0 mx-1" aria-hidden="true" />

                {/* Live Pose Confidence Meter inside the pill */}
                <div className="px-3.5 py-2 flex flex-col gap-1.5 min-w-[132px]">
                  <div className="flex items-center justify-between gap-2 leading-none">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/50">
                      Confidence
                    </span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-white">
                      {confidencePct}%
                    </span>
                  </div>
                  <div className="w-full h-[3px] rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300 ease-out"
                      style={{
                        width: `${confidencePct}%`,
                        background: checks.confidenceOk
                          ? 'linear-gradient(90deg, #54D38A 0%, #2EB872 100%)'
                          : 'linear-gradient(90deg, #FF9A5A 0%, #E34D32 62%, #C8375B 100%)',
                      }}
                    />
                  </div>
                </div>

                <span className="w-px h-7 bg-white/12 shrink-0 mx-1" aria-hidden="true" />

                {/* Demo secondary trigger */}
                <button
                  type="button"
                  onClick={() => launchTracking('demo')}
                  className="px-3.5 py-2.5 rounded-full font-label text-[12px] font-medium text-white/70 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Demo
                </button>

                {/* Primary Launch Button — ONLY visible when pose confidence > 90% for safety */}
                {canStart ? (
                  <button
                    type="button"
                    onClick={() => launchTracking('camera')}
                    className="group px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 font-label text-[12.5px] font-semibold whitespace-nowrap bg-[#54D38A] text-[#0C2618] shadow-[0_0_24px_rgba(84,211,138,0.5)] hover:bg-[#6BE09E] transition-all duration-300 cursor-pointer apple-enter"
                  >
                    <span>Begin</span>
                    <MaterialIcon
                      name="arrow_forward"
                      className="text-[15px] transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  </button>
                ) : (
                  <span className="px-4 py-2 rounded-full inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/55 bg-white/[0.06] border border-white/10 whitespace-nowrap select-none">
                    <MaterialIcon name="lock" className="text-[13px] text-[#FF9369]" />
                    <span>Need &gt;90%</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Mobile Animated Bottom Pill Dock (compact, sits cleanly below camera stage) */}
        <div className="md:hidden mt-3 apple-enter apple-delay-1">
          <div className="relative rounded-[26px] p-[1px] overflow-hidden shadow-[0_20px_44px_-16px_rgba(0,0,0,0.5)]">
            <div
              aria-hidden="true"
              className="navbar-shimmer-ring pointer-events-none absolute -inset-[2px] opacity-75"
            />
            <div
              className={`relative rounded-[25px] backdrop-blur-2xl p-3.5 flex flex-col gap-3 ${
                isDark ? 'bg-[#171418]/88' : 'bg-[#1C1818]/90'
              }`}
            >
              {/* Status Aspect Strip */}
              <div className="grid grid-cols-3 gap-2">
                {statusAspects.map((item) => (
                  <div
                    key={item.id}
                    className={`px-2.5 py-2 rounded-[14px] flex flex-col items-center text-center gap-1 transition-colors duration-300 ${
                      item.ok ? 'bg-[#54D38A]/12' : 'bg-white/[0.05]'
                    }`}
                  >
                    <MaterialIcon
                      name={item.icon}
                      className={`text-[16px] ${
                        item.ok ? 'text-[#54D38A]' : 'text-[#FF9369]'
                      }`}
                    />
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/55">
                      {item.label}
                    </span>
                    <span
                      className={`font-label text-[11px] font-medium leading-none ${
                        item.ok ? 'text-[#7BE6A8]' : 'text-white/90'
                      }`}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Confidence Meter + Actions */}
              <div className="flex items-center gap-3 px-1">
                <div className="flex-1 flex flex-col gap-1">
                  <div className="flex items-center justify-between leading-none">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/55">
                      Confidence
                    </span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-white">
                      {confidencePct}%
                    </span>
                  </div>
                  <div className="w-full h-[3px] rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300 ease-out"
                      style={{
                        width: `${confidencePct}%`,
                        background: checks.confidenceOk
                          ? 'linear-gradient(90deg, #54D38A 0%, #2EB872 100%)'
                          : 'linear-gradient(90deg, #FF9A5A 0%, #E34D32 62%, #C8375B 100%)',
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => launchTracking('demo')}
                  className="px-3 py-2 rounded-full font-label text-[12px] font-medium text-white/70 hover:text-white border border-white/15 shrink-0"
                >
                  Demo
                </button>

                {canStart ? (
                  <button
                    type="button"
                    onClick={() => launchTracking('camera')}
                    className="px-4 py-2 rounded-full inline-flex items-center gap-1 font-label text-[12.5px] font-semibold shrink-0 bg-[#54D38A] text-[#0C2618] shadow-[0_0_18px_rgba(84,211,138,0.45)] transition-all duration-300 apple-enter"
                  >
                    <span>Begin</span>
                    <MaterialIcon name="arrow_forward" className="text-[14px]" />
                  </button>
                ) : (
                  <span className="px-3 py-2 rounded-full inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/55 bg-white/[0.06] border border-white/10 shrink-0 select-none">
                    <MaterialIcon name="lock" className="text-[12px] text-[#FF9369]" />
                    <span>&gt;90%</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quiet universal footer note */}
        <p
          className={`hidden md:block text-center mt-3 font-mono text-[10px] uppercase tracking-[0.18em] ${
            isDark ? 'text-white/40' : 'text-[#5E4A42]/65'
          }`}
        >
          Calibrates once for every exercise · Processed live in browser · Never saved
        </p>
      </main>
    </div>
  );
};
