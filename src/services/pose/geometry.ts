import type { PoseLandmarkPoint, SetupChecks } from '../../types/pose';

/** MediaPipe BlazePose 33-landmark indices */
export const LANDMARKS = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
} as const;

export const SKELETON_CONNECTIONS: ReadonlyArray<[number, number]> = [
  // Torso
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.RIGHT_SHOULDER],
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP],
  [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_HIP],
  [LANDMARKS.LEFT_HIP, LANDMARKS.RIGHT_HIP],
  // Arms
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW],
  [LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
  [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_ELBOW],
  [LANDMARKS.RIGHT_ELBOW, LANDMARKS.RIGHT_WRIST],
  // Legs
  [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
  [LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
  [LANDMARKS.RIGHT_HIP, LANDMARKS.RIGHT_KNEE],
  [LANDMARKS.RIGHT_KNEE, LANDMARKS.RIGHT_ANKLE],
  // Feet
  [LANDMARKS.LEFT_ANKLE, LANDMARKS.LEFT_HEEL],
  [LANDMARKS.LEFT_ANKLE, LANDMARKS.LEFT_FOOT_INDEX],
  [LANDMARKS.RIGHT_ANKLE, LANDMARKS.RIGHT_HEEL],
  [LANDMARKS.RIGHT_ANKLE, LANDMARKS.RIGHT_FOOT_INDEX],
];

/** Calculates the interior angle (0–180°) at vertex `b` formed by segments `a-b` and `b-c`. */
export function calculateAngle(
  a: PoseLandmarkPoint,
  b: PoseLandmarkPoint,
  c: PoseLandmarkPoint
): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180) / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return angle;
}

export function getVisibility(point: PoseLandmarkPoint | undefined): number {
  return point?.visibility ?? 0;
}

/**
 * Returns the average visibility percentage (0–100) for core squat landmarks
 * (shoulders, hips, knees, ankles).
 */
export function computeSquatPoseConfidence(landmarks: PoseLandmarkPoint[]): number {
  const keyIndices = [
    LANDMARKS.LEFT_SHOULDER,
    LANDMARKS.RIGHT_SHOULDER,
    LANDMARKS.LEFT_HIP,
    LANDMARKS.RIGHT_HIP,
    LANDMARKS.LEFT_KNEE,
    LANDMARKS.RIGHT_KNEE,
    LANDMARKS.LEFT_ANKLE,
    LANDMARKS.RIGHT_ANKLE,
  ];
  const sum = keyIndices.reduce((acc, idx) => acc + getVisibility(landmarks[idx]), 0);
  return Math.round((sum / keyIndices.length) * 100);
}

/**
 * Checks if either the left or right kinetic chain (shoulder → hip → knee → ankle)
 * is clearly visible and inside the camera frame.
 */
export function evaluateBodyVisibility(landmarks: PoseLandmarkPoint[]): {
  bodyVisible: boolean;
  distanceOk: boolean;
  activeSide: 'left' | 'right' | 'both' | 'none';
} {
  if (!landmarks || landmarks.length < 29) {
    return { bodyVisible: false, distanceOk: false, activeSide: 'none' };
  }

  const leftChain = [
    landmarks[LANDMARKS.LEFT_SHOULDER],
    landmarks[LANDMARKS.LEFT_HIP],
    landmarks[LANDMARKS.LEFT_KNEE],
    landmarks[LANDMARKS.LEFT_ANKLE],
  ];
  const rightChain = [
    landmarks[LANDMARKS.RIGHT_SHOULDER],
    landmarks[LANDMARKS.RIGHT_HIP],
    landmarks[LANDMARKS.RIGHT_KNEE],
    landmarks[LANDMARKS.RIGHT_ANKLE],
  ];

  const isChainVisible = (chain: PoseLandmarkPoint[]) =>
    chain.every((pt) => getVisibility(pt) >= 0.45 && pt.y >= 0.02 && pt.y <= 0.99);

  const leftOk = isChainVisible(leftChain);
  const rightOk = isChainVisible(rightChain);
  const bodyVisible = leftOk || rightOk;

  const activeSide: 'left' | 'right' | 'both' | 'none' =
    leftOk && rightOk ? 'both' : leftOk ? 'left' : rightOk ? 'right' : 'none';

  // Distance heuristic: span from shoulder to ankle should sit comfortably in frame
  const shoulderY =
    ((landmarks[LANDMARKS.LEFT_SHOULDER]?.y ?? 0) +
      (landmarks[LANDMARKS.RIGHT_SHOULDER]?.y ?? 0)) /
    2;
  const ankleY =
    ((landmarks[LANDMARKS.LEFT_ANKLE]?.y ?? 1) +
      (landmarks[LANDMARKS.RIGHT_ANKLE]?.y ?? 1)) /
    2;
  const bodySpan = ankleY - shoulderY;
  const distanceOk = bodyVisible && bodySpan >= 0.34 && bodySpan <= 0.88;

  return { bodyVisible, distanceOk, activeSide };
}

/**
 * Samples average perceived brightness (0–255) from a small offscreen canvas
 * without saving or uploading any video frames.
 */
export function sampleVideoBrightness(
  video: HTMLVideoElement,
  scratchCanvas: HTMLCanvasElement
): number {
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return 0;
  }
  const w = 48;
  const h = 36;
  scratchCanvas.width = w;
  scratchCanvas.height = h;
  const ctx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 128;

  ctx.drawImage(video, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  let total = 0;
  const pixels = w * h;
  for (let i = 0; i < data.length; i += 4) {
    // Perceived luminance (Rec. 601)
    total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return Math.round(total / pixels);
}

export function evaluateSetupChecks(
  cameraReady: boolean,
  brightnessScore: number,
  landmarks: PoseLandmarkPoint[] | null
): SetupChecks {
  const lightingOk = cameraReady && brightnessScore >= 45 && brightnessScore <= 235;
  if (!landmarks || landmarks.length === 0) {
    return {
      cameraReady,
      bodyVisible: false,
      lightingOk,
      confidenceOk: false,
      distanceOk: false,
      brightnessScore,
      poseConfidence: 0,
    };
  }

  const poseConfidence = computeSquatPoseConfidence(landmarks);
  const { bodyVisible, distanceOk } = evaluateBodyVisibility(landmarks);

  return {
    cameraReady,
    bodyVisible,
    lightingOk,
    confidenceOk: poseConfidence >= 55,
    distanceOk,
    brightnessScore,
    poseConfidence,
  };
}
