# Kaivalya · कैवल्य

**Move, made *effortless*.**

**Live App:** [https://kaivalya-physio.vercel.app](https://kaivalya-physio.vercel.app)

Kaivalya is an in-browser AI physiotherapy and movement guidance web app built by **CodeCrafters**. It uses real-time **MediaPipe Pose** tracking directly on the user's device to monitor posture, evaluate joint alignment, and count repetitions — with **zero video recorded or uploaded**.

---

## Features

- **In-Browser AI Pose Tracking**: Real-time 33-landmark body tracking powered by `@mediapipe/tasks-vision`, running completely client-side.
- **Smart Repetition Counting**: Uses actual hip and knee angle thresholds so only controlled, completed repetitions count (full live tracking currently enabled for **Bodyweight Squat**).
- **Live Form Feedback**: Clear, encouraging cues and skeleton overlay feedback (`PoseCanvasOverlay`) while moving.
- **Camera Setup Verification**: Guided pre-session check for framing, body visibility, lighting, and pose confidence.
- **Supabase Authentication & Cloud Sync**:
  - Continue with **Google OAuth**.
  - **Email Login Code (6-digit OTP)** with a 3D animated **Domino OTP** verification input (`DominoOtpInput`).
  - **Email & Password** sign-in and account creation (`PasswordAtelierInput`) with mandatory OTP verification on signup.
  - **Cloudflare Turnstile** bot-protection support (`TurnstileWidget`).
  - Adaptive **Keep me signed in** storage (`localStorage` vs `sessionStorage`).
  - Graceful guest / offline mode when Supabase credentials are not configured.
- **Dot-Matrix Glowing Theme Switch (`ThemeSwitch`)**:
  - Crisp pixel-grid **Sun (left / light)** ↔ **Moon (right / dark)** toggle embedded in the navbar and auth page.
  - HiDPI `<canvas>` particle-scatter morph transition with a traveling luminous perimeter beam.
  - Persistent light/dark theme (`ThemeContext`) with full dark-mode support across the fluted-glass backdrop, navbar, cards, auth page, and footer, plus dynamic mobile `theme-color` syncing.
- **Editorial Glassmorphic UI**:
  - Animated fluted-glass fluid background (`FluidBackdrop`) with light and dark variants and mobile 60fps optimizations.
  - Floating frosted-glass navigation capsule (`Navbar`) with magnetic sliding pill indicator and animated shimmer rim.
  - Scroll-choreographed process showcase (`ProcessShowcase`), editorial footer (`EditorialFooter`) with animated `< built by CodeCrafters >` signature line, and full `prefers-reduced-motion` support.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 18 + TypeScript 5 |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 3 + custom CSS glassmorphism & keyframe animations |
| Routing | React Router v6 |
| Auth & Database | Supabase (`@supabase/supabase-js`) + Cloudflare Turnstile |
| Pose Estimation | `@mediapipe/tasks-vision` (MediaPipe Pose) |
| Deployment | Vercel (`https://kaivalya-physio.vercel.app`) |
| Typography | `Cormorant Garamond`, `Allura`, `Poppins`, `Red Hat Mono`, `Samarkan`, `Noto Serif Devanagari` |

---

## Project Structure

```text
├── index.html                        # Entry HTML, fonts & viewport config
├── tailwind.config.js                # Custom colors, typography & dark mode config
├── vercel.json                       # SPA rewrite rules for Vercel
├── vite.config.ts                    # Vite configuration
└── src/
    ├── App.tsx                       # Providers & route definitions
    ├── main.tsx                      # React root mount
    ├── index.css                     # Fluted backdrop, theme beam & dark mode tokens
    ├── assets/                       # High-res local studio photography
    │   ├── hero-sculpture.jpg        # 1024×1024
    │   ├── signin-arch.jpg           # 864×1152
    │   ├── step-1.jpg                # 1344×756
    │   ├── step-2.jpg                # 1344×756
    │   └── step-3.jpg                # 1344×756
    ├── components/
    │   ├── layout/
    │   │   ├── AppShell.tsx          # Sidebar / bottom nav shell for app pages
    │   │   ├── EditorialFooter.tsx   # Footer with animated < built by CodeCrafters >
    │   │   ├── FluidBackdrop.tsx     # Animated fluted-glass fluid background (light/dark)
    │   │   └── Navbar.tsx            # Floating glass pill navbar with ThemeSwitch
    │   ├── pose/
    │   │   └── PoseCanvasOverlay.tsx # Real-time skeleton & landmark overlay
    │   └── ui/
    │       ├── DisclaimerBanner.tsx  # Non-medical-advice disclaimer
    │       ├── DominoOtpInput.tsx    # Animated 6-digit Domino OTP input
    │       ├── HeroPostureVisual.tsx # Animated Coming soon letter-decode visual
    │       ├── KaivalyaLogo.tsx      # Bilingual brand lockup (light/dark aware)
    │       ├── MaterialIcon.tsx      # Material Symbols icon wrapper
    │       ├── PageTransition.tsx    # Smooth editorial route transitions
    │       ├── PasswordAtelierInput.tsx
    │       ├── ProcessShowcase.tsx   # Scroll-choreographed 3-step arch showcase
    │       ├── Reveal.tsx            # Scroll-reveal & ScrollProgressBar
    │       ├── ScoreRing.tsx         # Circular SVG form score ring
    │       ├── ThemeSwitch.tsx       # Dot-matrix particle morph theme toggle
    │       └── TurnstileWidget.tsx   # Cloudflare Turnstile captcha widget
    ├── context/
    │   ├── AppContext.tsx            # Auth, cloud/local sessions & settings state
    │   └── ThemeContext.tsx          # Persistent light/dark theme state
    ├── data/
    │   └── exercises.ts              # Exercise catalog & instructions
    ├── pages/
    │   ├── LandingPage.tsx           # Editorial landing page
    │   ├── SignInPage.tsx            # Google, OTP & Password authentication
    │   ├── HomeDashboardPage.tsx     # User dashboard & streaks
    │   ├── ExerciseLibraryPage.tsx   # Browseable exercise catalog
    │   ├── ExerciseInstructionPage.tsx
    │   ├── CameraSetupPage.tsx       # Camera framing & confidence check
    │   ├── LiveTrackingPage.tsx      # Live AI pose tracking studio
    │   ├── SessionResultsPage.tsx    # Post-session summary & score
    │   ├── ProgressPage.tsx          # Trends & consistency view
    │   ├── SessionHistoryPage.tsx    # Past sessions log
    │   └── ProfileSettingsPage.tsx   # Preferences & local privacy settings
    ├── services/
    │   ├── pose/                     # MediaPipe Pose engine & squat analyzer
    │   ├── storage/                  # localStorage session repository
    │   └── supabase/                 # Supabase client, auth & cloud sync
    └── types/
        ├── exercise.ts
        ├── pose.ts
        └── session.ts
```

---

## Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` | `LandingPage` | Editorial showcase & live theme toggle |
| `/sign-in` | `SignInPage` | Sign in (Google, Email OTP, Password) |
| `/sign-up` | `SignInPage` | Create account (Password + OTP verify) |
| `/dashboard` | `HomeDashboardPage` | Overview, quick start & streak |
| `/exercises` | `ExerciseLibraryPage` | Full exercise catalog |
| `/exercises/:exerciseId` | `ExerciseInstructionPage` | Step-by-step instructions & tips |
| `/exercises/:exerciseId/setup` | `CameraSetupPage` | Camera framing & lighting check |
| `/exercises/:exerciseId/track` | `LiveTrackingPage` | Live pose tracking session |
| `/sessions/:sessionId` | `SessionResultsPage` | Completed session breakdown |
| `/progress` | `ProgressPage` | Progress & score trends |
| `/history` | `SessionHistoryPage` | Past session log |
| `/settings` | `ProfileSettingsPage` | Profile & privacy settings |

---

## Environment Variables

Copy `.env.example` to `.env` for local development (and configure the same keys in Vercel Project Settings for production):

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_or_anon_key
VITE_TURNSTILE_SITE_KEY=your_cloudflare_turnstile_site_key
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** 9+
- A modern browser with webcam access (Chrome, Edge, Safari, Firefox)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/CodeCrafters-Dump/Physiotherapy-ai.git
cd Physiotherapy-ai

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) and build for production into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Supported Exercises

- **Bodyweight Squat** — *Full live AI pose tracking & rep counting*
- **Glute Bridge** — *Guided instructions (live tracking coming soon)*
- **Straight Leg Raise** — *Guided instructions (live tracking coming soon)*
- **Forward Lunge** — *Guided instructions (live tracking coming soon)*
- **Side Leg Raise** — *Guided instructions (live tracking coming soon)*
- **Wall Sit** — *Guided instructions (live tracking coming soon)*

---

## Privacy & Disclaimer

- **Privacy**: Camera inference runs locally inside your browser using MediaPipe Pose. Raw video is **never recorded or uploaded**. Only session metadata (rep counts, scores, timestamps) and user preferences are stored locally (and synced to Supabase only when signed in).
- **Medical Disclaimer**: Kaivalya provides general movement and exercise form feedback only. It is **not medical advice** and does not replace evaluation or guidance from a licensed physiotherapist or healthcare professional.

---

`< built by CodeCrafters >` · © 2026 Kaivalya Movement Technologies.
