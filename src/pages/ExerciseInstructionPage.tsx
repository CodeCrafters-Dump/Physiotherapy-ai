import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { useApp } from '../context/AppContext';
import { getExerciseById } from '../data/exercises';

export const ExerciseInstructionPage: React.FC = () => {
  const { exerciseId } = useParams();
  const navigate = useNavigate();
  const { settings } = useApp();
  const exercise = getExerciseById(exerciseId);

  const [targetReps, setTargetReps] = useState<number>(
    settings.defaultTargetReps || exercise.defaultReps
  );
  const [restSeconds, setRestSeconds] = useState<number>(45);
  const [feedbackLevel, setFeedbackLevel] = useState<'Gentle' | 'Standard' | 'Detailed'>(
    settings.feedbackLevel
  );
  const [showDemo, setShowDemo] = useState(false);

  const startCameraCheck = () => {
    navigate(`/exercises/${exercise.id}/setup`, {
      state: { targetReps, restSeconds, feedbackLevel },
    });
  };

  return (
    <div className="min-h-screen relative">
      <FluidBackdrop variant="light" />

      <header className="sticky top-0 z-30 border-b border-outline-variant/80 bg-surface-container-lowest/75 backdrop-blur-xl">
        <div className="max-w-[960px] mx-auto px-gutter-md md:px-gutter-xl py-4 flex items-center justify-between gap-gutter-md">
          <Link
            to="/exercises"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            <MaterialIcon name="arrow_back" className="text-title-md" />
            <span>Back to exercises</span>
          </Link>
          <span className="px-3 py-1 rounded-full bg-surface-container-low/80 border border-outline-variant font-label text-label-md text-on-surface">
            {exercise.category} • {exercise.difficulty}
          </span>
        </div>
      </header>

      <main className="max-w-[960px] mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Title */}
        <section className="flex flex-col gap-gutter-sm">
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
            {exercise.name}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
            {exercise.description}
          </p>
          <DisclaimerBanner
            text="General movement feedback only. Not medical advice. Stop if you feel pain or discomfort."
            className="self-start mt-1"
          />
          {!exercise.trackingSupported && (
            <div className="inline-flex items-center gap-gutter-xs self-start px-3.5 py-2 rounded-md bg-primary-container text-on-primary-container">
              <MaterialIcon name="construction" className="text-title-md" />
              <span className="font-body text-body-sm">
                Dedicated pose tracking for {exercise.shortName} is coming soon. Try{' '}
                <Link to="/exercises/squat" className="underline font-semibold">
                  Bodyweight Squat
                </Link>{' '}
                for the full live MediaPipe tracker.
              </span>
            </div>
          )}
        </section>

        {/* Sequence */}
        <section className="flex flex-col gap-gutter-md apple-enter">
          <h2 className="font-title text-title-lg text-on-surface">Movement sequence</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {exercise.steps.map((step, idx) => (
              <article
                key={step.title}
                className={`bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl p-gutter-lg flex flex-col items-center gap-gutter-md text-center apple-card ${
                  idx === 1 ? 'border-2 border-coral' : 'border border-outline-variant/80'
                }`}
              >
                <div className="w-full h-36 rounded-lg bg-surface-container-low/80 flex items-center justify-center">
                  <svg viewBox="0 0 120 100" className="w-28 h-24" aria-hidden="true">
                    {idx === 0 && (
                      <>
                        <circle cx="60" cy="18" r="6" fill="#141414" />
                        <line x1="60" y1="24" x2="60" y2="54" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
                        <line x1="60" y1="54" x2="52" y2="86" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
                        <line x1="60" y1="54" x2="68" y2="86" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
                        <circle cx="60" cy="54" r="4.5" fill="#E34D32" />
                      </>
                    )}
                    {idx === 1 && (
                      <>
                        <circle cx="58" cy="30" r="6" fill="#141414" />
                        <polyline points="58,36 48,58 72,64 60,86" fill="none" stroke="#141414" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="72" cy="64" r="5" fill="#E34D32" />
                      </>
                    )}
                    {idx === 2 && (
                      <>
                        <circle cx="60" cy="18" r="6" fill="#141414" />
                        <line x1="60" y1="24" x2="60" y2="54" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
                        <line x1="60" y1="54" x2="52" y2="86" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
                        <line x1="60" y1="54" x2="68" y2="86" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
                        <path d="M40 50 L40 26 M35 32 L40 26 L45 32" fill="none" stroke="#E34D32" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </>
                    )}
                  </svg>
                </div>
                <span className="font-title text-title-md text-on-surface">{step.title}</span>
                <p className="font-body text-body-sm text-on-surface-variant">{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Tips & Settings */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch apple-enter apple-delay-1">
          <article className="md:col-span-5 bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-md apple-card">
            <h2 className="font-title text-title-lg text-on-surface">Form tips</h2>
            <ul className="flex flex-col gap-gutter-sm">
              {exercise.tips.map((tip) => (
                <li key={tip} className="flex items-center gap-gutter-sm font-body text-body-md text-on-surface">
                  <MaterialIcon name="check_circle" className="text-success" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="md:col-span-7 bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-md apple-card">
            <h2 className="font-title text-title-lg text-on-surface">Session settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">Target reps</span>
                <select
                  value={targetReps}
                  onChange={(e) => setTargetReps(Number(e.target.value))}
                  className="rounded-md bg-surface-container-low/80 border border-outline-variant px-3 py-2.5 font-body text-body-md text-on-surface focus:border-coral focus:ring-2 focus:ring-blush"
                >
                  <option value={8}>8 reps</option>
                  <option value={10}>10 reps</option>
                  <option value={12}>12 reps</option>
                  <option value={15}>15 reps</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">Rest time</span>
                <select
                  value={restSeconds}
                  onChange={(e) => setRestSeconds(Number(e.target.value))}
                  className="rounded-md bg-surface-container-low/80 border border-outline-variant px-3 py-2.5 font-body text-body-md text-on-surface focus:border-coral focus:ring-2 focus:ring-blush"
                >
                  <option value={30}>30 sec</option>
                  <option value={45}>45 sec</option>
                  <option value={60}>60 sec</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">Feedback level</span>
                <select
                  value={feedbackLevel}
                  onChange={(e) =>
                    setFeedbackLevel(e.target.value as 'Gentle' | 'Standard' | 'Detailed')
                  }
                  className="rounded-md bg-surface-container-low/80 border border-outline-variant px-3 py-2.5 font-body text-body-md text-on-surface focus:border-coral focus:ring-2 focus:ring-blush"
                >
                  <option value="Gentle">Gentle</option>
                  <option value="Standard">Standard</option>
                  <option value="Detailed">Detailed</option>
                </select>
              </label>
            </div>
          </article>
        </section>

        {/* Actions */}
        <section className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm apple-enter apple-delay-2">
          <button
            type="button"
            onClick={startCameraCheck}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary cursor-pointer"
          >
            <MaterialIcon name="videocam" className="text-title-md" />
            <span>Start camera check</span>
          </button>
          <button
            type="button"
            onClick={() => setShowDemo(true)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg cursor-pointer liquid-glass-secondary"
          >
            <MaterialIcon name="play_circle" className="text-title-md" />
            <span>Watch demo</span>
          </button>
        </section>
      </main>

      {showDemo && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/75 backdrop-blur-sm flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant max-w-md w-full p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-lg text-on-surface">{exercise.shortName} demo</h3>
              <button
                type="button"
                onClick={() => setShowDemo(false)}
                aria-label="Close demo"
                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface cursor-pointer"
              >
                <MaterialIcon name="close" />
              </button>
            </div>
            <div className="relative rounded-lg overflow-hidden bg-dark-surface h-48">
              <img
                src={exercise.imageUrl}
                alt={exercise.name}
                className="w-full h-full object-cover object-center"
              />
              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-dark-surface/85 backdrop-blur-md font-body text-body-sm text-dark-on-surface">
                Controlled tempo: 2s down, 1s up
              </span>
            </div>
            <button
              type="button"
              onClick={startCameraCheck}
              className="w-full py-3 rounded-full bg-primary text-on-primary text-center font-label text-label-lg liquid-glass-primary cursor-pointer"
            >
              Continue to camera check
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
