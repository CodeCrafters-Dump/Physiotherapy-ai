export interface RepRecord {
  repNumber: number;
  minKneeAngle: number;
  score: number;
  note: string;
  timestampMs: number;
}

export interface SessionRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  completedAt: string; // ISO string
  durationSeconds: number;
  repsCompleted: number;
  targetReps: number;
  formScore: number; // 0-100
  feedbackSummary: string;
  highlights: string[];
  areasToWatch: string[];
  repBreakdown: RepRecord[];
  mode: 'camera' | 'demo';
}

export interface UserProfileSettings {
  displayName: string;
  email: string;
  dailyGoalSessions: number;
  defaultTargetReps: number;
  feedbackLevel: 'Gentle' | 'Standard' | 'Detailed';
  mirrorCamera: boolean;
  showSkeletonOverlay: boolean;
  voiceCuesEnabled: boolean;
}
