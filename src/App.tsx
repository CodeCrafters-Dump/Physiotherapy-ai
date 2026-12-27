import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { IntroPreloader } from './components/ui/IntroPreloader';
import { PageTransition } from './components/ui/PageTransition';
import { CameraSetupPage } from './pages/CameraSetupPage';
import { ExerciseInstructionPage } from './pages/ExerciseInstructionPage';
import { ExerciseLibraryPage } from './pages/ExerciseLibraryPage';
import { HomeDashboardPage } from './pages/HomeDashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LiveTrackingPage } from './pages/LiveTrackingPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { ProgressPage } from './pages/ProgressPage';
import { SessionHistoryPage } from './pages/SessionHistoryPage';
import { SessionResultsPage } from './pages/SessionResultsPage';
import { SignInPage } from './pages/SignInPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppProvider>
        <IntroPreloader />
        <BrowserRouter>
          <PageTransition>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/sign-in" element={<SignInPage defaultMode="signin" />} />
              <Route path="/sign-up" element={<SignInPage defaultMode="signup" />} />
              <Route path="/dashboard" element={<HomeDashboardPage />} />
              <Route path="/exercises" element={<ExerciseLibraryPage />} />
              <Route path="/exercises/:exerciseId" element={<ExerciseInstructionPage />} />
              <Route path="/exercises/:exerciseId/setup" element={<CameraSetupPage />} />
              <Route path="/exercises/:exerciseId/track" element={<LiveTrackingPage />} />
              <Route path="/sessions/:sessionId" element={<SessionResultsPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/history" element={<SessionHistoryPage />} />
              <Route path="/settings" element={<ProfileSettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </PageTransition>
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
};

export default App;
