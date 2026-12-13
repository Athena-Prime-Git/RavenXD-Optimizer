# RavenXD Optimizer

> **Optimize · Boost · Dominate** — A mobile-first Battle Royale touch calibration, reflex training, and gaming utility Progressive Web App (PWA) designed for fast-paced shooter titles.

RavenXD Optimizer combines real browser-based multi-touch diagnostics, aim-reflex drills, profile management, and offline PWA support with a non-root tactical gaming dashboard. It does **not** modify game files, inject code, or violate game policies.

---

## Core Capabilities: Functional vs. Simulated

Because RavenXD Optimizer runs inside a browser/PWA sandbox without root access or native Android system APIs, features are split cleanly between **working web/PWA functionality** and **UI simulations**:

### Fully Functional in the Current Web/PWA Environment
- **Launch Splash Screen & App Shell:** Immediate edge-to-edge pre-hydration splash display (`#boot-splash` + `SplashScreen.tsx`) with aspect-aware scaling, non-blocking resource checks, smooth fade transition, and single-launch session behavior.
- **Offline PWA Support:** Service Worker (`public/sw.js`, cache `ravenxd-cache-v4`) precaches the app shell, Web App Manifest, icons, splash artwork, and built Vite JS/CSS bundles on install for offline launches.
- **Interactive Touch Lab — Test Arena:**
  - Real multi-touch and pointer coordinate tracking (`PointerEvent` with `pointerId` rings).
  - 5-second Tap Speed Test (`taps/sec`) and live swipe velocity (`px/s`) measurement.
  - 8-target Aim Reflex Drill timed with `performance.now()`.
  - Persistent Test History stored in `localStorage` (`ravenxd_test_history_v2`, up to 20 entries).
- **Custom Profiles & Per-Game Configuration Storage:** Create, select, and delete custom sensitivity profiles (`ravenxd_profiles_v2`) and save per-game configurations (`ravenxd_games_v2`) including auto-boost flags, assigned profiles, DNS presets, and sensitivity override values.
- **Device Feedback & Visual Modes:**
  - Tactile vibration feedback via `navigator.vibrate()` on supported mobile browsers.
  - In-app **Night Gaming Mode** warm color filter.
  - Responsive **Phone Frame / Wide View** layout toggle.
- **Backup & Restore:** Export local settings, profiles, game configs, and test history to JSON (`ravenxd-backup-YYYY-MM-DD.json`) and restore backups from file.

### UI Simulations & Visual Telemetry Only
- **Dashboard Telemetry (`CPU LOAD`, `RAM USAGE`, `EST. FPS`, `TEMP`):** Periodic simulated fluctuations (`2000ms` interval) and static UI metrics (`36°C`, `CPU OPT 78%`, `GPU RENDER 45fps`).
- **One-Tap Boost, Emergency Fix & Optimization Engine Toggles:** Visual feedback, confetti animation, and simulated metric adjustments; does **not** free OS memory, boost CPU/GPU clocks, or kill background Android processes.
- **Touch Sensitivity & Pointer Speed Sliders:** Adjust in-app telemetry formulas (`Combat Score` and estimated touch latency) and local profile presets; does **not** change Android system `POINTER_SPEED` or hardware touch polling rate.
- **Ping Monitor, Radar & Gaming DNS Presets:** Plots simulated latency around the selected preset's baseline (`Google`, `Cloudflare`, `Gaming Asia`, `Gaming EU`, `Gaming NA`); does **not** run ICMP probes or alter system/VPN DNS routing.
- **Game Detection, Launcher & Floating HUD:** Displays a curated list of 9 Battle Royale titles, launches an interactive in-app target-practice simulation rather than external Android APKs, and renders the floating HUD/crosshair strictly inside the RavenXD viewport.
- **Smart Settings & AI Hardware Tuner:** Uses available Chromium properties (`navigator.deviceMemory`, `navigator.hardwareConcurrency`) with defaults to suggest a sensitivity tier; toggles such as **Focus Mode**, **Edge Rejection**, **Palm Rejection**, **Thermal Throttle Guard**, and **FPS Stabilizer** are stored as UI preferences without OS-level hooks.

---

## Architecture & Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 19 + TypeScript |
| **Build Tool** | Vite 8 (`@vitejs/plugin-react`) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **UI & Animation** | `lucide-react`, `motion`, `canvas-confetti` |
| **Persistence** | Browser `localStorage` (`src/utils/storage.ts`) + JSON import/export |
| **PWA Layer** | `public/manifest.json` + `public/sw.js` (stale-while-revalidate & offline fallback) |
| **APK Readiness** | Starter `capacitor.config.json` (`com.ravenxd.optimizer`, `webDir: "dist"`) |

### Project Structure

```text
├── index.html                   # PWA metadata, pre-hydration #boot-splash & SW registration
├── capacitor.config.json        # Starter Capacitor config pointing to dist/
├── public/
│   ├── manifest.json            # Standalone PWA manifest & app icons
│   ├── sw.js                    # Service Worker (offline asset precaching)
│   └── assets/aistudio/         # Splash screen artwork and app icon assets
└── src/
    ├── App.tsx                  # Root state, tabs, telemetry loop, backup & splash lifecycle
    ├── components/
    │   ├── SplashScreen.tsx     # Edge-to-edge animated launch splash overlay
    │   ├── Header.tsx           # Status strip, Tournament/Boost badges & Install/APK trigger
    │   ├── BottomNav.tsx        # 5-tab mobile navigation & floating HUD toggle
    │   ├── DashboardTab.tsx     # Combat Score ring, performance cards & in-game panel preview
    │   ├── TouchLabTab.tsx      # Sensitivity presets, sliders & multi-touch Test Arena
    │   ├── BoostTab.tsx         # Anti-Lag engine toggles, Ping History graph & DNS presets
    │   ├── GamesTab.tsx         # Custom profiles & 9-game Battle Royale launcher list
    │   ├── SettingsTab.tsx      # Power mode, touch/smart toggles, AI Tuner & test history
    │   ├── FloatingGameOverlay.tsx
    │   ├── GameConfigModal.tsx
    │   ├── GameLaunchSimulationModal.tsx
    │   ├── CreateProfileModal.tsx
    │   └── PublishModal.tsx
    ├── hooks/
    │   └── usePWAInstall.ts     # beforeinstallprompt & standalone detection hook
    ├── types/
    │   └── index.ts
    └── utils/
        ├── optimizer.ts         # Score/latency formulas, defaults & unit-tested helpers
        ├── splash.ts            # Splash launch, readiness & aspect-ratio scaling logic
        └── storage.ts           # localStorage persistence wrappers
```

---

## PWA Installation & Offline Support

### Installing on a Mobile Device (User Guide)
1. Open the deployed RavenXD Optimizer HTTPS URL in **Android Chrome** (or Safari on iOS).
2. In the app header (or **Settings** tab), tap **INSTALL / APK** — or open your browser menu (`⋮` on Android Chrome, **Share** on iOS Safari).
3. Select **Install app** / **Add to Home screen**.
4. RavenXD Optimizer installs with its custom icon and launches in standalone full-screen mode without browser URL bars.

### How Offline Caching Works
- On initial load, `index.html` registers `/sw.js`.
- During installation, `sw.js` caches `/`, `/index.html`, `/manifest.json`, the app icon, the splash image, and the built `/assets/*.js` and `/assets/*.css` files referenced in `index.html`.
- Requests are matched with `{ ignoreVary: true }` and served from cache immediately while refreshing same-origin assets in the background.
- When offline, external Google Fonts CSS cannot be fetched and the UI gracefully falls back to local system fonts.

---

## Development Setup

### Prerequisites
- Node.js 20+ and npm

### Commands

```bash
# Install dependencies
npm install

# Start the development server on port 3000
npm run dev

# Run TypeScript type checking
npm run lint

# Run unit tests (optimizer & splash helpers)
npx tsx --test src/utils/splash.test.ts src/utils/optimizer.test.ts

# Build the production bundle into dist/
npm run build

# Preview the production build locally (recommended for testing Service Worker offline behavior)
npm run preview
```

---

## Current Limitations

- **No Native Android System Optimization:** Standard web apps and PWAs cannot modify Android system pointer speed, CPU/GPU governors, background app memory, or hardware touch polling rates.
- **No Real RAM/CPU Boosting:** Boost and Emergency Fix actions only update simulated UI metrics.
- **No Actual DNS Routing:** Selecting a Gaming DNS preset does not create a local Android `VpnService` tunnel or change device DNS settings.
- **No External Game Launching or Cross-App Overlay:** Launching a game opens an in-app target-practice simulation, and the floating HUD renders only inside the RavenXD browser/PWA window (not on top of external games).
- **Web-Layer Persistence Notes:** Global sensitivity sliders, active profile selection, and active DNS selection reset to defaults on reload unless saved inside a custom profile or per-game configuration; JSON backup import currently restores profiles, games, settings, `pointerSpeed`, and `touchSensitivity`.
- **Native Packaging:** Although `capacitor.config.json` is included, Capacitor npm packages and the native `/android` Gradle wrapper are not yet added to the repository.

---

## Policy & Safety Note

RavenXD Optimizer operates strictly at the web/PWA UI layer and **does not** read, hook, patch, or modify third-party game files or memory.


## Device Capability Foundation

The Android capability architecture is being developed incrementally. The first implementation lives in `src/services/deviceCapabilities.ts` and reports only capabilities that can be verified from the current runtime.

- Standard mode remains the baseline and does not require root.
- Shizuku and root are reported as not integrated until native Kotlin bridges are implemented.
- Device telemetry is never populated with invented values.
- The initial audit and remediation plan are documented in `docs/INITIAL_CAPABILITY_AUDIT.md`.

This foundation does not yet perform privileged system optimization. It is the detection layer for later native features.
