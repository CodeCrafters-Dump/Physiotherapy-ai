import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: (origin?: ThemeTransitionOrigin) => void;
}

const STORAGE_KEY = 'kaivalya-theme';
const SLAT_COUNT = 14;

interface WhisperSpec {
  text: string;
  motion: 'settle' | 'curtain' | 'glide' | 'sunrise' | 'focus' | 'rise';
}

const DARK_WHISPERS: WhisperSpec[] = [
  { text: 'Rest in stillness.', motion: 'settle' },
  { text: 'Quiet the glare.', motion: 'curtain' },
  { text: 'Move in the quiet.', motion: 'glide' },
];

const LIGHT_WHISPERS: WhisperSpec[] = [
  { text: 'Welcome the warmth.', motion: 'sunrise' },
  { text: 'Return to clarity.', motion: 'focus' },
  { text: 'Breathe into light.', motion: 'rise' },
];

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const transitionTimerRef = useRef<number | null>(null);
  const cleanupTimerRef = useRef<number | null>(null);
  const whisperIdxRef = useRef<number>(0);

  const applyThemeToDom = useCallback((mode: ThemeMode) => {
    const root = document.documentElement;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (mode === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
      if (metaTheme) metaTheme.setAttribute('content', '#141416');
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      if (metaTheme) metaTheme.setAttribute('content', '#FAF4F0');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme, applyThemeToDom]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      if (cleanupTimerRef.current) window.clearTimeout(cleanupTimerRef.current);
    };
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || typeof document === 'undefined') {
        setThemeState(next);
        return;
      }

      // Clean up any in-flight shutter overlay if clicked rapidly
      const existing = document.getElementById('kaivalya-fluted-transition');
      if (existing) existing.remove();
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      if (cleanupTimerRef.current) window.clearTimeout(cleanupTimerRef.current);

      // Compute origin column so the fluted-glass wave radiates from the ThemeSwitch button
      const originPct = origin ? Math.max(0, Math.min(1, origin.x / window.innerWidth)) : 0.78;
      const originIdx = Math.round(originPct * (SLAT_COUNT - 1));

      const overlay = document.createElement('div');
      overlay.id = 'kaivalya-fluted-transition';
      overlay.className = `fluted-shutter-overlay ${
        next === 'dark' ? 'fluted-shutter--to-dark' : 'fluted-shutter--to-light'
      }`;
      overlay.setAttribute('aria-hidden', 'true');

      for (let i = 0; i < SLAT_COUNT; i++) {
        const slat = document.createElement('div');
        slat.className = 'fluted-shutter-slat';
        const dist = Math.abs(i - originIdx);
        // Slower, luxurious alternating cascade radiating from the toggle column
        const delayMs = dist * 34;
        slat.style.setProperty('--slat-delay', `${delayMs}ms`);
        slat.style.setProperty('--slat-dir', i % 2 === 0 ? 'top' : 'bottom');
        overlay.appendChild(slat);
      }

      // Centered poetic editorial whisper with bespoke per-phrase kinetic word choreography
      const phrases = next === 'dark' ? DARK_WHISPERS : LIGHT_WHISPERS;
      const spec = phrases[whisperIdxRef.current % phrases.length];
      whisperIdxRef.current += 1;

      const caption = document.createElement('div');
      caption.className = `fluted-shutter-caption fluted-motion--${spec.motion}`;

      const mark = document.createElement('span');
      mark.className = 'fluted-shutter-mark';
      mark.textContent = 'कैवल्य';

      const phrase = document.createElement('p');
      phrase.className = 'fluted-shutter-phrase';
      phrase.setAttribute('aria-label', spec.text);

      spec.text.split(' ').forEach((word, idx) => {
        const span = document.createElement('span');
        span.className = 'fluted-word';
        span.style.setProperty('--word-delay', `${200 + idx * 115}ms`);
        span.textContent = word;
        phrase.appendChild(span);
      });

      const rule = document.createElement('span');
      rule.className = 'fluted-shutter-rule';

      caption.appendChild(mark);
      caption.appendChild(phrase);
      caption.appendChild(rule);
      overlay.appendChild(caption);

      document.body.appendChild(overlay);

      // Swap theme seamlessly at the exact midpoint while all glass slats cover the viewport
      transitionTimerRef.current = window.setTimeout(() => {
        applyThemeToDom(next);
        setThemeState(next);
      }, 820);

      // Remove overlay cleanly after the final slat finishes retracting
      cleanupTimerRef.current = window.setTimeout(() => {
        overlay.remove();
      }, 2120);
    },
    [theme, applyThemeToDom],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
