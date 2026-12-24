import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { PoseCanvasOverlay } from '../components/pose/PoseCanvasOverlay';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { useApp } from '../context/AppContext';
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

  const renderBadge = (ok: boolean, warningText = 'Waiting') =>
    ok ? (
      <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm inline-flex items-center gap-1 shrink-0">
        <MaterialIcon name="check_circle" className="text-body-md" />
        Passed
      </span>
    ) : (
      <span className="px-2.5 py-1 rounded-full bg-surface-container-lowest text-on-warning-container font-label text-label-sm shrink-0">
        {warningText}
      </span>
    );

  return (
    <div className="min-h-screen relative">
      <FluidBackdrop variant="light" />

      <header className="sticky top-0 z-30 border-b border-outline-variant/80 bg-surface-container-lowest/75 backdrop-blur-xl">
        <div className="max-w-[1160px] mx-auto px-gutter-md md:px-gutter-xl py-4 flex items-center justify-between gap-gutter-md">
          <Link
            to={`/exercises/${exercise.id}`}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-on-surface"
          >
            <MaterialIcon name="arrow_back" className="text-title-md" />
            <span>Back</span>
          </Link>
          <span className="font-title text-title-md text-on-surface">
            Camera setup • {exercise.name}
          </span>
          <span className="w-14" />
        </div>
      </header>

      <main className="max-w-[1160px] mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Live Camera Preview */}
          <section className="lg:col-span-8 bg-dark-surface/95 backdrop-blur-xl rounded-xl relative min-h-[380px] md:min-h-[500px] flex items-center justify-center overflow-hidden apple-enter">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover ${
                settings.mirrorCamera ? '-scale-x-100' : ''
              } ${status === 'error' ? 'opacity-0' : 'opacity-100'}`}
            />

            {settings.showSkeletonOverlay && status === 'ready' && (
              <PoseCanvasOverlay
                landmarks={landmarks}
                width={videoDims.w}
                height={videoDims.h}
                mirrored={settings.mirrorCamera}
              />
            )}

            {/* Framing Guide */}
            {status !== 'error' && (
              <div
                className={`pointer-events-none w-56 sm:w-64 h-72 sm:h-96 rounded-xl border-2 border-dashed transition-colors ${
                  checks.bodyVisible ? 'border-success/80' : 'border-coral/80'
                }`}
              />
            )}

            {/* Top Left Status Pill */}
            <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-dark-surface-elevated/85 backdrop-blur-md text-dark-on-surface font-label text-label-md flex items-center gap-gutter-xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  status === 'ready'
                    ? 'bg-coral'
                    : status === 'error'
                      ? 'bg-error'
                      : 'bg-warning'
                }`}
              />
              {status === 'ready'
                ? 'Live preview'
                : status === 'error'
                  ? 'Camera unavailable'
                  : 'Loading MediaPipe Pose...'}
            </span>

            {status === 'ready' && (
              <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-dark-surface-elevated/85 backdrop-blur-md text-dark-on-surface font-mono text-mono-md tabular-nums">
                Pose confidence {checks.poseConfidence}%
              </span>
            )}

            {status === 'error' && (
              <div className="relative z-10 max-w-md mx-auto p-gutter-lg text-center flex flex-col items-center gap-gutter-md">
                <span className="w-14 h-14 rounded-full bg-dark-surface-elevated border border-outline/40 flex items-center justify-center text-blush">
                  <MaterialIcon name="videocam_off" className="text-headline-sm" />
                </span>
                <h2 className="font-title text-title-lg text-dark-on-surface">
                  Unable to start camera
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-muted">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => launchTracking('demo')}
                  className="px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary cursor-pointer"
                >
                  Continue in Demo mode
                </button>
              </div>
            )}
          </section>

          {/* Setup Checklist */}
          <aside className="lg:col-span-4 bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col justify-between gap-gutter-lg apple-card apple-enter apple-delay-1">
            <div className="flex flex-col gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-sm text-on-surface">
                  Check your framing
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Step back so your shoulders, hips, knees, and ankles fit in the frame.
                </p>
              </div>

              <ul className="flex flex-col gap-gutter-sm">
                <li className="flex items-center justify-between gap-2 p-3 rounded-lg bg-surface-container-low">
                  <span className="font-label text-label-lg text-on-surface">Camera ready</span>
                  {renderBadge(checks.cameraReady, status === 'error' ? 'Blocked' : 'Starting')}
                </li>
                <li
                  className={`flex items-center justify-between gap-2 p-3 rounded-lg ${
                    checks.lightingOk
                      ? 'bg-surface-container-low'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  <span className="font-label text-label-lg">Lighting</span>
                  {renderBadge(checks.lightingOk, checks.brightnessScore < 45 ? 'Too dark' : 'Checking')}
                </li>
                <li
                  className={`flex items-center justify-between gap-2 p-3 rounded-lg ${
                    checks.bodyVisible
                      ? 'bg-surface-container-low'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  <span className="font-label text-label-lg">Body visibility</span>
                  {renderBadge(checks.bodyVisible, 'Step in frame')}
                </li>
                <li
                  className={`flex items-center justify-between gap-2 p-3 rounded-lg ${
                    checks.confidenceOk
                      ? 'bg-surface-container-low'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  <span className="font-label text-label-lg">Pose confidence</span>
                  {renderBadge(checks.confidenceOk, `${checks.poseConfidence}%`)}
                </li>
              </ul>

              {!checks.distanceOk && checks.bodyVisible && (
                <p className="font-body text-body-sm text-on-warning-container bg-warning-container rounded-md px-3 py-2">
                  Tip: Adjust distance slightly so your whole body stays comfortably centered.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => launchTracking('camera')}
                disabled={status !== 'ready'}
                className={`w-full py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg text-center liquid-glass-primary cursor-pointer ${
                  status !== 'ready' ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                {allCoreReady ? 'Start exercise' : 'Start anyway with camera'}
              </button>

              <button
                type="button"
                onClick={() => launchTracking('demo')}
                className="w-full py-2.5 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-md text-center liquid-glass-secondary cursor-pointer"
              >
                Use Demo mode (no camera)
              </button>

              <p className="font-body text-body-sm text-on-surface-variant text-center">
                Processed live in browser • Video is never saved
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
