import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { localSessionRepository } from '../services/storage/sessionRepository';
import { supabase } from '../services/supabase/client';
import { signOutUser } from '../services/supabase/auth';
import {
  clearUserSessions,
  deleteUserSession,
  ensureUserProfile,
  fetchUserSessions,
  saveUserSession,
  updateUserProfile,
} from '../services/supabase/supabaseSessionRepository';
import type { SessionRecord, UserProfileSettings } from '../types/session';

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  sessions: SessionRecord[];
  settings: UserProfileSettings;
  addSession: (session: SessionRecord) => void;
  deleteSession: (id: string) => void;
  clearSessions: () => void;
  updateSettings: (partial: Partial<UserProfileSettings>) => void;
  getSessionById: (id: string | undefined) => SessionRecord | undefined;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(supabase));
  const [sessions, setSessions] = useState<SessionRecord[]>(() =>
    localSessionRepository.getAllSessions(),
  );
  const [settings, setSettings] = useState<UserProfileSettings>(() =>
    localSessionRepository.getSettings(),
  );

  // Sync Supabase auth state and load user's cloud profile & sessions
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    const loadCloudData = async (authUser: User) => {
      const metadataName =
        (authUser.user_metadata?.full_name as string | undefined) ||
        (authUser.user_metadata?.name as string | undefined) ||
        authUser.email?.split('@')[0] ||
        'Guest Mover';
      const metadataGoal = Number(authUser.user_metadata?.default_target_reps);

      const profile = await ensureUserProfile(authUser.id, {
        displayName: metadataName,
        email: authUser.email || '',
        ...(Number.isFinite(metadataGoal) && metadataGoal > 0
          ? { defaultTargetReps: metadataGoal }
          : {}),
      });

      if (mounted && profile) {
        setSettings(profile);
        localSessionRepository.saveSettings(profile);
      }

      const cloudSessions = await fetchUserSessions(authUser.id);
      if (mounted) {
        setSessions(cloudSessions);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        loadCloudData(currentUser).finally(() => {
          if (mounted) setAuthLoading(false);
        });
      } else {
        setAuthLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        void loadCloudData(nextUser);
      } else {
        setSessions(localSessionRepository.getAllSessions());
        setSettings(localSessionRepository.getSettings());
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const addSession = useCallback(
    (session: SessionRecord) => {
      localSessionRepository.saveSession(session);
      setSessions((prev) => [session, ...prev.filter((s) => s.id !== session.id)]);

      if (user) {
        void saveUserSession(user.id, session).then((saved) => {
          if (saved && saved.id !== session.id) {
            setSessions((prev) => prev.map((s) => (s.id === session.id ? saved : s)));
          }
        });
      }
    },
    [user],
  );

  const deleteSession = useCallback(
    (id: string) => {
      localSessionRepository.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));

      if (user) {
        void deleteUserSession(user.id, id);
      }
    },
    [user],
  );

  const clearSessions = useCallback(() => {
    localSessionRepository.clearAllSessions();
    setSessions([]);

    if (user) {
      void clearUserSessions(user.id);
    }
  }, [user]);

  const updateSettings = useCallback(
    (partial: Partial<UserProfileSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        localSessionRepository.saveSettings(next);
        if (user) {
          void updateUserProfile(user.id, next);
        }
        return next;
      });
    },
    [user],
  );

  const getSessionById = useCallback(
    (id: string | undefined) => {
      if (!id) return undefined;
      return sessions.find((s) => s.id === id);
    },
    [sessions],
  );

  const signOut = useCallback(async () => {
    await signOutUser();
    setUser(null);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      authLoading,
      sessions,
      settings,
      addSession,
      deleteSession,
      clearSessions,
      updateSettings,
      getSessionById,
      signOut,
    }),
    [
      user,
      authLoading,
      sessions,
      settings,
      addSession,
      deleteSession,
      clearSessions,
      updateSettings,
      getSessionById,
      signOut,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
