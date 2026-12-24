import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  localSessionRepository,
} from '../services/storage/sessionRepository';
import type { SessionRecord, UserProfileSettings } from '../types/session';

interface AppContextValue {
  sessions: SessionRecord[];
  settings: UserProfileSettings;
  addSession: (session: SessionRecord) => void;
  deleteSession: (id: string) => void;
  clearSessions: () => void;
  updateSettings: (partial: Partial<UserProfileSettings>) => void;
  getSessionById: (id: string | undefined) => SessionRecord | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessions, setSessions] = useState<SessionRecord[]>(() =>
    localSessionRepository.getAllSessions()
  );
  const [settings, setSettings] = useState<UserProfileSettings>(() =>
    localSessionRepository.getSettings()
  );

  const addSession = useCallback((session: SessionRecord) => {
    localSessionRepository.saveSession(session);
    setSessions(localSessionRepository.getAllSessions());
  }, []);

  const deleteSession = useCallback((id: string) => {
    localSessionRepository.deleteSession(id);
    setSessions(localSessionRepository.getAllSessions());
  }, []);

  const clearSessions = useCallback(() => {
    localSessionRepository.clearAllSessions();
    setSessions([]);
  }, []);

  const updateSettings = useCallback((partial: Partial<UserProfileSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      localSessionRepository.saveSettings(next);
      return next;
    });
  }, []);

  const getSessionById = useCallback(
    (id: string | undefined) => {
      if (!id) return undefined;
      return sessions.find((s) => s.id === id);
    },
    [sessions]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      sessions,
      settings,
      addSession,
      deleteSession,
      clearSessions,
      updateSettings,
      getSessionById,
    }),
    [sessions, settings, addSession, deleteSession, clearSessions, updateSettings, getSessionById]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
