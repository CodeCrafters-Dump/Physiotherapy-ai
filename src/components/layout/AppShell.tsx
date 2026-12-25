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
const ROW_HEIGHT = 48; // px
const ROW_GAP = 10; // px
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
    <div className="min-h-screen flex flex-col md:flex-row relative md:p-3 lg:p-4 md:gap-3.5">
      <FluidBackdrop />

      {/* Desktop Sculptural Floating Capsule Sidebar */}
      <aside
        aria-label="Sidebar"
        className={`kaivalya-rail hidden md:flex md:flex-col md:justify-between sticky top-3 lg:top-4 h-[calc(100vh-1.5rem)] lg:h-[calc(100vh-2rem)] shrink-0 z-30 rounded-[34px] select-none transition-[width] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          expanded ? 'w-[238px]' : 'w-[74px]'
        } ${isDark ? 'kaivalya-rail--dark' : 'kaivalya-rail--light'}`}
      >
        {/* Subtle luminous internal glass highlight along the left edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[34px] overflow-hidden"
        >
          <div className="kaivalya-rail-sheen absolute -top-24 -left-16 w-48 h-48 rounded-full blur-3xl opacity-55" />
          <div className="kaivalya-rail-edge absolute inset-y-6 left-[1px] w-px" />
        </div>

        {/* Top: Logo Orb + Collapse Chevron */}
        <div className="relative z-10 flex flex-col">
          <div
            className={`flex items-center pt-5 pb-7 transition-all duration-300 ${
              expanded ? 'px-4 justify-between' : 'px-0 justify-center'
            }`}
          >
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-full"
              title="Kaivalya Home"
            >
              <span className="relative w-11 h-11 rounded-full flex items-center justify-center bg-white/18 border border-white/30 shadow-[0_8px_22px_-6px_rgba(0,0,0,0.28),inset_0_1px_1px_rgba(255,255,255,0.45)] backdrop-blur-md transition-transform duration-300 group-hover:scale-105 shrink-0">
                <KaivalyaMark className="w-7 h-7" />
              </span>
              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${
                  expanded ? 'w-[100px] opacity-100 translate-x-0' : 'w-0 opacity-0 -translate-x-2 pointer-events-none'
                }`}
              >
                <span
                  className="text-[20px] tracking-[0.02em] text-white leading-none"
                  style={{ fontFamily: "'Samarkan', 'Cormorant Garamond', serif" }}
                >
                  kaivalya
                </span>
              </span>
            </Link>

            {expanded && (
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="w-7 h-7 rounded-full flex items-center justify-center bg-white/18 hover:bg-white/30 border border-white/25 text-white transition-all duration-200 cursor-pointer shrink-0 active:scale-90"
              >
                <MaterialIcon name="chevron_left" className="text-[18px]" />
              </button>
            )}
          </div>

          {/* Expand chevron when collapsed (sits cleanly beneath logo orb) */}
          {!expanded && (
            <div className="flex justify-center -mt-3 mb-4">
              <button
                type="button"
                onClick={() => setExpanded(true)}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="w-7 h-7 rounded-full flex items-center justify-center bg-white/18 hover:bg-white/32 border border-white/25 text-white transition-all duration-200 cursor-pointer active:scale-90"
              >
                <MaterialIcon name="chevron_right" className="text-[18px]" />
              </button>
            </div>
          )}

          {/* Middle: Liquid Sliding Scooped Active Pill Nav */}
          <nav
            aria-label="App navigation"
            className={`relative flex flex-col ${expanded ? 'pl-3' : 'items-center'}`}
            style={{ gap: `${ROW_GAP}px` }}
          >
            {/* Persistent Sliding Liquid Active Indicator */}
            <div
              aria-hidden="true"
              className={`kaivalya-liquid-pill pointer-events-none absolute top-0 transition-all duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                expanded
                  ? 'left-3 right-0 rounded-l-full rounded-r-none'
                  : 'left-1/2 -translate-x-1/2 w-12 rounded-full'
              }`}
              style={{
                height: `${ROW_HEIGHT}px`,
                transform: expanded
                  ? `translate3d(0, ${activeIdx * ROW_PITCH}px, 0)`
                  : `translate3d(-50%, ${activeIdx * ROW_PITCH}px, 0)`,
              }}
            >
              {/* Top-right concave liquid corner scoop */}
              <svg
                viewBox="0 0 22 22"
                className={`kaivalya-scoop-svg absolute -top-[21px] right-0 w-[22px] h-[22px] transition-opacity duration-300 ${
                  expanded ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <path d="M22 0 L22 22 L0 22 C12.15 22 22 12.15 22 0 Z" />
              </svg>
              {/* Bottom-right concave liquid corner scoop */}
              <svg
                viewBox="0 0 22 22"
                className={`kaivalya-scoop-svg absolute -bottom-[21px] right-0 w-[22px] h-[22px] transition-opacity duration-300 ${
                  expanded ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <path d="M22 22 L22 0 L0 0 C12.15 0 22 9.85 22 22 Z" />
              </svg>
            </div>

            {NAV_ITEMS.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={!expanded ? item.label : undefined}
                  className={`group relative z-10 flex items-center rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    expanded ? 'w-full pl-1.5 pr-4 gap-3' : 'w-12 justify-center'
                  }`}
                  style={{ height: `${ROW_HEIGHT}px` }}
                >
                  {/* Circular Icon Well */}
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isActive
                        ? isDark
                          ? 'bg-[#2C2428] text-[#FF9266] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                          : 'bg-white text-[#1C1412] shadow-[0_3px_10px_-3px_rgba(227,77,50,0.3)]'
                        : 'bg-white/14 text-white/90 group-hover:bg-white/24 group-hover:text-white group-hover:scale-105'
                    }`}
                  >
                    <MaterialIcon name={item.icon} className="text-[20px]" />
                  </span>

                  {/* Label (visible when expanded) */}
                  {expanded && (
                    <span
                      className={`font-label text-[14px] whitespace-nowrap transition-all duration-300 ${
                        isActive
                          ? isDark
                            ? 'font-semibold text-[#F4F2ED]'
                            : 'font-semibold text-[#1A1311]'
                          : 'font-medium text-white/90 group-hover:text-white group-hover:translate-x-0.5'
                      }`}
                    >
                      {item.label}
                    </span>
                  )}

                  {/* Floating Tooltip Pill when Collapsed */}
                  {!expanded && (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute left-[62px] px-3 py-1.5 rounded-full text-[12px] font-label font-medium whitespace-nowrap opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 bg-[#1A1516]/95 text-white border border-white/15 shadow-lg z-50"
                    >
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom: ThemeSwitch + Profile Capsule */}
        <div
          className={`relative z-10 flex flex-col gap-3 pb-4 pt-3 ${
            expanded ? 'px-3.5' : 'items-center px-2'
          }`}
        >
          {expanded && (
            <div className="flex items-center justify-between px-2 py-1.5 rounded-2xl bg-white/10 border border-white/15">
              <span className="font-label text-[12px] font-medium text-white/85">
                {isDark ? 'Dark mode' : 'Light mode'}
              </span>
              <ThemeSwitch />
            </div>
          )}

          <Link
            to="/settings"
            title={!expanded ? `${settings.displayName} · ${streak}d streak` : undefined}
            className={`group flex items-center rounded-full bg-white/12 hover:bg-white/22 border border-white/20 transition-all duration-300 ${
              expanded ? 'gap-2.5 p-1.5 pr-3' : 'p-1 justify-center'
            }`}
          >
            <span className="w-9 h-9 rounded-full bg-white/90 text-[#1C1412] flex items-center justify-center font-label text-[12.5px] font-bold shrink-0 shadow-sm transition-transform duration-300 group-hover:scale-105">
              {initials}
            </span>
            {expanded && (
              <div className="flex flex-col min-w-0">
                <span className="font-label text-[12.5px] font-semibold text-white truncate">
                  {settings.displayName}
                </span>
                <span className="font-body text-[11px] text-white/75 truncate">
                  {streak > 0 ? `${streak} day streak` : 'Start your streak'}
                </span>
              </div>
            )}
          </Link>
        </div>
      </aside>

      {/* Main Content Surface (seamless visual continuation of the liquid active tab!) */}
      <div className="kaivalya-content-surface flex-1 min-w-0 md:rounded-[32px] md:border md:border-white/70 dark:md:border-white/10 md:backdrop-blur-2xl flex flex-col">
        <main
          className={`flex-1 px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl pb-28 md:pb-gutter-xl ${maxWidthClass} w-full mx-auto flex flex-col gap-gutter-lg`}
        >
          {children}
        </main>
      </div>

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
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-full transition-all duration-300 ${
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
