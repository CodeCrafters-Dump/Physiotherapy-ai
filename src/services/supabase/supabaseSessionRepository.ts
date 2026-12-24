import { supabase } from './client';
import type { RepRecord, SessionRecord, UserProfileSettings } from '../../types/session';

interface ProfileRow {
  id: string;
  display_name: string;
  email: string;
  daily_goal_sessions: number;
  default_target_reps: number;
  feedback_level: 'Gentle' | 'Standard' | 'Detailed';
  mirror_camera: boolean;
  show_skeleton_overlay: boolean;
  voice_cues_enabled: boolean;
}

interface RepRecordRow {
  rep_number: number;
  min_knee_angle: number;
  score: number;
  note: string;
  timestamp_ms: number;
}

interface SessionRow {
  id: string;
  user_id: string;
  exercise_id: string;
  exercise_name: string;
  mode: 'camera' | 'demo';
  reps_completed: number;
  target_reps: number;
  form_score: number;
  duration_seconds: number;
  feedback_summary: string;
  highlights: string[] | null;
  areas_to_watch: string[] | null;
  completed_at: string;
  rep_records?: RepRecordRow[] | null;
}

function mapProfileRow(row: ProfileRow): UserProfileSettings {
  return {
    displayName: row.display_name,
    email: row.email,
    dailyGoalSessions: row.daily_goal_sessions,
    defaultTargetReps: row.default_target_reps,
    feedbackLevel: row.feedback_level,
    mirrorCamera: row.mirror_camera,
    showSkeletonOverlay: row.show_skeleton_overlay,
    voiceCuesEnabled: row.voice_cues_enabled,
  };
}

function mapSessionRow(row: SessionRow): SessionRecord {
  const repBreakdown: RepRecord[] = (row.rep_records ?? [])
    .slice()
    .sort((a, b) => a.rep_number - b.rep_number)
    .map((r) => ({
      repNumber: r.rep_number,
      minKneeAngle: Number(r.min_knee_angle),
      score: r.score,
      note: r.note,
      timestampMs: Number(r.timestamp_ms),
    }));

  return {
    id: row.id,
    exerciseId: row.exercise_id,
    exerciseName: row.exercise_name,
    completedAt: row.completed_at,
    durationSeconds: row.duration_seconds,
    repsCompleted: row.reps_completed,
    targetReps: row.target_reps,
    formScore: row.form_score,
    feedbackSummary: row.feedback_summary,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    areasToWatch: Array.isArray(row.areas_to_watch) ? row.areas_to_watch : [],
    repBreakdown,
    mode: row.mode,
  };
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export async function ensureUserProfile(
  userId: string,
  defaults: Partial<UserProfileSettings>,
): Promise<UserProfileSettings | null> {
  if (!supabase) return null;

  const { data: existing, error: fetchError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (fetchError) {
    console.error('Failed to fetch profile:', fetchError.message);
    return null;
  }

  if (existing) {
    return mapProfileRow(existing as ProfileRow);
  }

  const insertPayload = {
    id: userId,
    display_name: defaults.displayName || 'Guest Mover',
    email: defaults.email || '',
    daily_goal_sessions: defaults.dailyGoalSessions ?? 1,
    default_target_reps: defaults.defaultTargetReps ?? 12,
    feedback_level: defaults.feedbackLevel ?? 'Standard',
    mirror_camera: defaults.mirrorCamera ?? true,
    show_skeleton_overlay: defaults.showSkeletonOverlay ?? true,
    voice_cues_enabled: defaults.voiceCuesEnabled ?? false,
  };

  const { data: created, error: insertError } = await supabase
    .from('profiles')
    .upsert(insertPayload, { onConflict: 'id' })
    .select('*')
    .single();

  if (insertError) {
    console.error('Failed to create profile:', insertError.message);
    return null;
  }

  return mapProfileRow(created as ProfileRow);
}

export async function updateUserProfile(
  userId: string,
  settings: UserProfileSettings,
): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase
    .from('profiles')
    .update({
      display_name: settings.displayName,
      email: settings.email,
      daily_goal_sessions: settings.dailyGoalSessions,
      default_target_reps: settings.defaultTargetReps,
      feedback_level: settings.feedbackLevel,
      mirror_camera: settings.mirrorCamera,
      show_skeleton_overlay: settings.showSkeletonOverlay,
      voice_cues_enabled: settings.voiceCuesEnabled,
    })
    .eq('id', userId);

  if (error) {
    console.error('Failed to update profile:', error.message);
  }
}

export async function fetchUserSessions(userId: string): Promise<SessionRecord[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('sessions')
    .select('*, rep_records(rep_number, min_knee_angle, score, note, timestamp_ms)')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false });

  if (error) {
    console.error('Failed to fetch sessions:', error.message);
    return [];
  }

  return (data as SessionRow[]).map(mapSessionRow);
}

export async function saveUserSession(
  userId: string,
  session: SessionRecord,
): Promise<SessionRecord | null> {
  if (!supabase) return null;

  const payload = {
    ...(isUuid(session.id) ? { id: session.id } : {}),
    user_id: userId,
    exercise_id: session.exerciseId,
    exercise_name: session.exerciseName,
    mode: session.mode,
    reps_completed: session.repsCompleted,
    target_reps: session.targetReps,
    form_score: session.formScore,
    duration_seconds: session.durationSeconds,
    feedback_summary: session.feedbackSummary,
    highlights: session.highlights,
    areas_to_watch: session.areasToWatch,
    completed_at: session.completedAt,
  };

  const { data: insertedSession, error: sessionError } = await supabase
    .from('sessions')
    .insert(payload)
    .select('*')
    .single();

  if (sessionError || !insertedSession) {
    console.error('Failed to save session:', sessionError?.message);
    return null;
  }

  const savedId = (insertedSession as SessionRow).id;

  if (session.repBreakdown.length > 0) {
    const repRows = session.repBreakdown.map((r) => ({
      session_id: savedId,
      user_id: userId,
      rep_number: r.repNumber,
      min_knee_angle: r.minKneeAngle,
      score: r.score,
      note: r.note,
      timestamp_ms: Math.max(0, Math.round(r.timestampMs)),
    }));

    const { error: repsError } = await supabase.from('rep_records').insert(repRows);
    if (repsError) {
      console.error('Failed to save rep records:', repsError.message);
    }
  }

  return {
    ...session,
    id: savedId,
  };
}

export async function deleteUserSession(userId: string, sessionId: string): Promise<void> {
  if (!supabase || !isUuid(sessionId)) return;

  const { error } = await supabase
    .from('sessions')
    .delete()
    .eq('id', sessionId)
    .eq('user_id', userId);

  if (error) {
    console.error('Failed to delete session:', error.message);
  }
}

export async function clearUserSessions(userId: string): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from('sessions').delete().eq('user_id', userId);

  if (error) {
    console.error('Failed to clear sessions:', error.message);
  }
}
