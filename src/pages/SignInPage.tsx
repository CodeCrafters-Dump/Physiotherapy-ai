import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { MaterialIcon } from '../components/ui/MaterialIcon';
import {
  getKeepSignedInPreference,
  isSupabaseConfigured,
  setKeepSignedInPreference,
} from '../services/supabase/client';
import { signInWithEmail, signInWithGoogle, signUpWithEmail } from '../services/supabase/auth';
import signinArchImg from '../assets/signin-arch.jpg';

interface SignInPageProps {
  defaultMode?: 'signin' | 'signup';
}

const GoogleIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const SignInPage: React.FC<SignInPageProps> = ({ defaultMode = 'signin' }) => {
  const { settings, updateSettings } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'signup'>(defaultMode);
  const [name, setName] = useState(settings.displayName === 'Guest Mover' ? '' : settings.displayName);
  const [email, setEmail] = useState(settings.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState<boolean>(() => getKeepSignedInPreference());
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const isSignUp = mode === 'signup';

  const handleKeepSignedInChange = (checked: boolean) => {
    setKeepSignedIn(checked);
    setKeepSignedInPreference(checked);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setKeepSignedInPreference(keepSignedIn);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to start Google sign-in.';
      setErrorMsg(message);
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (!isSupabaseConfigured) {
      updateSettings({
        displayName: name.trim() || 'Guest Mover',
        email: email.trim() || settings.email,
      });
      navigate('/dashboard');
      return;
    }

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    if (isSignUp && password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    setKeepSignedInPreference(keepSignedIn);
    try {
      if (isSignUp) {
        const data = await signUpWithEmail(
          email.trim(),
          password,
          name.trim() || email.trim().split('@')[0],
          settings.defaultTargetReps || 12,
        );
        if (data.session) {
          navigate('/dashboard');
        } else {
          setStatusMsg('Check your email to confirm your account, then sign in.');
        }
      } else {
        await signInWithEmail(email.trim(), password);
        navigate('/dashboard');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestContinue = () => {
    updateSettings({
      displayName: name.trim() || settings.displayName || 'Guest Mover',
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen relative flex items-stretch p-3 sm:p-5 lg:p-6">
      <FluidBackdrop variant="light" />

      <div className="relative z-10 w-full max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-stretch">
        {/* Left — Architectural Fine-Art Panel */}
        <aside className="hidden lg:block lg:col-span-6 relative rounded-[32px] overflow-hidden shadow-[0_28px_70px_-24px_rgba(40,28,20,0.28)] border border-white/60 min-h-[640px]">
          <img
            src={signinArchImg}
            alt="Sunlit minimalist travertine and fluted-glass archway with warm apricot light beam"
            className="arch-photo-settle absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1E1612]/60 via-transparent to-[#1E1612]/12"
          />

          <div className="relative z-10 p-9 flex items-center justify-between">
            <Link
              to="/"
              className="font-body text-[12px] font-semibold tracking-[0.28em] uppercase text-white/95 hover:text-white transition-colors"
            >
              Kaivalya
            </Link>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/75">
              Est. 2026
            </span>
          </div>

          <div className="absolute bottom-9 left-9 right-9 z-10 flex items-end justify-between gap-6">
            <p className="font-serif italic text-[36px] xl:text-[42px] leading-[1.02] text-white/95 max-w-[340px]">
              Stillness before motion.
            </p>
            <span className="font-body text-[12px] leading-snug text-white/75 text-right max-w-[180px]">
              Camera processed locally. Video never leaves your device.
            </span>
          </div>
        </aside>

        {/* Right — Open Minimalist Atelier Form */}
        <main className="lg:col-span-6 flex flex-col justify-between rounded-[32px] bg-white/42 backdrop-blur-2xl border border-white/80 ring-1 ring-inset ring-white/65 shadow-[0_24px_60px_-24px_rgba(227,77,50,0.16)] p-7 sm:p-11 lg:p-14">
          {/* Top navigation row */}
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/"
              className="lg:hidden font-body text-[12px] font-semibold tracking-[0.26em] uppercase text-on-surface"
            >
              Kaivalya
            </Link>
            <Link
              to="/"
              className="group ml-auto inline-flex items-center gap-1.5 font-label text-[13px] font-medium text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <MaterialIcon
                name="arrow_back"
                className="text-[15px] transition-transform duration-300 group-hover:-translate-x-0.5"
              />
              <span>Back to home</span>
            </Link>
          </div>

          {/* Centered Form Content */}
          <div className="w-full max-w-[400px] mx-auto my-auto py-8 flex flex-col gap-7">
            <div className="flex flex-col gap-2.5">
              <h1 className="text-[46px] sm:text-[56px] leading-[0.94] tracking-[-0.02em] text-on-surface">
                <span className="block font-serif italic font-normal">
                  {isSignUp ? 'Enter the' : 'Welcome'}
                </span>
                <span className="flex flex-wrap items-baseline gap-x-2.5 font-serif italic font-normal -mt-1">
                  <span>{isSignUp ? 'studio,' : 'back to'}</span>
                  <span className="font-script not-italic font-normal text-[60px] sm:text-[72px] leading-[0.86] bg-gradient-to-r from-[#FF7B39] via-[#E34D32] to-[#C8375B] bg-clip-text text-transparent pr-2">
                    {isSignUp ? 'quietly.' : 'balance.'}
                  </span>
                </span>
              </h1>
              <p className="font-body text-[13.5px] leading-[1.65] text-on-surface-variant">
                Sync sessions and streaks securely across devices with Supabase.
              </p>
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || submitting}
              className="w-full py-3.5 px-5 rounded-full liquid-glass-secondary text-on-surface flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <GoogleIcon />
              <span className="font-label text-[14px] font-semibold">
                {googleLoading ? 'Connecting to Google…' : 'Continue with Google'}
              </span>
            </button>

            {/* Hairline Divider */}
            <div className="flex items-center gap-4">
              <span className="flex-1 h-px bg-ink/12" />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-on-surface-variant/75">
                or email
              </span>
              <span className="flex-1 h-px bg-ink/12" />
            </div>

            {/* Quiet Hairline Underline Mode Switcher */}
            <div
              role="tablist"
              aria-label="Profile mode"
              className="flex items-center gap-7 border-b border-ink/12"
            >
              {[
                { key: 'signin' as const, label: 'Sign in' },
                { key: 'signup' as const, label: 'Create account' },
              ].map((tab) => {
                const active = mode === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setMode(tab.key);
                      setErrorMsg(null);
                      setStatusMsg(null);
                    }}
                    className={`relative pb-3 font-label text-[13px] font-semibold tracking-[0.04em] transition-colors cursor-pointer ${
                      active ? 'text-on-surface' : 'text-on-surface-variant/65 hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`absolute left-0 right-0 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-[#FF8A47] to-[#D93D5E] transition-all duration-300 ${
                        active ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Minimal Bottom-Border Atelier Inputs */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {isSignUp && (
                <label className="flex flex-col gap-1 group">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-on-surface-variant group-focus-within:text-coral transition-colors">
                    Display name
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full py-2.5 bg-transparent border-0 border-b border-ink/20 text-[15.5px] font-body text-on-surface placeholder:text-on-surface-variant/45 focus:border-coral focus:outline-none transition-colors"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1 group">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-on-surface-variant group-focus-within:text-coral transition-colors">
                  Email
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full py-2.5 bg-transparent border-0 border-b border-ink/20 text-[15.5px] font-body text-on-surface placeholder:text-on-surface-variant/45 focus:border-coral focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1 group">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-on-surface-variant group-focus-within:text-coral transition-colors">
                  Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                    className="w-full py-2.5 pr-9 bg-transparent border-0 border-b border-ink/20 text-[15.5px] font-body text-on-surface placeholder:text-on-surface-variant/45 focus:border-coral focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-0 p-1.5 text-on-surface-variant/65 hover:text-coral transition-colors cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                  >
                    <MaterialIcon
                      name={showPassword ? 'visibility_off' : 'visibility'}
                      className="text-[19px]"
                    />
                  </button>
                </div>
              </label>

              {/* Keep me signed in toggle (applies to both Google & Email) */}
              <label className="flex items-start gap-2.5 cursor-pointer select-none pt-0.5 group">
                <span className="relative flex items-center justify-center mt-0.5">
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => handleKeepSignedInChange(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="w-[17px] h-[17px] rounded-[5px] border border-ink/25 bg-white/70 peer-checked:bg-gradient-to-br peer-checked:from-[#FF7B39] peer-checked:to-[#D93D5E] peer-checked:border-transparent transition-all flex items-center justify-center shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-coral peer-focus-visible:ring-offset-1">
                    <MaterialIcon
                      name="check"
                      className={`text-[12px] text-white font-bold transition-opacity ${
                        keepSignedIn ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </span>
                </span>
                <span className="flex flex-col leading-snug">
                  <span className="font-label text-[13px] font-medium text-on-surface group-hover:text-primary transition-colors">
                    Keep me signed in on this device
                  </span>
                  <span className="font-body text-[11.5px] text-on-surface-variant/85">
                    {keepSignedIn
                      ? 'Stays signed in even after closing this browser.'
                      : 'You will be signed out when you close this tab.'}
                  </span>
                </span>
              </label>

              {errorMsg && (
                <p
                  role="alert"
                  className="font-body text-[13px] text-error bg-error/10 border border-error/20 rounded-xl px-3.5 py-2.5"
                >
                  {errorMsg}
                </p>
              )}

              {statusMsg && (
                <p className="font-body text-[13px] text-on-success-container bg-success-container/80 border border-success/20 rounded-xl px-3.5 py-2.5">
                  {statusMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || googleLoading}
                className="group w-full py-3.5 rounded-full liquid-glass-primary flex items-center justify-center gap-2 cursor-pointer mt-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className="font-label text-[14px] font-semibold">
                  {submitting
                    ? 'Please wait…'
                    : isSignUp
                      ? 'Create account'
                      : 'Sign in with email'}
                </span>
                <MaterialIcon
                  name="arrow_forward"
                  className="text-[17px] transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleGuestContinue}
                className="font-label text-[13px] font-medium text-on-surface-variant hover:text-on-surface underline underline-offset-4 cursor-pointer"
              >
                Continue as guest
              </button>
              <Link
                to="/exercises/squat"
                className="group inline-flex items-center gap-1.5 font-label text-[13px] font-medium text-primary hover:opacity-80 transition-opacity"
              >
                <span>Try Squat tracker</span>
                <MaterialIcon
                  name="arrow_forward"
                  className="text-[14px] transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>

          <p className="font-body text-[11.5px] text-on-surface-variant/80">
            General movement feedback only · Not medical advice.
          </p>
        </main>
      </div>
    </div>
  );
};
