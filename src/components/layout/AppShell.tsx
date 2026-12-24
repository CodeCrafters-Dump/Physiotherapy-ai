import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { computeStreakDays, getInitials } from '../../services/storage/sessionRepository';
import { FluidBackdrop } from './FluidBackdrop';
import { MaterialIcon } from '../ui/MaterialIcon';

interface AppShellProps {
  children: React.ReactNode;
  maxWidthClass?: string;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home', icon: 'home' },
  { to: '/exercises', label: 'Exercises', icon: 'fitness_center' },
  { to: '/progress', label: 'Progress', icon: 'monitoring' },
  { to: '/history', label: 'History', icon: 'calendar_month' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

export const BrandMark: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <span className="inline-flex items-center gap-gutter-sm">
    <span
      className={`w-9 h-9 rounded-md flex items-center justify-center font-headline text-title-lg ${
        dark
          ? 'bg-primary text-on-primary'
          : 'bg-dark-surface text-dark-on-surface'
      }`}
    >
      K
    </span>
    <span
      className={`font-headline text-title-lg ${
        dark ? 'text-dark-on-surface' : 'text-on-surface'
      }`}
    >
      Kaivalya
    </span>
  </span>
);

export const AppShell: React.FC<AppShellProps> = ({
  children,
  maxWidthClass = 'max-w-[1160px]',
}) => {
  const { sessions, settings } = useApp();
  const streak = computeStreakDays(sessions);
  const initials = getInitials(settings.displayName);

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative">
      <FluidBackdrop variant="light" />

      {/* Desktop Slim Left Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:justify-between bg-surface-container-lowest/75 backdrop-blur-xl border-r border-outline-variant/80 p-gutter-lg shrink-0 min-h-screen sticky top-0 h-screen">
        <div className="flex flex-col gap-gutter-xl">
          <Link to="/" className="px-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral">
            <BrandMark />
          </Link>

          <nav aria-label="App navigation" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center gap-gutter-md px-3.5 py-2.5 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg'
                    : 'flex items-center gap-gutter-md px-3.5 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-label text-label-lg transition-colors duration-state-change'
                }
              >
                <MaterialIcon name={item.icon} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-gutter-sm pt-gutter-lg border-t border-outline-variant">
          <Link
            to="/settings"
            className="flex items-center gap-gutter-sm px-2 rounded-md hover:bg-surface-container-low py-1.5 transition-colors"
          >
            <span className="w-8 h-8 rounded-full bg-dark-surface text-dark-on-surface flex items-center justify-center font-label text-label-md shrink-0">
              {initials}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-on-surface truncate">
                {settings.displayName}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {streak > 0 ? `${streak} day streak` : 'Start your streak'}
              </span>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`flex-1 px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl pb-24 md:pb-gutter-xl ${maxWidthClass} w-full mx-auto flex flex-col gap-gutter-lg`}
      >
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant px-gutter-sm py-2 grid grid-cols-5"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 ${
                isActive ? 'text-primary' : 'text-on-surface-variant'
              }`
            }
          >
            <MaterialIcon name={item.icon} />
            <span className="font-label text-label-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
