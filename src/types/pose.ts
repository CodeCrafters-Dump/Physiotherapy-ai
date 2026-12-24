export type FeedbackTone = 'positive' | 'warning' | 'neutral';

export type SquatPhase = 'start' | 'lowering' | 'bottom' | 'rising';

export interface PoseLandmarkPoint {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface SetupChecks {
  cameraReady: boolean;
  bodyVisible: boolean;
  lightingOk: boolean;
  confidenceOk: boolean;
  distanceOk: boolean;
  brightnessScore: number; // 0-255 average luminance
  poseConfidence: number; // 0-100 percent
}

export interface LiveFeedback {
  message: string;
  detail: string;
  tone: FeedbackTone;
}

export interface SquatAnalysisSnapshot {
  phase: SquatPhase;
  repsCompleted: number;
  kneeAngle: number | null;
  hipAngle: number | null;
  postureScore: number;
  poseConfidence: number;
  isBodyVisible: boolean;
  feedback: LiveFeedback;
  repScore?: number;
  repNote?: string;
}
