import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { computeStreakDays, getInitials } from '../../services/storage/sessionRepository';
import { FluidBackdrop } from './FluidBackdrop';
import { MaterialIcon } from '../ui/MaterialIcon';
import { KaivalyaMark } from '../ui/KaivalyaLogo';
import { ThemeSwitch } from '../ui/ThemeSwitch';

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

const SIDEBAR_STORAGE_KEY = 'kaivalya_sidebar_expanded';
const ROW_HEIGHT = 42; // px
const ROW_GAP = 6; // px
const ROW_PITCH = ROW_HEIGHT + ROW_GAP;

function getActiveIndex(pathname: string): number {
  const idx = NAV_ITEMS.findIndex((item) => {
    if (pathname === item.to) return true;
    if (item.to !== '/dashboard' && pathname.startsWith(`${item.to}/`)) return true;
    return false;
  });
  return idx >= 0 ? idx : 0;
}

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
  const { isDark } = useTheme();
  const location = useLocation();
  const streak = computeStreakDays(sessions);
  const initials = getInitials(settings.displayName);

  const [expanded, setExpanded] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      return saved !== 'false';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(expanded));
    } catch {
      // Ignore storage errors
    }
  }, [expanded]);

  const activeIdx = getActiveIndex(location.pathname);

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative">
      <FluidBackdrop />

      {/* Desktop Sleek Floating Frosted Glass Sidebar */}
      <aside
        aria-label="Sidebar"
        className={`hidden md:flex md:flex-col md:justify-between sticky top-4 h-[calc(100vh-2rem)] my-4 ml-4 shrink-0 z-30 rounded-[26px] border backdrop-blur-2xl select-none transition-[width] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          expanded ? 'w-[216px]' : 'w-[64px]'
        } ${
          isDark
            ? 'bg-[#15151A]/72 border-white/12 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]'
            : 'bg-white/62 border-white/85 shadow-[0_20px_50px_-26px_rgba(40,24,18,0.14),inset_0_1px_0_rgba(255,255,255,0.92)]'
        }`}
      >
        {/* Top: Logo + Sleek Collapse Toggle */}
        <div className="flex flex-col">
          <div className="relative flex items-center h-[64px] px-[16px]">
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-full"
              title="Kaivalya Home"
            >
              <KaivalyaMark className="w-[30px] h-[30px] shrink-0 transition-transform duration-300 group-hover:scale-105" />
              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  expanded
                    ? 'opacity-100 translate-x-0 max-w-[110px]'
                    : 'opacity-0 -translate-x-2 max-w-0 pointer-events-none'
                }`}
              >
                <span
                  className="text-[19px] leading-none tracking-[0.02em] bg-gradient-to-r from-[#2D211D] via-[#E34D32] to-[#C8375B] dark:from-[#F7EFEA] dark:via-[#FF8E52] dark:to-[#E35D82] bg-clip-text text-transparent"
                  style={{ fontFamily: "'Samarkan', 'Cormorant Garamond', serif" }}
                >
                  kaivalya
                </span>
              </span>
            </Link>

            {/* Edge-mounted subtle floating collapse knob */}
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
              title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
              className={`absolute -right-[11px] top-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full flex items-center justify-center border shadow-sm transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${
                isDark
                  ? 'bg-[#202027] border-white/18 text-white/80 hover:text-white hover:border-[#FF8E52]/60'
                  : 'bg-white border-ink/12 text-on-surface-variant hover:text-coral hover:border-coral/40'
              }`}
            >
              <MaterialIcon
                name="chevron_left"
                className={`text-[14px] transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  expanded ? 'rotate-0' : 'rotate-180'
                }`}
              />
            </button>
          </div>

          <div
            className={`mx-3 h-px mb-3 ${
              isDark ? 'bg-white/10' : 'bg-ink/[0.07]'
            }`}
          />

          {/* Navigation Stack with Pure GPU Sliding Active Pill */}
          <nav
            aria-label="App navigation"
            className="relative flex flex-col px-[11px]"
            style={{ gap: `${ROW_GAP}px` }}
          >
            {/* Single Smooth GPU-Sliding Active Pill */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 left-[11px] right-[11px] rounded-[14px] transition-transform duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isDark
                  ? 'bg-white/[0.11] border border-white/[0.14] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)]'
                  : 'bg-white/95 border border-[#FF9A62]/35 shadow-[0_8px_20px_-10px_rgba(227,77,50,0.32),inset_0_1px_0_#FFFFFF]'
              }`}
              style={{
                height: `${ROW_HEIGHT}px`,
                transform: `translate3d(0, ${activeIdx * ROW_PITCH}px, 0)`,
              }}
            >
              {/* Delicate glowing coral accent filament on the active pill */}
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-r-full bg-gradient-to-b from-[#FF8E52] to-[#D94537]" />
            </span>

            {NAV_ITEMS.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`group relative z-10 flex items-center rounded-[14px] pl-[11px] pr-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                    isActive
                      ? isDark
                        ? 'text-white'
                        : 'text-[#181412]'
                      : isDark
                        ? 'text-white/60 hover:text-white/95 hover:bg-white/[0.05]'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-ink/[0.035]'
                  }`}
                  style={{ height: `${ROW_HEIGHT}px` }}
                >
                  <MaterialIcon
                    name={item.icon}
                    className={`text-[20px] shrink-0 transition-all duration-250 ${
                      isActive
                        ? 'text-coral'
                        : 'group-hover:scale-105'
                    }`}
                  />

                  <span
                    className={`ml-3 font-label text-[13.5px] whitespace-nowrap overflow-hidden transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'font-semibold' : 'font-medium'
                    } ${
                      expanded
                        ? 'opacity-100 translate-x-0 max-w-[130px]'
                        : 'opacity-0 -translate-x-1.5 max-w-0 pointer-events-none'
                    }`}
                  >
                    {item.label}
                  </span>

                  {/* Clean Floating Tooltip when Collapsed */}
                  {!expanded && (
                    <span
                      role="tooltip"
                      className={`pointer-events-none absolute left-[54px] px-2.5 py-1 rounded-full text-[12px] font-label font-medium whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-180 border shadow-md z-50 ${
                        isDark
                          ? 'bg-[#1D1D24]/95 text-white border-white/15'
                          : 'bg-[#181412]/92 text-white border-white/10'
                      }`}
                    >
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Clean Theme Toggle + Profile Row */}
        <div className="flex flex-col gap-2.5 p-2.5">
          {expanded && (
            <div
              className={`flex items-center justify-between px-2.5 py-1.5 rounded-[14px] border transition-opacity duration-300 ${
                isDark
                  ? 'bg-white/[0.04] border-white/10'
                  : 'bg-white/45 border-ink/[0.06]'
              }`}
            >
              <span className="font-label text-[12px] font-medium text-on-surface-variant">
                {isDark ? 'Dark' : 'Light'}
              </span>
              <ThemeSwitch />
            </div>
          )}

          <Link
            to="/settings"
            title={!expanded ? `${settings.displayName} · ${streak}d streak` : undefined}
            className={`group flex items-center rounded-[14px] p-1.5 transition-colors duration-200 ${
              expanded ? 'gap-2.5' : 'justify-center'
            } ${
              isDark
                ? 'hover:bg-white/[0.06]'
                : 'hover:bg-ink/[0.04]'
            }`}
          >
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2B2421] to-[#141210] dark:from-[#F4F2ED] dark:to-[#DDD7CE] text-white dark:text-[#141210] flex items-center justify-center font-label text-[11.5px] font-bold shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105">
              {initials}
            </span>
            {expanded && (
              <div className="flex flex-col min-w-0">
                <span className="font-label text-[12.5px] font-semibold text-on-surface truncate">
                  {settings.displayName}
                </span>
                <span className="font-body text-[11px] text-on-surface-variant truncate">
                  {streak > 0 ? `${streak} day streak` : 'Start your streak'}
                </span>
              </div>
            )}
          </Link>
        </div>
      </aside>

      {/* Main Content (breathes openly over the live fluted-glass backdrop) */}
      <main
        className={`flex-1 min-w-0 px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl pb-28 md:pb-gutter-xl ${maxWidthClass} w-full mx-auto flex flex-col gap-gutter-lg`}
      >
        {children}
      </main>

      {/* Mobile Floating Frosted Bottom Capsule Nav */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-40 rounded-full bg-white/88 dark:bg-[#17171C]/90 backdrop-blur-xl border border-black/10 dark:border-white/15 shadow-[0_14px_34px_-12px_rgba(20,16,14,0.28)] px-2 py-2 grid grid-cols-5"
      >
        {NAV_ITEMS.map((item, idx) => {
          const isActive = idx === activeIdx;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-full transition-colors duration-200 ${
                isActive
                  ? 'text-primary dark:text-[#FF8E63]'
                  : 'text-on-surface-variant'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 mx-1 rounded-full bg-primary-container/75 dark:bg-[#E34D32]/20 -z-10"
                />
              )}
              <MaterialIcon name={item.icon} className="text-[20px]" />
              <span className="font-label text-[10.5px] font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
