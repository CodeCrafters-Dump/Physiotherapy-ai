import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FluidBackdrop } from '../components/layout/FluidBackdrop';
import { BrandMark } from '../components/layout/AppShell';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';

export const SignInPage: React.FC = () => {
  const { settings, updateSettings } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState(settings.displayName);
  const [email, setEmail] = useState(settings.email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      displayName: name.trim() || 'Guest Mover',
      email: email.trim() || settings.email,
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 relative">
      <FluidBackdrop variant="light" />

      {/* Left Side */}
      <aside className="lg:col-span-6 bg-gradient-to-br from-ivory/80 via-primary-container/70 to-surface-container-low/80 backdrop-blur-xl p-gutter-xl flex flex-col justify-between min-h-[280px] lg:min-h-screen border-b lg:border-b-0 lg:border-r border-outline-variant/80 apple-enter">
        <Link to="/" className="self-start">
          <BrandMark />
        </Link>

        <div className="my-auto py-gutter-xl flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 360 320"
            className="w-full max-w-sm h-auto"
            role="img"
            aria-label="Abstract body-pose alignment dots"
          >
            <polyline points="180,54 176,120 144,178 134,254" fill="none" stroke="#141414" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="4 4" />
            <polyline points="176,120 218,176 232,254" fill="none" stroke="#141414" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="4 4" />
            <polyline points="130,118 176,120 226,112" fill="none" stroke="#141414" strokeOpacity="0.22" strokeWidth="2" />
            <circle cx="180" cy="54" r="7" fill="#E34D32" />
            <circle cx="176" cy="120" r="8" fill="#E34D32" />
            <circle cx="130" cy="118" r="5" fill="#141414" />
            <circle cx="226" cy="112" r="5" fill="#141414" />
            <circle cx="144" cy="178" r="14" fill="#E34D32" fillOpacity="0.25" className="animate-pose-dot" />
            <circle cx="144" cy="178" r="7" fill="#E34D32" />
            <circle cx="218" cy="176" r="7" fill="#E34D32" />
            <circle cx="134" cy="254" r="6" fill="#141414" />
            <circle cx="232" cy="254" r="6" fill="#141414" />
          </svg>
          <p className="font-headline text-headline-sm text-on-surface text-center max-w-sm mt-gutter-md text-balance">
            Calm, private form feedback for every daily movement.
          </p>
        </div>

        <DisclaimerBanner />
      </aside>

      {/* Right Side */}
      <main className="lg:col-span-6 flex items-center justify-center p-gutter-lg md:p-gutter-xl">
        <div className="w-full max-w-md bg-surface-container-lowest/80 backdrop-blur-xl rounded-xl border border-outline-variant/80 p-gutter-xl shadow-lg flex flex-col gap-gutter-lg apple-enter apple-delay-1">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface">
              Welcome to Kaivalya
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Local demo profile — no account or password required yet. Your sessions stay in this browser.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Display name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-gutter-md py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-coral focus:ring-2 focus:ring-blush focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Email (optional)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-gutter-md py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-coral focus:ring-2 focus:ring-blush focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg liquid-glass-primary cursor-pointer mt-gutter-xs"
            >
              Continue to dashboard
            </button>
          </form>

          <div className="flex flex-col items-center gap-gutter-sm pt-gutter-xs text-center">
            <Link to="/exercises/squat" className="font-label text-label-lg text-primary hover:underline">
              Jump straight to Squat tracker
            </Link>
            <p className="font-body text-body-sm text-on-surface-variant">
              Camera analysis runs live on your device. Video is never saved by default.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
