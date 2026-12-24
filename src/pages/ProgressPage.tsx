import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { useApp } from '../context/AppContext';
import { computeStreakDays, formatDuration } from '../services/storage/sessionRepository';

export const ProgressPage: React.FC = () => {
  const { sessions } = useApp();

  const metrics = useMemo(() => {
    const totalSessions = sessions.length;
    const totalReps = sessions.reduce((sum, s) => sum + s.repsCompleted, 0);
    const totalDuration = sessions.reduce((sum, s) => sum + s.durationSeconds, 0);
    const avgScore =
      totalSessions > 0
        ? Math.round(sessions.reduce((sum, s) => sum + s.formScore, 0) / totalSessions)
        : 0;
    const bestScore =
      totalSessions > 0 ? Math.max(...sessions.map((s) => s.formScore)) : 0;
    const streak = computeStreakDays(sessions);

    // Last 7 days volume
    const daily = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().slice(0, 10);
      const daySessions = sessions.filter(
        (s) => new Date(s.completedAt).toISOString().slice(0, 10) === key
      );
      return {
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        reps: daySessions.reduce((sum, s) => sum + s.repsCompleted, 0),
        avg:
          daySessions.length > 0
            ? Math.round(
                daySessions.reduce((sum, s) => sum + s.formScore, 0) / daySessions.length
              )
            : 0,
      };
    });
    const maxDayReps = Math.max(12, ...daily.map((d) => d.reps));

    // Recent chronological score trend (up to 10)
    const trend = [...sessions].slice(0, 10).reverse();
    const chartPoints =
      trend.length >= 2
        ? trend
            .map((s, idx) => {
              const x = 24 + (idx / (trend.length - 1)) * 452;
              const y = 136 - ((Math.max(50, Math.min(100, s.formScore)) - 50) / 50) * 108;
              return { x, y, score: s.formScore, label: new Date(s.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
            })
        : [];

    return {
      totalSessions,
      totalReps,
      totalDuration,
      avgScore,
      bestScore,
      streak,
      daily,
      maxDayReps,
      chartPoints,
    };
  }, [sessions]);

  return (
    <AppShell>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Your progress
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Live stats computed from your locally saved Kaivalya sessions.
          </p>
        </div>
        <Link
          to="/exercises/squat"
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary self-start sm:self-auto"
        >
          <MaterialIcon name="play_arrow" className="text-title-md" />
          <span>New session</span>
        </Link>
      </header>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md apple-enter">
        {[
          { label: 'Total reps', value: String(metrics.totalReps), icon: 'repeat' },
          { label: 'Avg form score', value: metrics.avgScore > 0 ? `${metrics.avgScore}` : '—', icon: 'verified' },
          { label: 'Active streak', value: `${metrics.streak}d`, icon: 'local_fire_department' },
          { label: 'Time tracked', value: formatDuration(metrics.totalDuration), icon: 'schedule' },
        ].map((card) => (
          <article
            key={card.label}
            className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-sm apple-card"
          >
            <span className="w-9 h-9 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
              <MaterialIcon name={card.icon} className="text-title-md" />
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">{card.label}</span>
            <span className="font-mono text-mono-lg text-on-surface tabular-nums">
              {card.value}
            </span>
          </article>
        ))}
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch apple-enter apple-delay-1">
        {/* Form Score Trend */}
        <article className="lg:col-span-7 bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col justify-between gap-gutter-md apple-card">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Form score trend</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Last {Math.max(0, metrics.chartPoints.length)} sessions
              </p>
            </div>
            {metrics.bestScore > 0 && (
              <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-mono text-mono-md tabular-nums">
                Best {metrics.bestScore}
              </span>
            )}
          </div>

          {metrics.chartPoints.length >= 2 ? (
            <svg viewBox="0 0 500 160" className="w-full h-44" role="img" aria-label="Form score trend over sessions">
              <line x1="20" y1="136" x2="480" y2="136" stroke="#E6E3DC" strokeWidth="1" />
              <line x1="20" y1="82" x2="480" y2="82" stroke="#E6E3DC" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="20" y1="28" x2="480" y2="28" stroke="#E6E3DC" strokeWidth="1" strokeDasharray="4 4" />
              <polyline
                points={metrics.chartPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="#E34D32"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-chart-line"
              />
              {metrics.chartPoints.map((pt, idx) => (
                <circle
                  key={`${pt.label}-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === metrics.chartPoints.length - 1 ? 5.5 : 4}
                  fill={idx === metrics.chartPoints.length - 1 ? '#E34D32' : '#141414'}
                />
              ))}
            </svg>
          ) : (
            <div className="h-44 rounded-lg bg-surface-container-low/70 flex flex-col items-center justify-center gap-2 text-center px-4">
              <MaterialIcon name="show_chart" className="text-headline-sm text-on-surface-variant" />
              <p className="font-body text-body-md text-on-surface-variant">
                Complete at least 2 sessions to plot your form score trend.
              </p>
            </div>
          )}
        </article>

        {/* Weekly Reps Bar Chart */}
        <article className="lg:col-span-5 bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col justify-between gap-gutter-md apple-card">
          <div>
            <h2 className="font-title text-title-lg text-on-surface">7-day rep volume</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Consistency builds stronger movement habits
            </p>
          </div>
          <div className="grid grid-cols-7 gap-gutter-xs items-end h-44 pt-4">
            {metrics.daily.map((day) => {
              const h = day.reps > 0 ? Math.max(16, Math.round((day.reps / metrics.maxDayReps) * 100)) : 6;
              return (
                <div key={day.label} className="flex flex-col items-center justify-end gap-1.5 h-full">
                  <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                    {day.reps > 0 ? day.reps : ''}
                  </span>
                  <div
                    className={`w-full max-w-8 rounded-t-md ${day.reps > 0 ? 'bg-coral' : 'bg-surface-container'}`}
                    style={{ height: `${h}%` }}
                  />
                  <span className="font-label text-label-sm text-on-surface-variant">{day.label}</span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Dark Insight Banner */}
      <section className="bg-dark-surface text-dark-on-surface rounded-xl p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg apple-enter apple-delay-2">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-blush">Local analytics</span>
          <h2 className="font-headline text-headline-sm text-dark-on-surface">
            {metrics.totalSessions === 0
              ? 'Ready for your first tracked Squat session?'
              : `You’ve logged ${metrics.totalSessions} ${metrics.totalSessions === 1 ? 'session' : 'sessions'} so far.`}
          </h2>
          <p className="font-body text-body-md text-dark-on-surface-muted">
            All metrics are stored on your device via localStorage — ready for Supabase sync later.
          </p>
        </div>
        <Link
          to="/history"
          className="px-gutter-lg py-3 rounded-full bg-dark-surface-elevated border border-outline/50 text-dark-on-surface font-label text-label-lg liquid-glass-dark shrink-0"
        >
          Browse history
        </Link>
      </section>
    </AppShell>
  );
};
