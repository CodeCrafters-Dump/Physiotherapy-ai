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
import step1Img from '../assets/step-1.jpg';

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
      (s) => new Date(s.completedAt).toISOString().slice(0, 10) === todayKey,
    );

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

    const trendSessions = [...sessions].slice(0, 6).reverse();
    const polylinePoints =
      trendSessions.length >= 2
        ? trendSessions
            .map((s, idx) => {
              const x = 16 + (idx / (trendSessions.length - 1)) * 244;
              const y = 90 - ((Math.max(50, Math.min(100, s.formScore)) - 50) / 50) * 66;
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ')
        : trendSessions.length === 1
          ? `16,${(90 - ((Math.max(50, Math.min(100, trendSessions[0].formScore)) - 50) / 50) * 66).toFixed(1)} 260,${(90 - ((Math.max(50, Math.min(100, trendSessions[0].formScore)) - 50) / 50) * 66).toFixed(1)}`
          : '';

    const areaPath =
      trendSessions.length >= 2
        ? `M 16,92 L ${polylinePoints.replace(/ /g, ' L ')} L 260,92 Z`
        : '';

    return {
      todayCount: todaySessions.length,
      days,
      maxReps,
      weeklyReps,
      avgScore,
      polylinePoints,
      areaPath,
    };
  }, [sessions]);

  const goalPercent = Math.min(
    100,
    Math.round((stats.todayCount / Math.max(1, settings.dailyGoalSessions)) * 100),
  );
  const recentSessions = sessions.slice(0, 4);
  const isCameraCalibrated = (() => {
    try {
      return sessionStorage.getItem('kaivalya_camera_calibrated') === 'true';
    } catch {
      return false;
    }
  })();

  return (
    <AppShell maxWidthClass="max-w-[1120px]">
      {/* Signature Editorial Header */}
      <header className="flex items-end justify-between gap-4 pb-3.5 border-b border-ink/10 apple-enter">
        <div className="flex flex-col gap-0.5">
          <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-coral">
            <span className="w-1.5 h-1.5 rounded-full bg-coral" />
            {todayStr}
          </span>
          <h1 className="text-[38px] sm:text-[46px] md:text-[52px] leading-[0.95] tracking-[-0.02em] text-on-surface flex flex-wrap items-baseline gap-x-2">
            <span className="font-serif italic font-normal">{getGreeting()},</span>
            <span className="font-script not-italic font-normal text-[50px] sm:text-[62px] md:text-[68px] leading-[0.82] bg-gradient-to-r from-[#FF7B39] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent pr-2">
              {firstName}.
            </span>
          </h1>
        </div>

        <Link
          to="/settings"
          className="md:hidden w-9 h-9 rounded-full bg-gradient-to-br from-[#FF8E52] to-[#C8375B] text-white flex items-center justify-center font-label text-[11.5px] font-bold shrink-0 shadow-sm"
          aria-label="Profile and settings"
        >
          {getInitials(settings.displayName)}
        </Link>

        <Link
          to="/exercises/squat"
          className="hidden sm:inline-flex editorial-link text-on-surface hover:text-coral shrink-0 mb-0.5"
        >
          <span className="font-serif italic text-[19px] leading-none">Start a session</span>
          <MaterialIcon name="arrow_forward" className="text-[16px] text-coral" />
        </Link>
      </header>

      {/* Primary Hero Row — Editorial Photography Feature + Living Tinted Daily Rhythm */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch apple-enter apple-delay-1">
        {/* Left: Luminous Full-Bleed Photography Card */}
        <article className="lg:col-span-8 group relative rounded-[26px] overflow-hidden min-h-[210px] sm:min-h-[228px] flex flex-col justify-end border border-white/75 shadow-[0_20px_48px_-22px_rgba(227,77,50,0.28)]">
          <img
            src={step1Img}
            alt="Minimalist sunlit home studio prepared for posture tracking"
            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#18110F]/84 via-[#18110F]/34 to-transparent"
          />

          <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-3">
            {/* Quiet Editorial Two-Step Hairline Progression (zero boxes/pills) */}
            <div className="flex items-center gap-3 self-start">
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-300 ${
                  isCameraCalibrated ? 'text-[#7BE6A8]' : 'text-white'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isCameraCalibrated
                      ? 'bg-[#54D38A]'
                      : 'bg-[#FF8E52] shadow-[0_0_8px_#FF8E52]'
                  }`}
                />
                01 Check camera
              </span>

              <span className="relative w-8 sm:w-12 h-px bg-white/25 overflow-hidden">
                <span
                  className={`absolute inset-y-0 left-0 bg-gradient-to-r from-[#54D38A] to-[#FF8E52] transition-all duration-500 ${
                    isCameraCalibrated ? 'w-full' : 'w-0'
                  }`}
                />
              </span>

              <span
                className={`font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-300 ${
                  isCameraCalibrated ? 'text-white' : 'text-white/45'
                }`}
              >
                02 Begin
              </span>
            </div>

            <div className="flex flex-col gap-0.5 max-w-[460px]">
              <h2 className="font-serif italic text-[32px] sm:text-[38px] leading-[0.98] text-white">
                {isCameraCalibrated ? 'Ready to move?' : 'First, check your frame.'}
              </h2>
              <p className="font-body text-[13px] leading-[1.5] text-white/80">
                {isCameraCalibrated
                  ? 'Your camera is calibrated — start a calm, guided session anytime.'
                  : 'Verify lighting and full-body visibility once before any guided exercise.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-0.5">
              <Link
                to={isCameraCalibrated ? '/exercises/squat' : '/exercises/squat/setup'}
                className="group/btn inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#1A1412] font-label text-[12.5px] font-semibold shadow-sm hover:bg-[#FFF5EE] transition-all duration-200"
              >
                <span>{isCameraCalibrated ? 'Start session' : 'Calibrate camera'}</span>
                <MaterialIcon
                  name="arrow_forward"
                  className="text-[14px] text-coral transition-transform duration-200 group-hover/btn:translate-x-0.5"
                />
              </Link>
              <Link
                to={isCameraCalibrated ? '/exercises/squat/setup' : '/exercises'}
                className="inline-flex items-center gap-1.5 font-label text-[12.5px] font-medium text-white/88 hover:text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors"
              >
                {isCameraCalibrated ? 'Recalibrate' : 'Browse library'}
              </Link>
            </div>
          </div>
        </article>

        {/* Right: Living Chromatic Tinted Daily Rhythm Card */}
        <article className="lg:col-span-4 kaivalya-tinted-card relative overflow-hidden rounded-[26px] backdrop-blur-2xl p-5 flex flex-col justify-between gap-3">
          {/* Soft warm corner radial illumination */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 -right-14 w-36 h-36 rounded-full bg-gradient-to-bl from-[#FF9A5A]/22 to-transparent blur-2xl"
          />
          <div className="relative z-10 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
              Today’s rhythm
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FBE8DF] dark:bg-[#E34D32]/20 font-mono text-[10.5px] font-semibold text-[#C83A21] dark:text-[#FF9A66]">
              {streak > 0 ? `${streak}d streak` : 'Day 1'}
            </span>
          </div>

          <div className="relative z-10 flex flex-col gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif italic text-[46px] leading-none text-on-surface tabular-nums">
                {stats.todayCount}
              </span>
              <span className="font-serif italic text-[22px] leading-none text-on-surface-variant/75">
                / {settings.dailyGoalSessions}
              </span>
              <span className="font-body text-[12.5px] text-on-surface-variant ml-1">
                sessions
              </span>
            </div>
            <div className="w-full h-[4px] rounded-full bg-[#EAE2D8] dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF8E52] to-[#C8375B] transition-all duration-500 ease-out"
                style={{ width: `${Math.max(goalPercent, stats.todayCount === 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>

          <div className="relative z-10 pt-3 border-t border-[#E6DCD2] dark:border-white/10 grid grid-cols-2 gap-3">
            <div className="flex flex-col">
              <span className="font-serif italic text-[26px] leading-none text-on-surface tabular-nums">
                {stats.weeklyReps}
              </span>
              <span className="font-body text-[11px] text-on-surface-variant mt-0.5">
                Reps this week
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif italic text-[26px] leading-none text-on-surface tabular-nums">
                {stats.avgScore > 0 ? `${stats.avgScore}` : '—'}
              </span>
              <span className="font-body text-[11px] text-on-surface-variant mt-0.5">
                Avg form score
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* Insights Row — Living Chromatic Tinted Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch apple-enter apple-delay-2">
        {/* Weekly Activity */}
        <article className="lg:col-span-7 kaivalya-tinted-card kaivalya-tinted-card--alt relative overflow-hidden rounded-[26px] backdrop-blur-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="font-serif italic text-[25px] leading-tight text-on-surface">
                Weekly activity
              </h2>
              <p className="font-body text-[12px] text-on-surface-variant">
                Completed reps over the past 7 days
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FBE8DF] dark:bg-[#E34D32]/20 font-mono text-[11px] font-semibold text-[#C83A21] dark:text-[#FF9A66] tabular-nums">
              {stats.weeklyReps} reps
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-20 pt-1">
            {stats.days.map((day, idx) => {
              const heightPct =
                day.reps > 0 ? Math.max(22, Math.round((day.reps / stats.maxReps) * 100)) : 14;
              return (
                <div
                  key={`${day.label}-${idx}`}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <div className="w-full max-w-[26px] flex-1 flex items-end justify-center">
                    <div
                      className={`w-full rounded-full transition-all duration-500 ${
                        day.isActive
                          ? 'bg-gradient-to-t from-[#E34D32] to-[#FF9A62] shadow-[0_4px_12px_-4px_rgba(227,77,50,0.45)]'
                          : 'bg-[#E8DFD5] dark:bg-white/10'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.reps} reps`}
                    />
                  </div>
                  <span
                    className={`font-mono text-[10.5px] ${
                      day.isActive ? 'text-on-surface font-semibold' : 'text-on-surface-variant/80'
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
        <article className="lg:col-span-5 kaivalya-tinted-card kaivalya-tinted-card--deep relative overflow-hidden rounded-[26px] backdrop-blur-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="font-serif italic text-[25px] leading-tight text-on-surface">
                Form trend
              </h2>
              <p className="font-body text-[12px] text-on-surface-variant">
                Posture score progression
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FBE8DF] dark:bg-[#E34D32]/20 font-mono text-[11px] font-semibold text-[#C83A21] dark:text-[#FF9A66] tabular-nums">
              {stats.avgScore > 0 ? `${stats.avgScore} avg` : '—'}
            </span>
          </div>

          {stats.polylinePoints ? (
            <svg
              viewBox="0 0 280 86"
              className="w-full h-20"
              role="img"
              aria-label="Form score trend line chart"
            >
              <defs>
                <linearGradient id="trendAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E34D32" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#E34D32" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line
                x1="12"
                y1="78"
                x2="268"
                y2="78"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              {stats.areaPath && <path d={stats.areaPath} fill="url(#trendAreaFill)" />}
              <polyline
                points={stats.polylinePoints}
                fill="none"
                stroke="#E34D32"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-chart-line"
              />
            </svg>
          ) : (
            <div className="px-3.5 py-2.5 rounded-2xl bg-[#F4ECE3]/75 dark:bg-white/[0.05] border border-[#E6DCD2]/70 dark:border-white/10 flex flex-col gap-0.5">
              <p className="font-serif italic text-[18px] leading-snug text-on-surface">
                Your curve begins after session one.
              </p>
              <p className="font-body text-[11.5px] text-on-surface-variant">
                Complete a tracked set to chart your posture consistency.
              </p>
            </div>
          )}

          <Link
            to="/progress"
            className="editorial-link text-on-surface hover:text-coral self-start"
          >
            <span className="font-label text-[12px] font-medium">View trends</span>
            <MaterialIcon name="arrow_forward" className="text-[13.5px] text-coral" />
          </Link>
        </article>
      </section>

      {/* Recent Sessions — Compact Living Tinted Ledger */}
      <section className="flex flex-col gap-2.5 apple-enter apple-delay-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif italic text-[26px] leading-none text-on-surface">
            Recent sessions
          </h2>
          <Link
            to="/history"
            className="editorial-link text-on-surface-variant hover:text-on-surface"
          >
            <span className="font-label text-[12px] font-medium">All history</span>
            <MaterialIcon name="arrow_forward" className="text-[13.5px] text-coral" />
          </Link>
        </div>

        {recentSessions.length === 0 ? (
          <div className="kaivalya-tinted-card rounded-[22px] backdrop-blur-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <p className="font-serif italic text-[21px] leading-snug text-on-surface">
                No sessions saved yet.
              </p>
              <p className="font-body text-[12.5px] text-on-surface-variant">
                Finish a Bodyweight Squat session in camera or demo mode — it will appear here automatically.
              </p>
            </div>
            <Link
              to="/exercises/squat/setup"
              className="group inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full liquid-glass-primary shrink-0 self-start sm:self-auto"
            >
              <span className="font-label text-[12.5px] font-semibold">Launch camera check</span>
              <MaterialIcon
                name="arrow_forward"
                className="text-[14px] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        ) : (
          <div className="kaivalya-tinted-card rounded-[22px] backdrop-blur-2xl px-5 divide-y divide-[#D9B8AE]/45 dark:divide-white/10">
            {recentSessions.map((session) => (
              <Link
                key={session.id}
                to={`/sessions/${session.id}`}
                className="group py-3 flex items-center justify-between gap-4 hover:bg-white/25 transition-colors px-3 -mx-3 rounded-xl"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-serif italic text-[21px] leading-tight text-on-surface group-hover:text-coral transition-colors truncate">
                    {session.exerciseName}
                  </span>
                  <span className="font-body text-[11.5px] text-on-surface-variant mt-0.5">
                    {session.repsCompleted} reps · {formatDuration(session.durationSeconds)} ·{' '}
                    {new Date(session.completedAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                    {session.mode === 'demo' ? ' · Demo' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-3.5 shrink-0">
                  <span className="font-mono text-[12.5px] font-semibold text-on-surface tabular-nums">
                    {session.formScore}
                  </span>
                  <MaterialIcon
                    name="arrow_forward"
                    className="text-[15px] text-coral transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <p className="font-body text-[11px] text-on-surface-variant/75">
        General movement feedback only. Not medical advice.
      </p>
    </AppShell>
  );
};
