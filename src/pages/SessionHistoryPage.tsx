import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { useApp } from '../context/AppContext';
import { formatDuration } from '../services/storage/sessionRepository';

export const SessionHistoryPage: React.FC = () => {
  const { sessions, deleteSession } = useApp();
  const [filterMode, setFilterMode] = useState<'all' | 'camera' | 'demo'>('all');

  const filtered = useMemo(() => {
    if (filterMode === 'all') return sessions;
    return sessions.filter((s) => s.mode === filterMode);
  }, [sessions, filterMode]);

  return (
    <AppShell>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Session history
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Every completed session saved in your browser.
          </p>
        </div>

        <div className="flex items-center gap-gutter-xs" role="group" aria-label="Filter sessions">
          {(['all', 'camera', 'demo'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFilterMode(m)}
              className={
                filterMode === m
                  ? 'px-gutter-md py-2 rounded-full bg-dark-surface text-dark-on-surface font-label text-label-md capitalize cursor-pointer'
                  : 'px-gutter-md py-2 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md capitalize cursor-pointer'
              }
            >
              {m}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 ? (
        <section className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-xl text-center flex flex-col items-center gap-gutter-md apple-enter">
          <span className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
            <MaterialIcon name="calendar_month" />
          </span>
          <h2 className="font-title text-title-lg text-on-surface">No sessions yet</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Start a Bodyweight Squat session using your camera or Demo mode to build your movement log.
          </p>
          <Link
            to="/exercises/squat"
            className="px-gutter-xl py-3 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary"
          >
            Start Squat session
          </Link>
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-md apple-enter">
          {filtered.map((session) => (
            <article
              key={session.id}
              className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md hover:border-coral apple-card"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/sessions/${session.id}`}
                    className="font-title text-title-lg text-on-surface hover:text-primary transition-colors"
                  >
                    {session.exerciseName}
                  </Link>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant capitalize">
                    {session.mode}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {new Date(session.completedAt).toLocaleString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
                <p className="font-body text-body-sm text-on-surface truncate">
                  {session.feedbackSummary}
                </p>
              </div>

              <div className="flex items-center gap-gutter-md shrink-0">
                <div className="text-right">
                  <span className="font-mono text-mono-md text-on-surface block tabular-nums">
                    {session.repsCompleted}/{session.targetReps} reps
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {formatDuration(session.durationSeconds)}
                  </span>
                </div>

                <span
                  className={`px-3 py-1.5 rounded-full font-mono text-mono-md tabular-nums ${
                    session.formScore >= 85
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-primary-container text-on-primary-container'
                  }`}
                >
                  {session.formScore}
                </span>

                <Link
                  to={`/sessions/${session.id}`}
                  className="px-3.5 py-2 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container transition-colors"
                >
                  View
                </Link>

                <button
                  type="button"
                  onClick={() => deleteSession(session.id)}
                  aria-label="Delete session"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-surface-container-low cursor-pointer transition-colors"
                >
                  <MaterialIcon name="delete" className="text-title-md" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </AppShell>
  );
};
