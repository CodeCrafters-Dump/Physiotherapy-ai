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
        ex.shortName.toLowerCase().includes(q) ||
        ex.targetArea.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [search, activeFilter]);

  return (
    <AppShell>
      {/* Editorial Atelier Header */}
      <header className="flex flex-col gap-6 pt-1 pb-6 border-b border-ink/10 dark:border-white/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-on-surface-variant/80">
              Movement Library · {String(filtered.length).padStart(2, '0')} practices
            </span>
            <h1 className="text-[44px] sm:text-[54px] md:text-[62px] leading-[0.94] tracking-[-0.02em] text-on-surface font-serif italic font-normal flex flex-wrap items-baseline gap-x-2.5">
              <span>Find your next</span>
              <span className="font-script not-italic text-[52px] sm:text-[64px] md:text-[74px] leading-[0.88] bg-gradient-to-r from-[#FF7B39] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent pr-2">
                movement.
              </span>
            </h1>
          </div>

          {/* Open-Canvas Hairline Search Input */}
          <div className="relative w-full md:w-[270px] border-b border-ink/20 dark:border-white/20 focus-within:border-[#E34D32] transition-colors duration-300">
            <MaterialIcon
              name="search"
              className="absolute left-0 top-1/2 -translate-y-1/2 text-[17px] text-on-surface-variant pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search practice..."
              aria-label="Search exercises"
              className="w-full pl-6 pr-2 py-2 bg-transparent border-0 text-[13.5px] font-body text-on-surface placeholder:text-on-surface-variant/65 focus:outline-none"
            />
          </div>
        </div>

        {/* Underline Editorial Filter Strip — Zero Chunky Pills */}
        <div
          className="flex flex-wrap items-center gap-x-7 gap-y-2"
          role="group"
          aria-label="Filter by category"
        >
          {FILTER_OPTIONS.map((opt) => {
            const isActive = activeFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setActiveFilter(opt)}
                className="relative bg-transparent border-0 p-0 pb-1.5 cursor-pointer focus-visible:outline-none group"
              >
                <span
                  className={`font-body text-[13px] tracking-[0.02em] transition-colors duration-300 ${
                    isActive
                      ? 'text-on-surface font-medium'
                      : 'text-on-surface-variant/75 hover:text-on-surface'
                  }`}
                >
                  {opt}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#FF9A5A] via-[#E34D32] to-[#C8375B] origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Split: Open-Canvas Editorial Index (Left) + Arched Preview Atelier (Right) */}
      <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Calm Hairline-Ruled Movement Index */}
        <section className="lg:col-span-7 flex flex-col divide-y divide-ink/10 dark:divide-white/10">
          {filtered.map((ex, idx) => {
            const isSelected = selected.id === ex.id;
            return (
              <article
                key={ex.id}
                onMouseEnter={() => setSelected(ex)}
                onClick={() => setSelected(ex)}
                className="group relative py-5 sm:py-6 flex items-center gap-4 sm:gap-6 cursor-pointer transition-all duration-300"
              >
                {/* Index Number */}
                <span className="font-mono text-[11px] tracking-[0.12em] text-on-surface-variant/65 w-6 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                {/* Mini Arched Studio Thumbnail */}
                <div className="w-12 h-14 sm:w-14 sm:h-16 rounded-t-full rounded-b-[10px] overflow-hidden shrink-0 bg-surface-container-low/70 relative">
                  <img
                    src={ex.imageUrl}
                    alt={ex.name}
                    className={`w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isSelected ? 'scale-105' : 'group-hover:scale-105'
                    }`}
                  />
                </div>

                {/* Title & Quiet Metadata */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2
                      className={`font-serif italic text-[28px] sm:text-[34px] leading-[0.98] tracking-[-0.015em] transition-all duration-300 ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#2D211D] via-[#E34D32] to-[#C8375B] dark:from-[#FFF5EE] dark:via-[#FF8E52] dark:to-[#E35D82] bg-clip-text text-transparent translate-x-1'
                          : 'text-on-surface/85 group-hover:text-on-surface group-hover:translate-x-1'
                      }`}
                    >
                      {ex.shortName}
                    </h2>

                    {ex.trackingSupported && (
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#C83A21] dark:text-[#FF9A62]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E34D32] animate-pulse" />
                        Live AI
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body text-[12px] text-on-surface-variant">
                    <span>{ex.category}</span>
                    <span className="opacity-35">/</span>
                    <span>{ex.difficulty}</span>
                    <span className="opacity-35">/</span>
                    <span>{ex.durationMinutes} min</span>
                  </div>
                </div>

                {/* Direct Minimal Action Link */}
                <Link
                  to={`/exercises/${ex.id}`}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${ex.trackingSupported ? 'Start' : 'View'} ${ex.name}`}
                  className={`shrink-0 inline-flex items-center gap-1.5 font-body text-[12px] font-medium tracking-[0.03em] transition-all duration-300 ${
                    isSelected
                      ? 'text-on-surface dark:text-white'
                      : 'text-on-surface-variant/75 group-hover:text-on-surface'
                  }`}
                >
                  <span className="hidden sm:inline">
                    {ex.trackingSupported ? 'Start' : 'Explore'}
                  </span>
                  <MaterialIcon
                    name="arrow_forward"
                    className={`text-[16px] transition-transform duration-300 ${
                      isSelected ? 'translate-x-1 text-[#E34D32]' : 'group-hover:translate-x-1'
                    }`}
                  />
                </Link>

                {/* Gliding Hairline Accent on Active Row */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#FF9A5A] via-[#E34D32] to-[#C8375B] origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isSelected ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </article>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-16 text-center space-y-2">
              <p className="font-serif italic text-[26px] text-on-surface">
                No matching movements.
              </p>
              <p className="font-body text-[13px] text-on-surface-variant">
                Nothing matched “{search}”. Try clearing your filter above.
              </p>
            </div>
          )}
        </section>

        {/* Right: Sticky Sculptural Arched Preview Atelier */}
        <aside className="lg:col-span-5 lg:sticky lg:top-8 flex flex-col gap-5">
          {/* Large Arched Studio Photograph */}
          <div className="relative w-full aspect-[4/3] sm:aspect-[5/4] lg:aspect-[4/4.2] rounded-t-full rounded-b-[20px] overflow-hidden bg-surface-container-low/60 shadow-[0_24px_60px_-28px_rgba(20,16,14,0.28)] dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)]">
            <img
              key={selected.id}
              src={selected.imageUrl}
              alt={selected.name}
              className="w-full h-full object-cover object-center arch-photo-settle"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
            />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-white/95">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                {selected.trackingSupported ? 'Live AI Tracking Ready' : 'Guided Practice'}
              </span>
              <span className="font-serif italic text-[15px]">
                {selected.durationMinutes} min
              </span>
            </div>
          </div>

          {/* Open Editorial Details — No Heavy Box */}
          <div key={`detail-${selected.id}`} className="flex flex-col gap-4 px-1" style={{ animation: 'appleReveal 0.45s cubic-bezier(0.16, 1, 0.3, 1) both' }}>
            <div>
              <span className="font-body text-[11.5px] uppercase tracking-[0.16em] text-on-surface-variant/80">
                {selected.category} · {selected.difficulty}
              </span>
              <h2 className="mt-1 font-serif italic text-[34px] sm:text-[38px] leading-[0.98] text-on-surface">
                {selected.name}
              </h2>
            </div>

            <p className="font-body text-[13.5px] leading-[1.68] text-on-surface-variant">
              {selected.description}
            </p>

            {/* Open Hairline Specs */}
            <div className="py-3 border-y border-ink/10 dark:border-white/10 grid grid-cols-3 gap-4">
              <div>
                <span className="block font-body text-[10.5px] uppercase tracking-[0.12em] text-on-surface-variant/75">
                  Target
                </span>
                <span className="font-body text-[12.5px] font-medium text-on-surface mt-0.5 block">
                  {selected.targetArea}
                </span>
              </div>
              <div>
                <span className="block font-body text-[10.5px] uppercase tracking-[0.12em] text-on-surface-variant/75">
                  Duration
                </span>
                <span className="font-body text-[12.5px] font-medium text-on-surface mt-0.5 block">
                  {selected.durationMinutes} min
                </span>
              </div>
              <div>
                <span className="block font-body text-[10.5px] uppercase tracking-[0.12em] text-on-surface-variant/75">
                  Volume
                </span>
                <span className="font-body text-[12.5px] font-medium text-on-surface mt-0.5 block">
                  {selected.defaultReps} reps
                </span>
              </div>
            </div>

            {/* Quiet 3-Step Flow Preview */}
            <div className="grid grid-cols-3 gap-3 pt-0.5">
              {selected.steps.map((step) => (
                <div key={step.title} className="space-y-0.5">
                  <span className="font-serif italic text-[14px] text-on-surface block">
                    {step.title}
                  </span>
                  <span className="font-body text-[11px] leading-[1.4] text-on-surface-variant block">
                    {step.description}
                  </span>
                </div>
              ))}
            </div>

            {/* Primary Architectural CTA */}
            <Link
              to={`/exercises/${selected.id}`}
              className="mt-1 group inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-full liquid-glass-primary font-label text-[13px] font-semibold tracking-[0.02em]"
            >
              <span>
                {selected.trackingSupported ? 'Begin live session' : 'Preview instructions'}
              </span>
              <MaterialIcon
                name="arrow_forward"
                className="text-[15px] transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </aside>
      </div>
    </AppShell>
  );
};
