import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { PoseCanvasOverlay } from '../components/pose/PoseCanvasOverlay';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { ScoreRing } from '../components/ui/ScoreRing';
import { useApp } from '../context/AppContext';
import { getExerciseById } from '../data/exercises';
import { getPoseLandmarker } from '../services/pose/poseEngine';
import { SquatAnalyzer } from '../services/pose/squatAnalyzer';
import { formatClock } from '../services/storage/sessionRepository';
import type { PoseLandmarkPoint, SquatAnalysisSnapshot, SquatPhase } from '../types/pose';

const PHASE_STEPS: { id: SquatPhase; label: string }[] = [
  { id: 'start', label: 'Start position' },
  { id: 'lowering', label: 'Lowering' },
  { id: 'bottom', label: 'Bottom' },
  { id: 'rising', label: 'Rising' },
];

const INITIAL_SNAPSHOT: SquatAnalysisSnapshot = {
  phase: 'start',
  repsCompleted: 0,
  kneeAngle: null,
  hipAngle: null,
  postureScore: 90,
  poseConfidence: 0,
  isBodyVisible: false,
  feedback: {
    message: 'Starting camera...',
    detail: 'Stand in the frame to begin tracking',
    tone: 'neutral',
  },
};

export const LiveTrackingPage: React.FC = () => {
  const { exerciseId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addSession, settings } = useApp();
  const exercise = getExerciseById(exerciseId);

  const routeState = (location.state ?? {}) as {
    mode?: 'camera' | 'demo';
    targetReps?: number;
    feedbackLevel?: 'Gentle' | 'Standard' | 'Detailed';
  };
  const mode: 'camera' | 'demo' = routeState.mode === 'demo' ? 'demo' : 'camera';
  const targetReps = routeState.targetReps ?? settings.defaultTargetReps ?? exercise.defaultReps;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const analyzerRef = useRef<SquatAnalyzer>(new SquatAnalyzer());
  const pausedRef = useRef<boolean>(false);

  const [paused, setPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [landmarks, setLandmarks] = useState<PoseLandmarkPoint[] | null>(null);
  const [videoDims, setVideoDims] = useState<{ w: number; h: number }>({ w: 640, h: 480 });
  const [snapshot, setSnapshot] = useState<SquatAnalysisSnapshot>(
    mode === 'demo'
      ? {
          ...INITIAL_SNAPSHOT,
          poseConfidence: 96,
          isBodyVisible: true,
          kneeAngle: 168,
          hipAngle: 170,
          feedback: {
            message: 'Demo mode active',
            detail: 'Tap "+1 Rep" to simulate tracked squats',
            tone: 'positive',
          },
        }
      : INITIAL_SNAPSHOT
  );
  const [cameraStatus, setCameraStatus] = useState<'loading' | 'active' | 'error'>(
    mode === 'demo' ? 'active' : 'loading'
  );
  const [cameraError, setCameraError] = useState('');

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Elapsed timer
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paused]);

  // Camera + MediaPipe Pose loop
  useEffect(() => {
    analyzerRef.current.reset();
    if (mode === 'demo') return;

    let cancelled = false;

    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Webcam access is not available in this browser.');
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
        setCameraStatus('active');

        const loop = () => {
          if (cancelled) return;
          const vid = videoRef.current;
          if (!pausedRef.current && vid && vid.readyState >= 2) {
            const now = performance.now();
            if (vid.currentTime !== lastVideoTimeRef.current) {
              lastVideoTimeRef.current = vid.currentTime;
              const result = landmarker.detectForVideo(vid, now);
              const firstPose = (result.landmarks?.[0] ?? null) as PoseLandmarkPoint[] | null;
              setLandmarks(firstPose);
              const analysis = analyzerRef.current.analyze(firstPose, now);
              setSnapshot(analysis);

              if (vid.videoWidth && vid.videoHeight) {
                setVideoDims((prev) =>
                  prev.w === vid.videoWidth && prev.h === vid.videoHeight
                    ? prev
                    : { w: vid.videoWidth, h: vid.videoHeight }
                );
              }
            }
          }
          rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
      } catch (err) {
        if (cancelled) return;
        setCameraStatus('error');
        setCameraError(
          err instanceof Error
            ? err.message
            : 'Unable to open camera. You can still end the session or switch to Demo mode.'
        );
      }
    }

    start();

    return () => {
      cancelled = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [mode]);

  const handleSimulatedRep = () => {
    const sampleAngles = [92, 96, 108, 89, 95, 100];
    const sampleNotes = [
      'Full depth & steady balance',
      'Great alignment',
      'Move slightly lower next rep',
      'Smooth, controlled tempo',
      'Strong depth & posture',
      'Keep knees aligned with toes',
    ];
    const sampleScores = [95, 92, 81, 97, 94, 84];
    const idx = snapshot.repsCompleted % sampleAngles.length;
    const next = analyzerRef.current.recordSimulatedRep(
      sampleAngles[idx],
      sampleScores[idx],
      sampleNotes[idx]
    );
    setSnapshot(next);
  };

  const handleEndSession = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    const summary = analyzerRef.current.getSummary();
    const repBreakdown = analyzerRef.current.getRepRecords();
    const id = `session_${Date.now()}`;

    addSession({
      id,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      completedAt: new Date().toISOString(),
      durationSeconds: Math.max(1, elapsedSeconds),
      repsCompleted: repBreakdown.length,
      targetReps,
      formScore: summary.averageScore || 0,
      feedbackSummary: summary.feedbackSummary,
      highlights: summary.highlights,
      areasToWatch: summary.areasToWatch,
      repBreakdown,
      mode,
    });

    navigate(`/sessions/${id}`);
  };

  const progressPct = Math.min(100, Math.round((snapshot.repsCompleted / Math.max(1, targetReps)) * 100));
  const isWarning = snapshot.feedback.tone === 'warning';

  return (
    <div className="min-h-screen bg-dark-surface text-dark-on-surface font-body relative">
      <FluidBackdrop variant="dark" />

      <div className="min-h-screen flex flex-col justify-between p-gutter-md md:p-gutter-lg gap-gutter-md max-w-[1360px] mx-auto">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-gutter-md bg-dark-surface-elevated/75 backdrop-blur-xl border border-outline/30 rounded-xl px-gutter-lg py-3.5 apple-enter">
          <div className="flex items-center gap-gutter-md">
            <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center font-headline text-title-md">
              K
            </span>
            <div>
              <h1 className="font-title text-title-lg text-dark-on-surface">
                {exercise.name}
                {mode === 'demo' && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-dark-surface text-blush font-label text-label-sm">
                    Demo
                  </span>
                )}
              </h1>
              <span className="font-mono text-mono-md text-dark-on-surface-muted tabular-nums">
                {formatClock(elapsedSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="hidden sm:inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-dark-surface/80 border border-outline/40 font-label text-label-md text-dark-on-surface">
              <span
                className={`w-2 h-2 rounded-full ${
                  snapshot.poseConfidence >= 55 ? 'bg-coral' : 'bg-warning'
                }`}
              />
              Pose tracking: {snapshot.poseConfidence >= 75 ? 'strong' : snapshot.poseConfidence >= 45 ? 'fair' : 'unclear'} ({snapshot.poseConfidence}%)
            </span>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-dark-surface/80 border border-outline/50 text-dark-on-surface font-label text-label-lg cursor-pointer liquid-glass-dark"
            >
              <MaterialIcon name={paused ? 'play_arrow' : 'pause'} className="text-title-md" />
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={handleEndSession}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary cursor-pointer"
            >
              <span>End session</span>
            </button>
          </div>
        </header>

        {/* Main Viewport + Telemetry */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          <section className="lg:col-span-9 relative rounded-xl bg-dark-surface-elevated/75 backdrop-blur-xl border border-outline/30 min-h-[420px] md:min-h-[540px] flex items-center justify-center overflow-hidden p-gutter-md apple-enter apple-delay-1">
            {mode === 'camera' && (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`absolute inset-0 w-full h-full object-cover ${
                    settings.mirrorCamera ? '-scale-x-100' : ''
                  } ${cameraStatus === 'error' ? 'opacity-0' : 'opacity-100'}`}
                />
                {settings.showSkeletonOverlay && (
                  <PoseCanvasOverlay
                    landmarks={landmarks}
                    width={videoDims.w}
                    height={videoDims.h}
                    mirrored={settings.mirrorCamera}
                    kneeAngle={snapshot.kneeAngle}
                    isWarning={isWarning}
                  />
                )}
              </>
            )}

            {mode === 'demo' && (
              <svg
                viewBox="0 0 420 380"
                className="w-full max-w-md h-auto"
                role="img"
                aria-label="Simulated pose tracking skeleton overlay during squat"
              >
                <defs>
                  <radialGradient id="liveGlow" cx="50%" cy="55%" r="48%">
                    <stop offset="0%" stopColor="#E34D32" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#1C1C1C" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="210" cy="210" r="160" fill="url(#liveGlow)" />
                <path
                  d="M192 54 C216 50, 232 66, 228 92 L222 154 L268 214 C276 228, 272 246, 258 260 L220 326 L194 326 L224 252 L182 194 L164 268 L138 326 L114 326 L142 244 L172 150 L178 86 C180 68, 182 56, 192 54 Z"
                  fill="#F6F5F0"
                  fillOpacity="0.08"
                  stroke="#F6F5F0"
                  strokeOpacity="0.25"
                  strokeWidth="1.5"
                />
                <polyline points="205,72 200,126 196,184 246,236 210,322" fill="none" stroke="#F6F5F0" strokeOpacity="0.78" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="200,126 158,162 138,200" fill="none" stroke="#F6F5F0" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
                <polyline points="196,184 156,246 128,322" fill="none" stroke="#F6F5F0" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="205" cy="72" r="6" fill="#E34D32" />
                <circle cx="200" cy="126" r="7" fill="#E34D32" />
                <circle cx="196" cy="184" r="8" fill="#E34D32" />
                <circle cx="246" cy="236" r="15" fill="#E34D32" fillOpacity="0.3" className="joint-pulse" />
                <circle cx="246" cy="236" r="8" fill="#E34D32" stroke="#F6F5F0" strokeWidth="2" />
                <circle cx="210" cy="322" r="6" fill="#E34D32" />
                <circle cx="156" cy="246" r="6" fill="#E34D32" />
                <circle cx="128" cy="322" r="5" fill="#E34D32" />
              </svg>
            )}

            {cameraStatus === 'error' && (
              <div className="relative z-10 text-center max-w-sm flex flex-col items-center gap-gutter-sm bg-dark-surface/90 p-gutter-lg rounded-xl border border-outline/40">
                <MaterialIcon name="videocam_off" className="text-headline-md text-blush" />
                <p className="font-title text-title-md text-dark-on-surface">Camera unavailable</p>
                <p className="font-body text-body-sm text-dark-on-surface-muted">{cameraError}</p>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/exercises/${exercise.id}/track`, {
                      replace: true,
                      state: { mode: 'demo', targetReps },
                    })
                  }
                  className="px-gutter-md py-2 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
                >
                  Switch to Demo mode
                </button>
              </div>
            )}

            {/* Floating Live Feedback Card */}
            <div className="absolute top-4 left-4 right-4 sm:right-auto sm:max-w-sm bg-dark-surface/90 backdrop-blur-md border border-outline/40 rounded-lg px-gutter-md py-3 flex items-center gap-gutter-sm">
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  snapshot.feedback.tone === 'positive'
                    ? 'bg-success text-on-success'
                    : snapshot.feedback.tone === 'warning'
                      ? 'bg-warning text-on-warning'
                      : 'bg-dark-surface-elevated text-dark-on-surface'
                }`}
              >
                <MaterialIcon
                  name={
                    snapshot.feedback.tone === 'positive'
                      ? 'check'
                      : snapshot.feedback.tone === 'warning'
                        ? 'warning'
                        : 'accessibility_new'
                  }
                  className="text-title-md"
                />
              </span>
              <div className="min-w-0">
                <p className="font-title text-title-md text-dark-on-surface">
                  {snapshot.feedback.message}
                </p>
                <p className="font-body text-body-sm text-dark-on-surface-muted truncate">
                  {snapshot.feedback.detail}
                </p>
              </div>
            </div>

            {paused && (
              <div className="absolute inset-0 bg-dark-surface/65 backdrop-blur-sm flex items-center justify-center z-20">
                <div className="bg-dark-surface-elevated border border-outline/40 rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                  <MaterialIcon name="pause_circle" className="text-display-md-mobile text-coral" />
                  <p className="font-headline text-headline-sm text-dark-on-surface">Session paused</p>
                  <button
                    type="button"
                    onClick={() => setPaused(false)}
                    className="px-gutter-xl py-3 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary cursor-pointer"
                  >
                    Resume tracking
                  </button>
                </div>
              </div>
            )}

            {/* Angle badges bottom right */}
            <div className="absolute bottom-4 right-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-dark-surface/90 border border-outline/40 font-mono text-mono-md text-dark-on-surface tabular-nums">
                Knee {snapshot.kneeAngle !== null ? `${Math.round(snapshot.kneeAngle)}°` : '—'}
              </span>
              <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-dark-surface/90 border border-outline/40 font-mono text-mono-md text-dark-on-surface tabular-nums">
                Hip {snapshot.hipAngle !== null ? `${Math.round(snapshot.hipAngle)}°` : '—'}
              </span>
            </div>
          </section>

          {/* Right Telemetry Column */}
          <aside className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-gutter-md apple-enter apple-delay-2">
            {/* Rep Counter */}
            <article className="bg-dark-surface-elevated/75 backdrop-blur-xl border border-outline/30 rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-dark-on-surface-muted">Repetitions</span>
                {mode === 'demo' && (
                  <button
                    type="button"
                    onClick={handleSimulatedRep}
                    className="px-2.5 py-1 rounded-full bg-dark-surface/80 border border-coral text-blush font-label text-label-sm cursor-pointer apple-press"
                  >
                    +1 Rep
                  </button>
                )}
              </div>
              <p className="font-mono text-display-md-mobile md:text-display-md text-dark-on-surface tabular-nums">
                {String(snapshot.repsCompleted).padStart(2, '0')} / {targetReps}
              </p>
              <div className="w-full h-2 rounded-full bg-dark-surface overflow-hidden">
                <div
                  className="h-full rounded-full bg-coral transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </article>

            {/* Posture Score */}
            <article className="bg-dark-surface-elevated/75 backdrop-blur-xl border border-outline/30 rounded-xl p-gutter-lg flex flex-col items-center justify-center gap-gutter-sm text-center">
              <span className="font-label text-label-md text-dark-on-surface-muted">Posture score</span>
              <ScoreRing
                score={snapshot.postureScore}
                size={112}
                strokeWidth={8}
                trackColor="#1C1C1C"
                indicatorColor="#E34D32"
                labelClassName="font-mono text-headline-md text-dark-on-surface tabular-nums"
              />
              <span className="font-body text-body-sm text-dark-on-surface-muted">
                {snapshot.repsCompleted === 0
                  ? 'Waiting for first rep'
                  : snapshot.postureScore >= 88
                    ? 'Steady tempo'
                    : 'Focus on alignment'}
              </span>
            </article>
          </aside>
        </main>

        {/* Bottom Movement Phase Indicator */}
        <footer className="bg-dark-surface-elevated/75 backdrop-blur-xl border border-outline/30 rounded-xl px-gutter-lg py-3.5 flex flex-wrap items-center justify-between gap-gutter-md apple-enter apple-delay-2">
          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Movement phase">
            {PHASE_STEPS.map((step, idx) => (
              <React.Fragment key={step.id}>
                <span
                  className={
                    snapshot.phase === step.id
                      ? 'px-3 py-1 rounded-full bg-dark-surface border border-coral text-blush font-label text-label-md'
                      : 'px-3 py-1 rounded-full bg-dark-surface text-dark-on-surface-muted font-label text-label-md'
                  }
                >
                  {step.label}
                </span>
                {idx < PHASE_STEPS.length - 1 && (
                  <span className="text-dark-on-surface-muted" aria-hidden="true">
                    →
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
          <span className="font-body text-body-sm text-dark-on-surface-muted">
            General movement feedback only. Not medical advice.
          </span>
        </footer>
      </div>
    </div>
  );
};
