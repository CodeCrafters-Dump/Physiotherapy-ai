import type { SessionRecord, UserProfileSettings } from '../../types/session';

const SESSIONS_KEY = 'kaivalya_sessions_v1';
const SETTINGS_KEY = 'kaivalya_settings_v1';

export const DEFAULT_SETTINGS: UserProfileSettings = {
  displayName: 'Alex Rivera',
  email: 'alex@kaivalya.app',
  dailyGoalSessions: 3,
  defaultTargetReps: 12,
  feedbackLevel: 'Standard',
  mirrorCamera: true,
  showSkeletonOverlay: true,
  voiceCuesEnabled: false,
};

/**
 * Repository interface so localStorage can be swapped cleanly with Supabase
 * or a future FastAPI backend without changing UI components.
 */
export interface SessionRepository {
  getAllSessions(): SessionRecord[];
  getSessionById(id: string): SessionRecord | undefined;
  saveSession(session: SessionRecord): SessionRecord;
  deleteSession(id: string): void;
  clearAllSessions(): void;
  getSettings(): UserProfileSettings;
  saveSettings(settings: UserProfileSettings): UserProfileSettings;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const localSessionRepository: SessionRepository = {
  getAllSessions(): SessionRecord[] {
    const items = safeParse<SessionRecord[]>(localStorage.getItem(SESSIONS_KEY), []);
    return items.sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  },

  getSessionById(id: string): SessionRecord | undefined {
    return this.getAllSessions().find((s) => s.id === id);
  },

  saveSession(session: SessionRecord): SessionRecord {
    const current = this.getAllSessions().filter((s) => s.id !== session.id);
    const updated = [session, ...current];
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
    return session;
  },

  deleteSession(id: string): void {
    const updated = this.getAllSessions().filter((s) => s.id !== id);
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
  },

  clearAllSessions(): void {
    localStorage.removeItem(SESSIONS_KEY);
  },

  getSettings(): UserProfileSettings {
    const saved = safeParse<Partial<UserProfileSettings>>(
      localStorage.getItem(SETTINGS_KEY),
      {}
    );
    return { ...DEFAULT_SETTINGS, ...saved };
  },

  saveSettings(settings: UserProfileSettings): UserProfileSettings {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return settings;
  },
};

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeStreakDays(sessions: SessionRecord[]): number {
  if (sessions.length === 0) return 0;
  const uniqueDays = new Set(
    sessions.map((s) => new Date(s.completedAt).toISOString().slice(0, 10))
  );
  let streak = 0;
  const cursor = new Date();
  // Allow streak to start from today or yesterday
  const todayKey = cursor.toISOString().slice(0, 10);
  if (!uniqueDays.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (uniqueDays.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
