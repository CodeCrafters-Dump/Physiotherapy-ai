import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getInitials } from '../../services/storage/sessionRepository';
import { MaterialIcon } from '../ui/MaterialIcon';
import { KaivalyaLogo } from '../ui/KaivalyaLogo';
import { ThemeSwitch } from '../ui/ThemeSwitch';

interface NavItem {
  label: string;
  href: string;
  isRoute?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Exercises', href: '#exercises' },
  { label: 'Progress', href: '/progress', isRoute: true },
  { label: 'Privacy', href: '#privacy' },
];

export const Navbar: React.FC = () => {
  const { user, settings, authLoading } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const initials = getInitials(settings.displayName || user?.email || 'U');
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const updatePill = (index: number | null) => {
    setHoveredIdx(index);
    if (index === null || !trackRef.current || !itemRefs.current[index]) {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const trackRect = trackRef.current.getBoundingClientRect();
    const itemRect = itemRefs.current[index]!.getBoundingClientRect();
    setPillStyle({
      left: itemRect.left - trackRect.left,
      width: itemRect.width,
      opacity: 1,
    });
  };

  return (
    <header className="sticky top-0 z-50 pt-3 sm:pt-4 px-2 sm:px-6 pointer-events-none">
      <div className="max-w-[1040px] mx-auto relative pointer-events-auto">
        {/* Soft warm orange-coral floating backlight aura beneath the dock */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-x-4 -bottom-2 h-8 rounded-full bg-gradient-to-r from-[#FF9A5A]/22 via-[#E34D32]/26 to-[#D94F70]/22 blur-2xl transition-opacity duration-500 ${
            scrolled ? 'opacity-90' : 'opacity-65'
          }`}
        />

        {/* Animated Shimmer Rim Wrapper */}
        <div
          className={`relative rounded-full p-[1px] overflow-hidden transition-shadow duration-300 ${
            scrolled
              ? 'shadow-[0_16px_44px_-14px_rgba(227,77,50,0.32),0_4px_16px_-6px_rgba(20,20,20,0.12)]'
              : 'shadow-[0_10px_34px_-12px_rgba(227,77,50,0.22),0_2px_10px_-4px_rgba(20,20,20,0.06)]'
          }`}
        >
          {/* Rotating luminous glass border shimmer */}
          <div
            aria-hidden="true"
            className="navbar-shimmer-ring pointer-events-none absolute -inset-[2px]"
          />

          {/* Main Frosted Glass Dock */}
          <div
            className={`relative rounded-full flex items-center justify-between gap-1.5 sm:gap-4 px-2 sm:px-3 py-1.5 sm:py-2 backdrop-blur-2xl transition-colors duration-300 ${
              scrolled
                ? 'bg-white/70 dark:bg-[#17171B]/80'
                : 'bg-white/48 dark:bg-[#17171B]/62'
            }`}
          >
            {/* Zone 1: Signature Bilingual Brand Lockup */}
            <Link
              to="/"
              className="group inline-flex items-center px-1.5 sm:px-2 py-1 rounded-full hover:bg-white/50 dark:hover:bg-white/10 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral shrink-0"
            >
              <KaivalyaLogo />
            </Link>

            {/* Zone 2: Magnetic Sliding Pill Nav Track */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center rounded-full bg-white/35 dark:bg-white/[0.06] border border-white/65 dark:border-white/12 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            >
              <div
                ref={trackRef}
                onMouseLeave={() => updatePill(null)}
                className="relative flex items-center"
              >
                {/* Sliding frosted orange-tinted highlight pill */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-white/95 via-[#FFF2EA]/95 to-white/95 dark:from-white/15 dark:via-[#E34D32]/28 dark:to-white/15 border border-[#FF9A62]/45 dark:border-[#FF8E52]/40 shadow-[0_4px_14px_-4px_rgba(227,77,50,0.34),inset_0_1px_0_#FFFFFF] dark:shadow-[0_4px_14px_-4px_rgba(227,77,50,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                    width: `${pillStyle.width}px`,
                    opacity: pillStyle.opacity,
                  }}
                />

                {NAV_ITEMS.map((item, idx) => {
                  const isHovered = hoveredIdx === idx;
                  const className = `relative z-10 px-4 py-1.5 rounded-full font-label text-[13px] font-medium transition-colors duration-200 whitespace-nowrap ${
                    isHovered ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                  }`;

                  return item.isRoute ? (
                    <Link
                      key={item.label}
                      to={item.href}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => updatePill(idx)}
                      className={className}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      key={item.label}
                      href={item.href}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => updatePill(idx)}
                      className={className}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </div>
            </nav>

            {/* Zone 3: Theme Switch + Auth-Aware Action */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <ThemeSwitch />
              {authLoading ? null : user ? (
                <>
                  <Link
                    to="/settings"
                    aria-label="Profile and settings"
                    title={settings.displayName || user.email || 'Profile'}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#FF8E52] via-[#E34D32] to-[#C8375B] text-white flex items-center justify-center font-label text-[11px] sm:text-[12px] font-bold shrink-0 shadow-[0_6px_16px_-6px_rgba(227,77,50,0.55)] ring-1 ring-white/50 dark:ring-white/20 transition-transform duration-200 hover:scale-105"
                  >
                    {initials}
                  </Link>
                  <Link
                    to="/dashboard"
                    className="group inline-flex items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full liquid-glass-primary shrink-0 whitespace-nowrap"
                  >
                    <span className="font-label text-[12px] sm:text-[13px] font-semibold">Start</span>
                    <MaterialIcon
                      name="arrow_forward"
                      className="text-[13px] sm:text-[15px] transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  </Link>
                </>
              ) : (
                <Link
                  to="/sign-in"
                  className="group inline-flex items-center justify-center gap-1 sm:gap-1.5 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full liquid-glass-primary shrink-0 whitespace-nowrap"
                >
                  <span className="font-label text-[12px] sm:text-[13px] font-semibold">Sign in</span>
                  <MaterialIcon
                    name="arrow_forward"
                    className="text-[13px] sm:text-[15px] transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
