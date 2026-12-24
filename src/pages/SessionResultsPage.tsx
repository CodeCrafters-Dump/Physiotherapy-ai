import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { ScoreRing } from '../components/ui/ScoreRing';
import { useApp } from '../context/AppContext';
import { formatDuration } from '../services/storage/sessionRepository';

export const SessionResultsPage: React.FC = () => {
  const { sessionId } = useParams();
  const { getSessionById, sessions } = useApp();
  const session = getSessionById(sessionId) ?? sessions[0];

  if (!session) {
    return (
      <AppShell maxWidthClass="max-w-[960px]">
        <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <MaterialIcon name="fitness_center" className="text-display-md-mobile text-coral" />
          <h1 className="font-headline text-headline-md text-on-surface">No session found</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Complete a tracked Bodyweight Squat session to view your results summary.
          </p>
          <Link
            to="/exercises/squat"
            className="px-gutter-xl py-3 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary"
          >
            Start Squat session
          </Link>
        </div>
      </AppShell>
    );
  }

  const completedDate = new Date(session.completedAt).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <AppShell maxWidthClass="max-w-[1040px]">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm mb-2">
            <MaterialIcon name="check_circle" className="text-body-md" />
            Session saved locally
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            {session.exerciseName} results
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {completedDate} {session.mode === 'demo' ? '• Demo mode' : '• Live camera'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <Link
            to={`/exercises/${session.exerciseId}`}
            className="px-gutter-md py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg liquid-glass-secondary"
          >
            Repeat exercise
          </Link>
          <Link
            to="/progress"
            className="px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary"
          >
            View progress
          </Link>
        </div>
      </header>

      {/* Hero Summary Card */}
      <section className="bg-dark-surface/95 backdrop-blur-xl text-dark-on-surface rounded-xl p-gutter-lg md:p-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-center apple-enter">
        <div className="md:col-span-4 flex flex-col items-center justify-center gap-gutter-sm">
          <ScoreRing
            score={session.formScore}
            size={140}
            strokeWidth={10}
            trackColor="#282828"
            indicatorColor="#E34D32"
            labelClassName="font-mono text-display-md-mobile text-dark-on-surface tabular-nums"
          />
          <span className="font-label text-label-md text-dark-on-surface-muted">
            Average form score
          </span>
        </div>

        <div className="md:col-span-8 flex flex-col gap-gutter-md">
          <p className="font-body text-body-lg text-dark-on-surface text-pretty">
            {session.feedbackSummary}
          </p>
          <div className="grid grid-cols-3 gap-gutter-md">
            <div className="rounded-lg bg-dark-surface-elevated border border-outline/30 p-gutter-md">
              <span className="font-label text-label-sm text-dark-on-surface-muted block">
                Reps
              </span>
              <span className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                {session.repsCompleted}
                <span className="text-body-md text-dark-on-surface-muted">
                  /{session.targetReps}
                </span>
              </span>
            </div>
            <div className="rounded-lg bg-dark-surface-elevated border border-outline/30 p-gutter-md">
              <span className="font-label text-label-sm text-dark-on-surface-muted block">
                Duration
              </span>
              <span className="font-mono text-headline-sm text-dark-on-surface tabular-nums">
                {formatDuration(session.durationSeconds)}
              </span>
            </div>
            <div className="rounded-lg bg-dark-surface-elevated border border-outline/30 p-gutter-md">
              <span className="font-label text-label-sm text-dark-on-surface-muted block">
                Source
              </span>
              <span className="font-mono text-headline-sm text-blush capitalize">
                {session.mode}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights & Focus Areas */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch apple-enter apple-delay-1">
        <article className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-md apple-card">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-9 h-9 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <MaterialIcon name="thumb_up" className="text-title-md" />
            </span>
            <h2 className="font-title text-title-lg text-on-surface">What went well</h2>
          </div>
          <ul className="flex flex-col gap-gutter-sm">
            {session.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 font-body text-body-md text-on-surface">
                <MaterialIcon name="check_circle" className="text-success text-title-md mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-md apple-card">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
              <MaterialIcon name="tips_and_updates" className="text-title-md" />
            </span>
            <h2 className="font-title text-title-lg text-on-surface">Next session focus</h2>
          </div>
          <ul className="flex flex-col gap-gutter-sm">
            {session.areasToWatch.map((item) => (
              <li key={item} className="flex items-start gap-2 font-body text-body-md text-on-surface">
                <MaterialIcon name="arrow_forward" className="text-coral text-title-md mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* Rep-by-Rep Breakdown */}
      <section className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-md apple-enter apple-delay-2">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-on-surface">Rep-by-rep breakdown</h2>
          <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
            {session.repBreakdown.length} reps logged
          </span>
        </div>

        {session.repBreakdown.length === 0 ? (
          <p className="font-body text-body-md text-on-surface-variant">
            No completed repetitions were detected in this session.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="py-2.5 pr-4 font-label text-label-md text-on-surface-variant">Rep</th>
                  <th className="py-2.5 pr-4 font-label text-label-md text-on-surface-variant">
                    Min knee angle
                  </th>
                  <th className="py-2.5 pr-4 font-label text-label-md text-on-surface-variant">Score</th>
                  <th className="py-2.5 font-label text-label-md text-on-surface-variant">Note</th>
                </tr>
              </thead>
              <tbody>
                {session.repBreakdown.map((rep) => (
                  <tr key={rep.repNumber} className="border-b border-outline-variant/60 last:border-0">
                    <td className="py-3 pr-4 font-mono text-mono-md text-on-surface tabular-nums">
                      #{rep.repNumber}
                    </td>
                    <td className="py-3 pr-4 font-mono text-mono-md text-on-surface tabular-nums">
                      {rep.minKneeAngle}°
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full font-mono text-mono-md tabular-nums ${
                          rep.score >= 88
                            ? 'bg-success-container text-on-success-container'
                            : rep.score >= 78
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {rep.score}
                      </span>
                    </td>
                    <td className="py-3 font-body text-body-md text-on-surface-variant">
                      {rep.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <DisclaimerBanner />
        <Link to="/history" className="font-label text-label-lg text-primary hover:underline">
          Open full session history →
        </Link>
      </div>
    </AppShell>
  );
};
