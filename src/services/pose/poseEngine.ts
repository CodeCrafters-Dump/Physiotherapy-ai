import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';

const MEDIAPIPE_WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let landmarkerPromise: Promise<PoseLandmarker> | null = null;

/**
 * Lazily initializes a singleton MediaPipe PoseLandmarker running entirely
 * in the browser via WebAssembly/WebGL. No video ever leaves the device.
 */
export async function getPoseLandmarker(): Promise<PoseLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_CDN);
      try {
        return await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: POSE_MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.72,
          minPosePresenceConfidence: 0.72,
          minTrackingConfidence: 0.7,
        });
      } catch {
        // Fallback to CPU delegate if WebGL GPU initialization fails
        return await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: POSE_MODEL_URL,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.72,
          minPosePresenceConfidence: 0.72,
          minTrackingConfidence: 0.7,
        });
      }
    })();
  }
  return landmarkerPromise;
}

export function resetPoseLandmarkerCache(): void {
  landmarkerPromise = null;
}
