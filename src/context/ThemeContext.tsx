import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';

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

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 32;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      // Clean optical eclipse ripple synced with the circular iris reveal
      const spawnHalo = () => {
        const ring = document.createElement('div');
        ring.className = `theme-eclipse-ring ${
          next === 'dark' ? 'theme-eclipse-ring--dark' : 'theme-eclipse-ring--light'
        }`;
        ring.style.left = `${x}px`;
        ring.style.top = `${y}px`;
        ring.style.setProperty('--eclipse-size', `${Math.ceil(maxRadius * 2)}px`);
        ring.setAttribute('aria-hidden', 'true');
        document.body.appendChild(ring);
        ring.addEventListener('animationend', () => ring.remove(), { once: true });
      };

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      if (prefersReduced || typeof docWithTransition.startViewTransition !== 'function') {
        setThemeState(next);
        return;
      }

      const transition = docWithTransition.startViewTransition(() => {
        flushSync(() => {
          applyThemeToDom(next);
          setThemeState(next);
        });
      });

      spawnHalo();

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 740,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {
          // Safe fallback if transition is interrupted by rapid clicking
        });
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
