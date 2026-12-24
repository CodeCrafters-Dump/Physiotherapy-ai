import type {
  LiveFeedback,
  PoseLandmarkPoint,
  SquatAnalysisSnapshot,
  SquatPhase,
} from '../../types/pose';
import type { RepRecord } from '../../types/session';
import {
  LANDMARKS,
  calculateAngle,
  computeSquatPoseConfidence,
  evaluateBodyVisibility,
} from './geometry';

/**
 * Real-time rule-based Bodyweight Squat analyzer using MediaPipe pose landmarks.
 * Uses hysteresis thresholds so landmark jitter does not double-count repetitions.
 */
export class SquatAnalyzer {
  private phase: SquatPhase = 'start';
  private repsCompleted = 0;
  private smoothedKneeAngle: number | null = null;
  private smoothedHipAngle: number | null = null;
  private currentRepMinKneeAngle = 180;
  private currentRepValgusDetected = false;
  private currentRepStartedAtMs = 0;
  private lastRepCompletedAtMs = 0;
  private repRecords: RepRecord[] = [];
  private feedbackCounts = {
    moveLower: 0,
    kneeAlign: 0,
    unclear: 0,
    great: 0,
  };

  reset(): void {
    this.phase = 'start';
    this.repsCompleted = 0;
    this.smoothedKneeAngle = null;
    this.smoothedHipAngle = null;
    this.currentRepMinKneeAngle = 180;
    this.currentRepValgusDetected = false;
    this.currentRepStartedAtMs = 0;
    this.lastRepCompletedAtMs = 0;
    this.repRecords = [];
    this.feedbackCounts = { moveLower: 0, kneeAlign: 0, unclear: 0, great: 0 };
  }

  getRepRecords(): RepRecord[] {
    return [...this.repRecords];
  }

  getSummary(): {
    averageScore: number;
    feedbackSummary: string;
    highlights: string[];
    areasToWatch: string[];
  } {
    const averageScore =
      this.repRecords.length > 0
        ? Math.round(
            this.repRecords.reduce((sum, r) => sum + r.score, 0) /
              this.repRecords.length
          )
        : 0;

    const highlights: string[] = [];
    const areasToWatch: string[] = [];

    if (this.repRecords.some((r) => r.minKneeAngle <= 105)) {
      highlights.push('Reached strong squat depth on several repetitions.');
    }
    if (this.feedbackCounts.kneeAlign === 0 && this.repRecords.length > 0) {
      highlights.push('Knees stayed well aligned throughout the set.');
    }
    if (this.repRecords.length > 0) {
      highlights.push(`Completed ${this.repRecords.length} tracked repetitions with steady tempo.`);
    }

    if (this.feedbackCounts.moveLower > 0) {
      areasToWatch.push('Try lowering slightly further toward a comfortable 90–105° knee bend.');
    }
    if (this.feedbackCounts.kneeAlign > 0) {
      areasToWatch.push('Focus on keeping your knees tracking in line with your toes.');
    }
    if (this.feedbackCounts.unclear > 2) {
      areasToWatch.push('Ensure your full body stays inside a brightly lit frame.');
    }

    if (highlights.length === 0) {
      highlights.push('Good start setting up your live camera tracking session.');
    }
    if (areasToWatch.length === 0) {
      areasToWatch.push('Maintain the same smooth, controlled tempo on your next session.');
    }

    let feedbackSummary = 'No completed repetitions recorded yet.';
    if (this.repRecords.length > 0) {
      if (averageScore >= 90) {
        feedbackSummary =
          'Strong, consistent squat form with controlled depth and stable alignment.';
      } else if (averageScore >= 78) {
        feedbackSummary =
          'Solid movement quality overall. A touch more control on depth or knee tracking will raise your score.';
      } else {
        feedbackSummary =
          'Good effort completing your set. Slow down each repetition and focus on full range of motion.';
      }
    }

    return { averageScore, feedbackSummary, highlights, areasToWatch };
  }

  analyze(landmarks: PoseLandmarkPoint[] | null, nowMs = performance.now()): SquatAnalysisSnapshot {
    if (!landmarks || landmarks.length < 29) {
      this.feedbackCounts.unclear += 1;
      return {
        phase: this.phase,
        repsCompleted: this.repsCompleted,
        kneeAngle: null,
        hipAngle: null,
        postureScore: this.getRunningScore(),
        poseConfidence: 0,
        isBodyVisible: false,
        feedback: {
          message: 'Camera view unclear',
          detail: 'Step into the frame so hips, knees, and ankles are visible',
          tone: 'warning',
        },
      };
    }

    const poseConfidence = computeSquatPoseConfidence(landmarks);
    const { bodyVisible, activeSide } = evaluateBodyVisibility(landmarks);

    if (!bodyVisible || poseConfidence < 48 || activeSide === 'none') {
      this.feedbackCounts.unclear += 1;
      return {
        phase: this.phase,
        repsCompleted: this.repsCompleted,
        kneeAngle: this.smoothedKneeAngle,
        hipAngle: this.smoothedHipAngle,
        postureScore: this.getRunningScore(),
        poseConfidence,
        isBodyVisible: false,
        feedback: {
          message: 'Camera view unclear',
          detail: 'Adjust lighting or step back slightly',
          tone: 'warning',
        },
      };
    }

    const useLeft = activeSide === 'left' || activeSide === 'both';
    const useRight = activeSide === 'right' || activeSide === 'both';

    const leftKneeAngle = useLeft
      ? calculateAngle(
          landmarks[LANDMARKS.LEFT_HIP],
          landmarks[LANDMARKS.LEFT_KNEE],
          landmarks[LANDMARKS.LEFT_ANKLE]
        )
      : 0;
    const rightKneeAngle = useRight
      ? calculateAngle(
          landmarks[LANDMARKS.RIGHT_HIP],
          landmarks[LANDMARKS.RIGHT_KNEE],
          landmarks[LANDMARKS.RIGHT_ANKLE]
        )
      : 0;

    const rawKneeAngle =
      useLeft && useRight
        ? (leftKneeAngle + rightKneeAngle) / 2
        : useLeft
          ? leftKneeAngle
          : rightKneeAngle;

    const leftHipAngle = useLeft
      ? calculateAngle(
          landmarks[LANDMARKS.LEFT_SHOULDER],
          landmarks[LANDMARKS.LEFT_HIP],
          landmarks[LANDMARKS.LEFT_KNEE]
        )
      : 0;
    const rightHipAngle = useRight
      ? calculateAngle(
          landmarks[LANDMARKS.RIGHT_SHOULDER],
          landmarks[LANDMARKS.RIGHT_HIP],
          landmarks[LANDMARKS.RIGHT_KNEE]
        )
      : 0;
    const rawHipAngle =
      useLeft && useRight
        ? (leftHipAngle + rightHipAngle) / 2
        : useLeft
          ? leftHipAngle
          : rightHipAngle;

    // Exponential smoothing to damp landmark jitter
    const alpha = 0.32;
    this.smoothedKneeAngle =
      this.smoothedKneeAngle === null
        ? rawKneeAngle
        : this.smoothedKneeAngle * (1 - alpha) + rawKneeAngle * alpha;
    this.smoothedHipAngle =
      this.smoothedHipAngle === null
        ? rawHipAngle
        : this.smoothedHipAngle * (1 - alpha) + rawHipAngle * alpha;

    const kneeAngle = Math.round(this.smoothedKneeAngle);
    const hipAngle = Math.round(this.smoothedHipAngle);

    // Knee alignment (valgus) check when front-facing (both legs clearly visible)
    let kneeMisaligned = false;
    if (useLeft && useRight) {
      const ankleSpread = Math.abs(
        landmarks[LANDMARKS.LEFT_ANKLE].x - landmarks[LANDMARKS.RIGHT_ANKLE].x
      );
      const kneeSpread = Math.abs(
        landmarks[LANDMARKS.LEFT_KNEE].x - landmarks[LANDMARKS.RIGHT_KNEE].x
      );
      if (ankleSpread > 0.08 && kneeAngle < 145 && kneeSpread < ankleSpread * 0.72) {
        kneeMisaligned = true;
      }
    }

    // Track depth/alignment within the active rep
    if (this.phase === 'lowering' || this.phase === 'bottom' || this.phase === 'rising') {
      this.currentRepMinKneeAngle = Math.min(this.currentRepMinKneeAngle, kneeAngle);
      if (kneeMisaligned) {
        this.currentRepValgusDetected = true;
      }
    }

    // Rep counting state machine with hysteresis
    let feedback: LiveFeedback = {
      message: 'Great alignment',
      detail: 'Move steadily at your own pace',
      tone: 'positive',
    };

    if (this.phase === 'start') {
      if (kneeAngle < 156) {
        this.phase = 'lowering';
        this.currentRepMinKneeAngle = kneeAngle;
        this.currentRepValgusDetected = false;
        this.currentRepStartedAtMs = nowMs;
      } else {
        feedback = {
          message: 'Ready to squat',
          detail: 'Lower hips back with control',
          tone: 'neutral',
        };
      }
    } else if (this.phase === 'lowering') {
      if (kneeAngle <= 108) {
        this.phase = 'bottom';
      } else if (kneeAngle > 165) {
        // Shallow attempt aborted back to standing
        if (this.currentRepMinKneeAngle <= 140 && nowMs - this.currentRepStartedAtMs > 550) {
          this.feedbackCounts.moveLower += 1;
          feedback = {
            message: 'Move slightly lower',
            detail: 'Bend knees a little more for a full rep',
            tone: 'warning',
          };
        }
        this.phase = 'start';
      } else if (kneeMisaligned) {
        this.feedbackCounts.kneeAlign += 1;
        feedback = {
          message: 'Keep knees aligned',
          detail: 'Gently press knees outward over toes',
          tone: 'warning',
        };
      } else {
        feedback = {
          message: 'Move slightly lower',
          detail: `Knee angle ${kneeAngle}° • keep chest tall`,
          tone: 'neutral',
        };
      }
    } else if (this.phase === 'bottom') {
      if (kneeMisaligned) {
        this.feedbackCounts.kneeAlign += 1;
        feedback = {
          message: 'Keep knees aligned',
          detail: 'Guide knees in line with your toes',
          tone: 'warning',
        };
      } else {
        feedback = {
          message: 'Great depth',
          detail: 'Press through heels to stand up',
          tone: 'positive',
        };
      }
      if (kneeAngle > 118) {
        this.phase = 'rising';
      }
    } else if (this.phase === 'rising') {
      if (kneeMisaligned) {
        this.feedbackCounts.kneeAlign += 1;
        feedback = {
          message: 'Keep knees aligned',
          detail: 'Avoid letting knees cave inward',
          tone: 'warning',
        };
      } else {
        feedback = {
          message: 'Great alignment',
          detail: 'Finish tall to complete the rep',
          tone: 'positive',
        };
      }

      if (kneeAngle >= 158 && nowMs - this.lastRepCompletedAtMs > 650) {
        this.repsCompleted += 1;
        this.lastRepCompletedAtMs = nowMs;
        const repScore = this.scoreRep(
          this.currentRepMinKneeAngle,
          this.currentRepValgusDetected,
          nowMs - this.currentRepStartedAtMs
        );
        const repNote = this.noteForRep(
          this.currentRepMinKneeAngle,
          this.currentRepValgusDetected
        );
        this.repRecords.push({
          repNumber: this.repsCompleted,
          minKneeAngle: Math.round(this.currentRepMinKneeAngle),
          score: repScore,
          note: repNote,
          timestampMs: Date.now(),
        });
        this.feedbackCounts.great += 1;
        this.phase = 'start';
        this.currentRepMinKneeAngle = 180;
        this.currentRepValgusDetected = false;

        return {
          phase: this.phase,
          repsCompleted: this.repsCompleted,
          kneeAngle,
          hipAngle,
          postureScore: this.getRunningScore(),
          poseConfidence,
          isBodyVisible: true,
          feedback: {
            message: `Rep ${this.repsCompleted} complete`,
            detail: repNote,
            tone: repScore >= 82 ? 'positive' : 'warning',
          },
          repScore,
          repNote,
        };
      }
    }

    return {
      phase: this.phase,
      repsCompleted: this.repsCompleted,
      kneeAngle,
      hipAngle,
      postureScore: this.getRunningScore(),
      poseConfidence,
      isBodyVisible: true,
      feedback,
    };
  }

  /** Allows Demo Mode to append a simulated repetition cleanly */
  recordSimulatedRep(minKneeAngle = 94, score = 92, note = 'Controlled depth & alignment'): SquatAnalysisSnapshot {
    this.repsCompleted += 1;
    this.repRecords.push({
      repNumber: this.repsCompleted,
      minKneeAngle,
      score,
      note,
      timestampMs: Date.now(),
    });
    this.phase = 'start';
    return {
      phase: 'start',
      repsCompleted: this.repsCompleted,
      kneeAngle: 170,
      hipAngle: 172,
      postureScore: this.getRunningScore(),
      poseConfidence: 96,
      isBodyVisible: true,
      feedback: {
        message: `Rep ${this.repsCompleted} complete`,
        detail: note,
        tone: score >= 82 ? 'positive' : 'warning',
      },
      repScore: score,
      repNote: note,
    };
  }

  private scoreRep(minKneeAngle: number, valgus: boolean, durationMs: number): number {
    let score = 98;
    // Depth scoring
    if (minKneeAngle > 105) {
      score -= Math.min(20, Math.round((minKneeAngle - 105) * 0.9));
    } else if (minKneeAngle < 62) {
      score -= 4;
    }
    // Knee alignment penalty
    if (valgus) {
      score -= 10;
    }
    // Tempo check (too rushed < 1.1s)
    if (durationMs > 0 && durationMs < 1100) {
      score -= 6;
    }
    return Math.max(60, Math.min(99, score));
  }

  private noteForRep(minKneeAngle: number, valgus: boolean): string {
    if (valgus) return 'Keep knees aligned with toes';
    if (minKneeAngle > 110) return 'Move slightly lower next rep';
    if (minKneeAngle <= 98) return 'Full depth & steady balance';
    return 'Smooth, controlled tempo';
  }

  private getRunningScore(): number {
    if (this.repRecords.length === 0) return 90;
    const total = this.repRecords.reduce((sum, r) => sum + r.score, 0);
    return Math.round(total / this.repRecords.length);
  }
}
