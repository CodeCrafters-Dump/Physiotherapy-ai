import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import { EXERCISES } from '../data/exercises';
import type { Exercise } from '../types/exercise';

const FILTER_OPTIONS = ['All', 'Lower body', 'Core', 'Mobility', 'Beginner'];

export const ExerciseLibraryPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [selected, setSelected] = useState<Exercise>(EXERCISES[0]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      const matchCat = activeFilter === 'All' || ex.tags.includes(activeFilter);
      const matchSearch =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.targetArea.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [search, activeFilter]);

  return (
    <AppShell>
      <header className="flex flex-col gap-gutter-md">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Find your next movement.
        </h1>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="relative w-full lg:max-w-sm">
            <MaterialIcon
              name="search"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercises..."
              aria-label="Search exercises"
              className="w-full pl-11 pr-gutter-md py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-coral focus:ring-2 focus:ring-blush focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Filter by category">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setActiveFilter(opt)}
                className={
                  activeFilter === opt
                    ? 'px-gutter-md py-2 rounded-full bg-dark-surface text-dark-on-surface font-label text-label-lg cursor-pointer transition-colors duration-state-change'
                    : 'px-gutter-md py-2 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-lg cursor-pointer transition-colors duration-state-change'
                }
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
          {filtered.map((ex) => {
            const isSelected = selected.id === ex.id;
            return (
              <article
                key={ex.id}
                onClick={() => setSelected(ex)}
                className={`bg-surface-container-lowest/75 backdrop-blur-xl rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md cursor-pointer transition-transform duration-card-lift hover:-translate-y-0.5 ${
                  isSelected ? 'border-2 border-coral' : 'border border-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="rounded-lg overflow-hidden bg-surface-container-low h-36 relative">
                    <img
                      src={ex.imageUrl}
                      alt={ex.name}
                      className="w-full h-full object-cover object-center"
                    />
                    {ex.trackingSupported && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-dark-surface/85 backdrop-blur-md text-dark-on-surface font-label text-label-sm inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-coral" />
                        Live tracking
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {ex.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        ex.difficulty === 'Intermediate'
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-surface-container-low border border-outline-variant text-on-surface'
                      }`}
                    >
                      {ex.difficulty}
                    </span>
                  </div>
                  <h2 className="font-title text-title-lg text-on-surface">{ex.shortName}</h2>
                </div>
                <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {ex.durationMinutes} min
                  </span>
                  <Link
                    to={`/exercises/${ex.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="px-gutter-md py-2 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary"
                  >
                    {ex.trackingSupported ? 'Start' : 'View'}
                  </Link>
                </div>
              </article>
            );
          })}
          {filtered.length === 0 && (
            <div className="sm:col-span-2 bg-surface-container-lowest/75 rounded-xl border border-outline-variant p-gutter-xl text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                No exercises match “{search}”. Try clearing your filter.
              </p>
            </div>
          )}
        </section>

        {/* Detail Preview Panel */}
        <aside className="lg:col-span-4 bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-lg flex flex-col gap-gutter-md sticky top-6 apple-card">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">
              Selected movement
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface">
              {selected.trackingSupported ? 'Live AI Ready' : 'Coming soon'}
            </span>
          </div>
          <div className="rounded-lg overflow-hidden bg-surface-container-low h-40">
            <img
              src={selected.imageUrl}
              alt={selected.name}
              className="w-full h-full object-cover object-center"
            />
          </div>
          <h2 className="font-headline text-headline-sm text-on-surface">{selected.name}</h2>
          <p className="font-body text-body-md text-on-surface-variant">{selected.description}</p>
          <div className="rounded-lg bg-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant">Target area</span>
              <span className="font-label text-label-md text-on-surface">{selected.targetArea}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant">Estimated time</span>
              <span className="font-label text-label-md text-on-surface">
                {selected.durationMinutes} min • {selected.defaultReps} reps
              </span>
            </div>
          </div>
          <Link
            to={`/exercises/${selected.id}`}
            className="inline-flex items-center justify-center w-full py-3 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary"
          >
            Preview instructions
          </Link>
        </aside>
      </div>
    </AppShell>
  );
};
