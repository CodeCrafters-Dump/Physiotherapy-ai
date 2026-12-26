import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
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

const ROW_HEIGHT = 44; // px
const ROW_GAP = 6; // px
const ROW_PITCH = ROW_HEIGHT + ROW_GAP;

// Persist last active index & mobile bar visibility across route remounts
// so the pill glides smoothly from old -> new tab and taskbar auto-hide feels seamless
let lastActiveTabIdx = 0;
let mobileBarVisiblePersisted = true;
let mobileBarHideTimer: number | null = null;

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

  const activeIdx = getActiveIndex(location.pathname);

  // Start pill at the previous route's index, then glide smoothly to activeIdx on next frame
  const [pillIdx, setPillIdx] = useState<number>(lastActiveTabIdx);
  const [hovered, setHovered] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navMoveKey, setNavMoveKey] = useState(0);
  const [mobileBarVisible, setMobileBarVisible] = useState<boolean>(mobileBarVisiblePersisted);

  const setBarVisible = (visible: boolean) => {
    mobileBarVisiblePersisted = visible;
    setMobileBarVisible(visible);
  };

  const hiddenScrollYRef = React.useRef<number>(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);

      // Windows taskbar behavior: when hidden, reappear smoothly after some scroll
      if (!mobileBarVisiblePersisted) {
        if (Math.abs(y - hiddenScrollYRef.current) >= 55 || y <= 8) {
          setBarVisible(true);
        }
      } else {
        hiddenScrollYRef.current = y;
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Re-sync hiddenScrollYRef whenever visibility transitions to hidden
  useEffect(() => {
    if (!mobileBarVisible) {
      hiddenScrollYRef.current = window.scrollY;
    }
  }, [mobileBarVisible]);

  // Tap empty/non-interactive page space on mobile to tuck the bar away
  useEffect(() => {
    if (!mobileBarVisible) return;
    const onDocClick = (e: MouseEvent) => {
      if (window.innerWidth >= 768) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-mobile-nav-root]')) return;
      if (target.closest('a, button, input, select, textarea, label, [role="button"]')) return;
      setBarVisible(false);
    };
    window.addEventListener('click', onDocClick);
    return () => window.removeEventListener('click', onDocClick);
  }, [mobileBarVisible]);

  const handleMobileNavTap = (targetIdx: number) => {
    if (mobileBarHideTimer) {
      window.clearTimeout(mobileBarHideTimer);
    }
    if (targetIdx === activeIdx) {
      // Tapping active icon immediately tucks the bar away
      setBarVisible(false);
      return;
    }
    // Let the glowing spotlight glide across to the new tab, then tuck away like a taskbar
    mobileBarHideTimer = window.setTimeout(() => {
      setBarVisible(false);
      mobileBarHideTimer = null;
    }, 520);
  };

  useEffect(() => {
    if (pillIdx === activeIdx) {
      lastActiveTabIdx = activeIdx;
      return;
    }
    setNavMoveKey((k) => k + 1);
    const raf = window.requestAnimationFrame(() => {
      setPillIdx(activeIdx);
      lastActiveTabIdx = activeIdx;
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeIdx, pillIdx]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative">
      <FluidBackdrop />

      {/* Desktop Fixed-Width Anchor Space so expanding sidebar floats cleanly without shifting page content */}
      <div className="hidden md:block w-[92px] shrink-0" aria-hidden="true" />

      {/* Desktop Hover-Expand Floating Dark Glass Sidebar */}
      <aside
        aria-label="Sidebar"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setHovered(false);
          }
        }}
        className={`hidden md:flex md:flex-col md:justify-between fixed left-4 top-4 bottom-4 z-40 rounded-[28px] overflow-hidden border backdrop-blur-2xl select-none transition-[width,box-shadow] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hovered
            ? 'w-[224px] shadow-[0_24px_60px_-20px_rgba(227,77,50,0.30),0_8px_24px_-12px_rgba(20,16,14,0.12),inset_0_1px_0_rgba(255,255,255,0.65)]'
            : 'w-[68px] shadow-[0_16px_40px_-18px_rgba(227,77,50,0.24),0_4px_16px_-10px_rgba(20,16,14,0.08),inset_0_1px_0_rgba(255,255,255,0.6)]'
        } ${
          isDark
            ? 'kaivalya-sidebar-glass--dark border-white/[0.14]'
            : 'kaivalya-sidebar-glass--light border-white/80'
        }`}
      >
        {/* Pure flowing gradient background — no dividing lines */}

        {/* Top: Logo + Wordmark (auto-reveals on hover) */}
        <div className="relative z-10 flex flex-col">
          <div className="flex items-center h-[68px] px-[18px]">
            <Link
              to="/"
              className="group inline-flex items-center gap-3 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-full"
              title="Kaivalya"
            >
              <KaivalyaMark className="w-[32px] h-[32px] shrink-0 transition-transform duration-300 group-hover:scale-105" />
              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  hovered
                    ? 'opacity-100 translate-x-0 max-w-[120px]'
                    : 'opacity-0 -translate-x-2 max-w-0 pointer-events-none'
                }`}
              >
                <span
                  className="text-[20px] leading-none tracking-[0.02em] bg-gradient-to-r from-[#2D211D] via-[#E34D32] to-[#C8375B] dark:from-[#FFF5EE] dark:via-[#FF8E52] dark:to-[#E35D82] bg-clip-text text-transparent"
                  style={{ fontFamily: "'Samarkan', 'Cormorant Garamond', serif" }}
                >
                  kaivalya
                </span>
              </span>
            </Link>
          </div>

          <div
            className={`mx-3.5 h-px mb-3.5 ${
              isDark ? 'bg-white/12' : 'bg-[#2D211D]/10'
            }`}
          />

          {/* Nav Stack with Cross-Route Smoothly Gliding Active Pill */}
          <nav
            aria-label="App navigation"
            className="relative flex flex-col px-[11px]"
            style={{ gap: `${ROW_GAP}px` }}
          >
            {/* Single Smooth GPU-Sliding Active Pill */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 left-[11px] right-[11px] rounded-[14px] transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isDark
                  ? 'bg-gradient-to-r from-white/18 via-[#FF8E52]/20 to-white/10 border border-white/20 shadow-[0_6px_20px_-8px_rgba(227,77,50,0.45),inset_0_1px_0_rgba(255,255,255,0.22)]'
                  : 'bg-white/92 border border-white shadow-[0_8px_22px_-8px_rgba(227,77,50,0.32),inset_0_1px_0_#FFFFFF]'
              }`}
              style={{
                height: `${ROW_HEIGHT}px`,
                transform: `translate3d(0, ${pillIdx * ROW_PITCH}px, 0)`,
              }}
            >
              {/* Clean vertical sunset-coral filament */}
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-r-full bg-gradient-to-b from-[#FF8E52] to-[#E34D32]" />
            </span>

            {NAV_ITEMS.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`group relative z-10 flex items-center rounded-[14px] pl-[12px] pr-2.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                    isActive
                      ? isDark
                        ? 'text-white'
                        : 'text-[#1A1311]'
                      : isDark
                        ? 'text-white/65 hover:text-white hover:bg-white/[0.08]'
                        : 'text-[#4A3832]/80 hover:text-[#1A1311] hover:bg-white/35'
                  }`}
                  style={{ height: `${ROW_HEIGHT}px` }}
                >
                  <MaterialIcon
                    name={item.icon}
                    className={`text-[21px] shrink-0 transition-colors duration-200 ${
                      isActive ? 'text-coral' : ''
                    }`}
                  />

                  <span
                    className={`ml-3.5 font-label text-[13.5px] whitespace-nowrap overflow-hidden transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'font-semibold' : 'font-medium'
                    } ${
                      hovered
                        ? 'opacity-100 translate-x-0 max-w-[130px]'
                        : 'opacity-0 -translate-x-1.5 max-w-0 pointer-events-none'
                    }`}
                  >
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom: ThemeSwitch (on hover) + Profile Orb */}
        <div className="relative z-10 flex flex-col gap-2.5 p-3">
          <div
            className={`flex items-center justify-between px-2.5 rounded-[14px] border overflow-hidden transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isDark
                ? 'bg-white/[0.06] border-white/12'
                : 'bg-white/48 border-white/70'
            } ${
              hovered
                ? 'opacity-100 max-h-[48px] py-1.5'
                : 'opacity-0 max-h-0 py-0 border-transparent pointer-events-none'
            }`}
          >
            <span
              className={`font-label text-[12px] font-medium whitespace-nowrap ${
                isDark ? 'text-white/80' : 'text-[#4A3832]'
              }`}
            >
              {isDark ? 'Dark' : 'Light'}
            </span>
            <ThemeSwitch />
          </div>

          <Link
            to="/settings"
            className={`group flex items-center rounded-[14px] p-1 transition-colors duration-200 ${
              isDark ? 'hover:bg-white/[0.08]' : 'hover:bg-white/40'
            }`}
          >
            <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF8E52] via-[#E34D32] to-[#C8375B] text-white flex items-center justify-center font-label text-[12px] font-bold shrink-0 shadow-[0_6px_16px_-6px_rgba(227,77,50,0.55)] transition-transform duration-200 group-hover:scale-105">
              {initials}
            </span>
            <div
              className={`ml-2.5 flex flex-col min-w-0 overflow-hidden whitespace-nowrap transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                hovered
                  ? 'opacity-100 translate-x-0 max-w-[140px]'
                  : 'opacity-0 -translate-x-2 max-w-0 pointer-events-none'
              }`}
            >
              <span
                className={`font-label text-[12.5px] font-semibold truncate ${
                  isDark ? 'text-white' : 'text-[#1A1311]'
                }`}
              >
                {settings.displayName}
              </span>
              <span
                className={`font-body text-[11px] truncate ${
                  isDark ? 'text-white/65' : 'text-[#5E4A42]'
                }`}
              >
                {streak > 0 ? `${streak} day streak` : 'Start your streak'}
              </span>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`flex-1 min-w-0 px-gutter-md md:px-gutter-xl pt-5 pb-24 md:py-5 ${maxWidthClass} w-full mx-auto flex flex-col gap-4`}
      >
        {children}
      </main>

      {/* Mobile Floating Frosted-Glass Bottom Pill with Windows-Taskbar Auto-Hide + Spotlight Beam */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div data-mobile-nav-root className="md:hidden">
            {/* Subtle Windows-taskbar-style bottom peek handle when bar is hidden */}
            <button
              type="button"
              aria-label="Show navigation bar"
              onClick={() => setBarVisible(true)}
              className={`fixed left-1/2 -translate-x-1/2 z-50 flex items-center justify-center w-28 h-10 transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileBarVisible
                  ? 'opacity-0 translate-y-4 pointer-events-none'
                  : 'opacity-100 translate-y-0 pointer-events-auto'
              }`}
              style={{ bottom: 'max(0px, env(safe-area-inset-bottom))' }}
            >
              <span
                className="block w-16 h-[4px] rounded-full kaivalya-mobile-light-bar opacity-85"
                style={{
                  boxShadow: isDark
                    ? '0 0 12px rgba(255,122,72,0.85), 0 -2px 14px rgba(227,77,50,0.65)'
                    : '0 -2px 10px rgba(227,77,50,0.45)',
                }}
              />
            </button>

            <div
              className={`fixed left-0 right-0 z-50 px-4 pointer-events-none transition-all duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileBarVisible
                  ? 'translate-y-0 opacity-100 scale-100'
                  : 'translate-y-[140%] opacity-0 scale-95'
              }`}
              style={{ bottom: 'max(14px, env(safe-area-inset-bottom))' }}
            >
              <nav
                aria-label="Mobile navigation"
                className={`${
                  mobileBarVisible ? 'pointer-events-auto' : 'pointer-events-none'
                } relative mx-auto max-w-[360px] h-[64px] p-0 overflow-hidden kaivalya-mobile-dock ${
                  isDark ? 'kaivalya-mobile-dock--dark' : 'kaivalya-mobile-dock--light'
                } ${scrolled ? 'is-scrolled' : ''}`}
              >
                {/* Soft warm ambient backlight inside the pill */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    background: isDark
                      ? 'radial-gradient(60% 100% at 50% 0%, rgba(255, 142, 82, 0.14) 0%, transparent 70%)'
                      : 'radial-gradient(60% 100% at 50% 0%, rgba(255, 255, 255, 0.72) 0%, transparent 70%)',
                  }}
                />

                {/* Diagonal glass sheen sweep triggered on tab move */}
                {navMoveKey > 0 && (
                  <div
                    key={`sheen-${navMoveKey}`}
                    aria-hidden="true"
                    className="kaivalya-mobile-sheen"
                  />
                )}

                <div className="relative h-full w-full grid grid-cols-5 items-center">
                  {/* Single Smooth Gliding Spotlight Carriage — pure center alignment (no -translate-x-1/2!) */}
                  <span
                    aria-hidden="true"
                    className="kaivalya-mobile-spotlight-carriage pointer-events-none absolute inset-y-0 left-0 w-1/5 flex flex-col items-center"
                    style={{ transform: `translate3d(${pillIdx * 100}%, 0, 0)` }}
                  >
                    {/* 1. Frosted Inner Active Glass Highlight */}
                    <span
                      className={`absolute inset-x-1.5 inset-y-1.5 rounded-[16px] transition-colors duration-300 ${
                        isDark
                          ? 'bg-white/[0.08] border border-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                          : 'bg-white/75 border border-white/95 shadow-[inset_0_1px_0_#FFFFFF,0_4px_14px_-6px_rgba(227,77,50,0.22)]'
                      }`}
                    />

                    {/* 2. Volumetric Downward Spotlight Cone — top edge matches 32px LED bar pixel-for-pixel */}
                    <span
                      className={`absolute top-[3px] bottom-[6px] left-0 right-0 mx-auto w-[58px] blur-[2px] ${
                        isDark
                          ? 'kaivalya-mobile-spotlight-cone--dark'
                          : 'kaivalya-mobile-spotlight-cone--light'
                      }`}
                    />

                    {/* 3. Crisp Top LED Light Bar — flush to top edge, flex-centered so scaleX never shifts it */}
                    <span
                      key={`bar-${navMoveKey}`}
                      className={`relative z-10 w-[32px] h-[3.5px] shrink-0 rounded-b-full kaivalya-mobile-light-bar ${
                        navMoveKey > 0 ? 'kaivalya-mobile-light-flare' : ''
                      }`}
                    />

                    {/* 4. Soft Ember Reflection Under Active Icon */}
                    <span
                      className="absolute bottom-[6px] left-0 right-0 mx-auto w-8 h-2.5 rounded-full blur-[6px] pointer-events-none"
                      style={{
                        background: isDark
                          ? 'rgba(255, 118, 72, 0.55)'
                          : 'rgba(227, 77, 50, 0.28)',
                      }}
                    />
                  </span>

                  {NAV_ITEMS.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => handleMobileNavTap(idx)}
                        aria-label={item.label}
                        title={item.label}
                        className={`relative z-10 h-full w-full flex items-center justify-center apple-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-coral ${
                          isActive
                            ? isDark
                              ? 'text-[#FF8559]'
                              : 'text-[#D94537]'
                            : isDark
                              ? 'text-white/55 hover:text-white/85'
                              : 'text-[#4A3832]/65 hover:text-[#1A1311]'
                        }`}
                      >
                        <MaterialIcon
                          name={item.icon}
                          className={`text-[23px] kaivalya-nav-icon ${
                            isActive
                              ? isDark
                                ? 'scale-[1.08] kaivalya-nav-icon--active-dark'
                                : 'scale-[1.08] kaivalya-nav-icon--active-light'
                              : 'scale-100'
                          }`}
                        />
                      </NavLink>
                    );
                  })}
                </div>
              </nav>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
