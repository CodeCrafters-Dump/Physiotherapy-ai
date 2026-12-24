export type ExerciseCategory = 'Lower body' | 'Core' | 'Mobility';
export type ExerciseDifficulty = 'Beginner' | 'Intermediate';

export interface ExerciseStep {
  title: string;
  description: string;
}

export interface Exercise {
  id: string;
  name: string;
  shortName: string;
  category: ExerciseCategory;
  tags: string[];
  difficulty: ExerciseDifficulty;
  durationMinutes: number;
  defaultReps: number;
  targetArea: string;
  description: string;
  imageUrl: string;
  tips: string[];
  steps: ExerciseStep[];
  /** Whether full real-time MediaPipe pose tracking is implemented for this exercise */
  trackingSupported: boolean;
}

export interface SessionConfig {
  targetReps: number;
  restSeconds: number;
  feedbackLevel: 'Gentle' | 'Standard' | 'Detailed';
}
