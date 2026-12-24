import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { useApp } from '../context/AppContext';
import {
  computeStreakDays,
  formatDuration,
  getInitials,
} from '../services/storage/sessionRepository';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const HomeDashboardPage: React.FC = () => {
  const { sessions, settings } = useApp();

  const firstName = settings.displayName.split(/\s+/)[0] || 'there';
  const streak = computeStreakDays(sessions);
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const stats = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const todaySessions = sessions.filter(
      (s) => new Date(s.completedAt).toISOString().slice(0, 10) === todayKey
    );

    // Last 7 days bar chart data
    const days: { label: string; reps: number; isActive: boolean }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const reps = sessions
        .filter((s) => new Date(s.completedAt).toISOString().slice(0, 10) === key)
        .reduce((sum, s) => sum + s.repsCompleted, 0);
      days.push({
        label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        reps,
        isActive: reps > 0,
      });
    }
    const maxReps = Math.max(12, ...days.map((d) => d.reps));
    const weeklyReps = days.reduce((sum, d) => sum + d.reps, 0);

    const avgScore =
      sessions.length > 0
        ? Math.round(sessions.reduce((sum, s) => sum + s.formScore, 0) / sessions.length)
        : 0;

    // Trend line points from up to 6 most recent sessions (chronological)
    const trendSessions = [...sessions].slice(0, 6).reverse();
    const polylinePoints =
      trendSessions.length >= 2
        ? trendSessions
            .map((s, idx) => {
              const x = 16 + (idx / (trendSessions.length - 1)) * 244;
              const y = 92 - ((Math.max(50, Math.min(100, s.formScore)) - 50) / 50) * 68;
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ')
        : trendSessions.length === 1
          ? `16,${(92 - ((Math.max(50, Math.min(100, trendSessions[0].formScore)) - 50) / 50) * 68).toFixed(1)} 260,${(92 - ((Math.max(50, Math.min(100, trendSessions[0].formScore)) - 50) / 50) * 68).toFixed(1)}`
          : '';

    return {
      todayCount: todaySessions.length,
      days,
      maxReps,
      weeklyReps,
      avgScore,
      trendSessions,
      polylinePoints,
    };
  }, [sessions]);

  const goalPercent = Math.min(
    100,
    Math.round((stats.todayCount / Math.max(1, settings.dailyGoalSessions)) * 100)
  );
  const recentSessions = sessions.slice(0, 3);

  return (
    <AppShell maxWidthClass="max-w-[1100px]">
      {/* Header */}
      <header className="flex items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">{todayStr}</p>
        </div>
        <Link
          to="/settings"
          className="md:hidden w-10 h-10 rounded-full bg-dark-surface text-dark-on-surface flex items-center justify-center font-label text-label-md"
          aria-label="Profile and settings"
        >
          {getInitials(settings.displayName)}
        </Link>
      </header>

      {/* Top Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch apple-enter">
        <article className="lg:col-span-8 bg-dark-surface/95 backdrop-blur-xl text-dark-on-surface rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg apple-card">
          <div className="flex flex-col gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs self-start px-3 py-1 rounded-full bg-dark-surface-elevated text-dark-on-surface font-label text-label-md">
              <span className="w-2 h-2 rounded-full bg-coral" />
              Camera ready
            </span>
            <h2 className="font-headline text-headline-md text-dark-on-surface">Ready to move?</h2>
            <p className="font-body text-body-md text-dark-on-surface-muted max-w-md">
              Start a Bodyweight Squat session with live MediaPipe pose cues and automatic rep counting.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              <Link
                to="/exercises/squat"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg shrink-0 liquid-glass-primary"
              >
                <span>Start Squat session</span>
                <MaterialIcon name="arrow_forward" className="text-title-md" />
              </Link>
              <Link
                to="/exercises"
                className="inline-flex items-center justify-center px-gutter-md py-3 rounded-full bg-dark-surface-elevated text-dark-on-surface border border-outline/40 font-label text-label-lg liquid-glass-dark"
              >
                All exercises
              </Link>
            </div>
          </div>
          <div className="w-full sm:w-52 h-36 sm:h-40 rounded-lg overflow-hidden shrink-0 border border-dark-surface-elevated">
            <img
              src="https://lh3.googleusercontent.com/aida/ALJJyrCN50jlVhZpcJ8lBSObPEOMtWl3gCIkSfq60fpYIgYdJnjRktpR3HRNO2aJyv-e86Q9NgR_DCIarSeMN5Tx1toNYfmKI8RZoLM_fdjfKQq9zPa7tWgwkvmTwwP3WUNS70UwWACc4Ll2oNpO9qp9ss2LTnwKBwQN3Idj2d-iyZNu1sBk0nIIwPSaUBlHycs80utNhp57epQkpgYSPLqxuhDBg-5dPTwKkrXphY_BwrbHhzBY9xv-aEDp"
              alt="Preparing for a live camera-tracked home workout"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </article>

        <article className="lg:col-span-4 bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col justify-between gap-gutter-md apple-card">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Today’s goal</span>
            <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              {streak > 0 ? `${streak} day streak` : 'Day 1'}
            </span>
          </div>
          <div>
            <p className="font-headline text-headline-sm text-on-surface tabular-nums">
              {stats.todayCount} of {settings.dailyGoalSessions} sessions
            </p>
            <div className="w-full h-2.5 rounded-full bg-surface-container-low mt-gutter-sm overflow-hidden">
              <div
                className="h-full rounded-full bg-coral transition-all duration-300"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            {stats.todayCount >= settings.dailyGoalSessions
              ? 'Daily goal reached — nice work!'
              : 'Suggested next: Bodyweight Squat (4 min)'}
          </p>
        </article>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch apple-enter apple-delay-1">
        {/* Weekly Activity */}
        <article className="lg:col-span-7 bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col justify-between gap-gutter-md apple-card">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Weekly activity</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Completed reps (last 7 days)</p>
            </div>
            <span className="font-mono text-mono-md text-primary tabular-nums">
              {stats.weeklyReps} reps
            </span>
          </div>
          <div className="grid grid-cols-7 gap-gutter-sm items-end h-36 pt-gutter-md">
            {stats.days.map((day, idx) => {
              const heightPct = day.reps > 0 ? Math.max(18, Math.round((day.reps / stats.maxReps) * 100)) : 8;
              return (
                <div key={`${day.label}-${idx}`} className="flex flex-col items-center gap-gutter-xs h-full justify-end">
                  <div
                    className={`w-full max-w-8 rounded-t-md transition-all duration-300 ${
                      day.isActive ? 'bg-coral' : 'bg-surface-container'
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${day.reps} reps`}
                  />
                  <span
                    className={`font-label text-label-sm ${
                      day.isActive ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        {/* Form Trend */}
        <article className="lg:col-span-5 bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col justify-between gap-gutter-md apple-card">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Form trend</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Average posture score</p>
            </div>
            <span className="font-mono text-mono-md text-success tabular-nums">
              {stats.avgScore > 0 ? `${stats.avgScore} avg` : '—'}
            </span>
          </div>

          {stats.polylinePoints ? (
            <svg viewBox="0 0 280 110" className="w-full h-28" role="img" aria-label="Form score trend line chart">
              <line x1="12" y1="92" x2="268" y2="92" stroke="#E6E3DC" strokeWidth="1" />
              <line x1="12" y1="54" x2="268" y2="54" stroke="#E6E3DC" strokeWidth="1" strokeDasharray="3 3" />
              <polyline
                points={stats.polylinePoints}
                fill="none"
                stroke="#E34D32"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-chart-line"
              />
            </svg>
          ) : (
            <div className="h-28 rounded-lg bg-surface-container-low/70 flex items-center justify-center px-4 text-center">
              <p className="font-body text-body-sm text-on-surface-variant">
                Complete your first tracked session to see your form score trend.
              </p>
            </div>
          )}

          <Link to="/progress" className="font-label text-label-md text-primary hover:underline self-start">
            View detailed trends →
          </Link>
        </article>
      </section>

      {/* Recent Sessions */}
      <section className="flex flex-col gap-gutter-md apple-enter apple-delay-2">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-on-surface">Recent sessions</h2>
          <Link
            to="/history"
            className="px-3 py-1 rounded-full bg-surface-container-lowest/85 backdrop-blur-md border border-outline-variant/80 font-label text-label-lg text-primary hover:bg-surface-container-lowest transition-colors duration-state-change"
          >
            See all history
          </Link>
        </div>

        {recentSessions.length === 0 ? (
          <div className="bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h3 className="font-title text-title-md text-on-surface">No sessions saved yet</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Finish a Bodyweight Squat session (camera or demo mode) and it will appear here automatically.
              </p>
            </div>
            <Link
              to="/exercises/squat/setup"
              className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary shrink-0"
            >
              Launch camera check
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {recentSessions.map((session) => (
              <Link
                key={session.id}
                to={`/sessions/${session.id}`}
                className="bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-coral apple-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-on-surface truncate">
                    {session.exerciseName}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-mono text-mono-md tabular-nums ${
                      session.formScore >= 85
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-primary-container text-on-primary-container'
                    }`}
                  >
                    {session.formScore}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    {session.repsCompleted} reps • {formatDuration(session.durationSeconds)}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {new Date(session.completedAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                    {session.mode === 'demo' ? ' • Demo' : ''}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <p className="font-body text-body-sm text-on-surface-variant pt-gutter-sm">
        General movement feedback only. Not medical advice.
      </p>
    </AppShell>
  );
};
