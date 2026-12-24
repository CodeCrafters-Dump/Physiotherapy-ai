# Kaivalya

**Move, made *effortless*.**

Kaivalya is an in-browser AI physiotherapy and movement guidance web app. It uses real-time **MediaPipe Pose** tracking directly on the user's device to monitor posture, evaluate joint alignment, and count repetitions — with **zero video recorded or uploaded** by default.

---

## Features

- **In-Browser AI Pose Tracking**: Real-time 33-landmark body tracking powered by `@mediapipe/tasks-vision`, running completely client-side.
- **Smart Repetition Counting**: Uses actual hip and knee angle thresholds so only controlled, completed repetitions count (full live tracking currently enabled for **Bodyweight Squat**).
- **Live Form Feedback**: Clear, encouraging cues and skeleton overlay feedback (`PoseCanvasOverlay`) while moving.
- **Camera Setup Verification**: Guided pre-session check for framing, body visibility, lighting, and pose confidence.
- **Local Session & Progress Tracking**: Rep counts, form score trends, streaks, and session history stored locally in `localStorage`.
- **Privacy by Design**: Raw camera frames are never saved or sent to an external server.
- **Editorial Glassmorphic UI**:
  - Animated fluted-glass fluid background (`FluidBackdrop`) with light and dark variants.
  - Floating frosted-glass navigation capsule (`Navbar`) with a magnetic sliding pill indicator and animated shimmer rim.
  - Orange-backlit translucent glass buttons and `IntersectionObserver`-driven scroll reveals (`Reveal`, `ScrollProgressBar`).
  - Full `prefers-reduced-motion` support.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 18 + TypeScript 5 |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 3 + custom CSS glassmorphism & keyframe animations |
| Routing | React Router v6 |
| Pose Estimation | `@mediapipe/tasks-vision` (MediaPipe Pose) |
| Storage | Browser `localStorage` |
| Typography | `Cormorant Garamond`, `Allura`, `Poppins`, `Red Hat Mono` |

---

## Project Structure

```text
├── index.html                        # Entry HTML & Google Fonts
├── tailwind.config.js                # Custom colors, typography & spacing tokens
├── vite.config.ts                    # Vite configuration
└── src/
    ├── App.tsx                       # Route definitions
    ├── main.tsx                      # React root mount
    ├── index.css                     # Fluted backdrop, glass buttons & animations
    ├── vite-env.d.ts                 # Vite client asset type declarations
    ├── assets/                       # Local studio hero & step photography
    │   ├── hero-sculpture.jpg
    │   ├── step-1.jpg
    │   ├── step-2.jpg
    │   └── step-3.jpg
    ├── components/
    │   ├── layout/
    │   │   ├── AppShell.tsx          # Sidebar/bottom nav shell for app pages
    │   │   ├── FluidBackdrop.tsx     # Animated fluted-glass fluid background
    │   │   └── Navbar.tsx            # Floating animated glass pill navbar
    │   ├── pose/
    │   │   └── PoseCanvasOverlay.tsx # Real-time skeleton & landmark overlay
    │   └── ui/
    │       ├── DisclaimerBanner.tsx  # Non-medical-advice disclaimer
    │       ├── MaterialIcon.tsx      # Material Symbols icon wrapper
    │       ├── Reveal.tsx            # Scroll-reveal & ScrollProgressBar
    │       └── ScoreRing.tsx         # Circular SVG form score ring
    ├── context/
    │   └── AppContext.tsx            # Global app state (sessions, settings)
    ├── data/
    │   └── exercises.ts              # Exercise catalog & instructions
    ├── pages/
    │   ├── LandingPage.tsx           # Editorial landing page
    │   ├── SignInPage.tsx            # Local sign-in view
    │   ├── HomeDashboardPage.tsx     # User dashboard & streaks
    │   ├── ExerciseLibraryPage.tsx   # Browseable exercise catalog
    │   ├── ExerciseInstructionPage.tsx
    │   ├── CameraSetupPage.tsx       # Camera framing & confidence check
    │   ├── LiveTrackingPage.tsx      # Dark-mode live AI tracking studio
    │   ├── SessionResultsPage.tsx    # Post-session summary & score
    │   ├── ProgressPage.tsx          # Trends & consistency view
    │   ├── SessionHistoryPage.tsx    # Past sessions log
    │   └── ProfileSettingsPage.tsx   # Preferences & local privacy settings
    ├── services/
    │   ├── pose/
    │   │   ├── geometry.ts           # Vector & joint-angle helpers
    │   │   ├── poseEngine.ts         # MediaPipe Pose initialization
    │   │   └── squatAnalyzer.ts      # Squat phase, depth & rep state machine
    │   └── storage/
    │       └── sessionRepository.ts  # localStorage persistence & streak logic
    └── types/
        ├── exercise.ts
        ├── pose.ts
        └── session.ts
```

---

## Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` | `LandingPage` | Marketing & editorial showcase |
| `/sign-in` | `SignInPage` | Sign-in screen |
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

## Getting Started

### Prerequisites

- **Node.js** 18+ (recommended)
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

Open the local URL printed by Vite (typically `http://localhost:5173`).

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

- **Privacy**: Camera inference runs locally inside your browser using MediaPipe Pose. Raw video is **never recorded or uploaded**. Only session metadata (rep counts, scores, timestamps) and user preferences are stored locally in `localStorage`.
- **Medical Disclaimer**: Kaivalya provides general movement and exercise form feedback only. It is **not medical advice** and does not replace evaluation or guidance from a licensed physiotherapist or healthcare professional.

---

## License

© 2026 Kaivalya Movement Technologies.
