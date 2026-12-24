import React, { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { useApp } from '../context/AppContext';

export const ProfileSettingsPage: React.FC = () => {
  const { settings, updateSettings, sessions, clearSessions } = useApp();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ settings, sessions }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kaivalya-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell maxWidthClass="max-w-[920px]">
      <header className="flex items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Profile & settings
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage your local profile, camera preferences, and saved data.
          </p>
        </div>
        {savedNotice && (
          <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            Saved
          </span>
        )}
      </header>

      {/* Profile */}
      <section className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-md apple-enter">
        <h2 className="font-title text-title-lg text-on-surface">Local profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Display name</span>
            <input
              type="text"
              value={settings.displayName}
              onChange={(e) => {
                updateSettings({ displayName: e.target.value });
                handleSave();
              }}
              className="px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-coral focus:ring-2 focus:ring-blush focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Email (local)</span>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => {
                updateSettings({ email: e.target.value });
                handleSave();
              }}
              className="px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-coral focus:ring-2 focus:ring-blush focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* Tracking & Goals */}
      <section className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-md apple-enter apple-delay-1">
        <h2 className="font-title text-title-lg text-on-surface">Tracking preferences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Daily goal</span>
            <select
              value={settings.dailyGoalSessions}
              onChange={(e) => {
                updateSettings({ dailyGoalSessions: Number(e.target.value) });
                handleSave();
              }}
              className="px-3 py-2.5 rounded-md bg-surface-container-low/80 border border-outline-variant text-body-md text-on-surface focus:border-coral focus:ring-2 focus:ring-blush"
            >
              <option value={1}>1 session / day</option>
              <option value={2}>2 sessions / day</option>
              <option value={3}>3 sessions / day</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Default reps</span>
            <select
              value={settings.defaultTargetReps}
              onChange={(e) => {
                updateSettings({ defaultTargetReps: Number(e.target.value) });
                handleSave();
              }}
              className="px-3 py-2.5 rounded-md bg-surface-container-low/80 border border-outline-variant text-body-md text-on-surface focus:border-coral focus:ring-2 focus:ring-blush"
            >
              <option value={8}>8 reps</option>
              <option value={10}>10 reps</option>
              <option value={12}>12 reps</option>
              <option value={15}>15 reps</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Feedback level</span>
            <select
              value={settings.feedbackLevel}
              onChange={(e) => {
                updateSettings({
                  feedbackLevel: e.target.value as 'Gentle' | 'Standard' | 'Detailed',
                });
                handleSave();
              }}
              className="px-3 py-2.5 rounded-md bg-surface-container-low/80 border border-outline-variant text-body-md text-on-surface focus:border-coral focus:ring-2 focus:ring-blush"
            >
              <option value="Gentle">Gentle</option>
              <option value="Standard">Standard</option>
              <option value="Detailed">Detailed</option>
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-gutter-sm pt-2 border-t border-outline-variant">
          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <div>
              <span className="font-label text-label-lg text-on-surface block">
                Mirror camera feed
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Flip horizontal view so left/right matches your reflection.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.mirrorCamera}
              onChange={(e) => {
                updateSettings({ mirrorCamera: e.target.checked });
                handleSave();
              }}
              className="w-5 h-5 rounded text-primary focus:ring-coral border-outline-variant"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <div>
              <span className="font-label text-label-lg text-on-surface block">
                Show pose skeleton overlay
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Draw MediaPipe landmarks, bones, and knee angle badge on live video.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.showSkeletonOverlay}
              onChange={(e) => {
                updateSettings({ showSkeletonOverlay: e.target.checked });
                handleSave();
              }}
              className="w-5 h-5 rounded text-primary focus:ring-coral border-outline-variant"
            />
          </label>
        </div>
      </section>

      {/* Privacy & Data */}
      <section className="bg-dark-surface text-dark-on-surface rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md apple-enter apple-delay-2">
        <div className="flex items-center gap-gutter-sm">
          <MaterialIcon name="shield" className="text-coral text-headline-sm" />
          <h2 className="font-title text-title-lg text-dark-on-surface">Privacy & local storage</h2>
        </div>
        <p className="font-body text-body-md text-dark-on-surface-muted max-w-prose">
          Kaivalya runs MediaPipe Pose directly in your browser. No video frames are recorded,
          uploaded, or sent to any server. Currently storing{' '}
          <strong className="text-dark-on-surface">{sessions.length}</strong>{' '}
          {sessions.length === 1 ? 'session' : 'sessions'} in{' '}
          <code className="font-mono text-blush">localStorage</code>.
        </p>
        <div className="flex flex-wrap items-center gap-gutter-sm pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded-full bg-dark-surface-elevated border border-outline/50 text-dark-on-surface font-label text-label-md liquid-glass-dark cursor-pointer"
          >
            <MaterialIcon name="download" className="text-title-md" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (sessions.length > 0 && window.confirm('Clear all locally saved sessions?')) {
                clearSessions();
              }
            }}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded-full bg-dark-surface-elevated border border-error/60 text-blush font-label text-label-md cursor-pointer hover:bg-error/20 transition-colors"
          >
            <MaterialIcon name="delete_sweep" className="text-title-md" />
            <span>Clear saved sessions</span>
          </button>
        </div>
      </section>

      <DisclaimerBanner />
    </AppShell>
  );
};
