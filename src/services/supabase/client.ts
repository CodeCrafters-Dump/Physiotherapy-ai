import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const KEEP_SIGNED_IN_KEY = 'kaivalya_keep_signed_in';

export function getKeepSignedInPreference(): boolean {
  try {
    const saved = window.localStorage.getItem(KEEP_SIGNED_IN_KEY);
    // Default to true so users stay signed in on their device unless they opt out
    return saved !== 'false';
  } catch {
    return true;
  }
}

export function setKeepSignedInPreference(keepSignedIn: boolean): void {
  try {
    window.localStorage.setItem(KEEP_SIGNED_IN_KEY, String(keepSignedIn));
  } catch {
    // Ignore storage errors (e.g. restricted private browsing)
  }
}

const adaptiveAuthStorage = {
  getItem(key: string): string | null {
    try {
      const preferred = getKeepSignedInPreference() ? window.localStorage : window.sessionStorage;
      const fallback = getKeepSignedInPreference() ? window.sessionStorage : window.localStorage;
      return preferred.getItem(key) ?? fallback.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      if (getKeepSignedInPreference()) {
        window.sessionStorage.removeItem(key);
        window.localStorage.setItem(key, value);
      } else {
        window.localStorage.removeItem(key);
        window.sessionStorage.setItem(key, value);
      }
    } catch {
      // Ignore storage errors
    }
  },
  removeItem(key: string): void {
    try {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  },
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: adaptiveAuthStorage,
      },
    })
  : null;
