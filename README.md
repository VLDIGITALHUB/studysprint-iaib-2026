# StudySprint

**Plan Smart. Learn Better. Grow Faster.**

StudySprint is a modern, responsive student productivity and study analytics web application. It helps students log focused study sessions, monitor subject-level confidence, manage weekly hour targets, schedule weekly study blocks, and surface actionable spaced-repetition and pacing alerts—completely in the browser with zero login, backend, or external database required.

---

## Problem Statement

Students often track study time inconsistently across scattered notes or timers, making it difficult to answer practical questions before exams:

- Which subjects are falling behind on weekly pacing or haven't been reviewed in days?
- Which specific topics still have low self-assessed confidence and need active-recall review?
- How much focused time remains to meet this week's study target ahead of upcoming exams?

StudySprint solves this in one focused workspace by combining session logging, confidence ratings, weekly goal pacing, day-by-day sprint planning, and automated alerts in a fast, offline-ready client-side application.

---

## Features

### Core Features
1. **Log Study Sessions (`Study Tracker`)**
   - Record date, subject (preset list or custom subject), topic studied, duration (`1–1440` minutes with `25m`, `45m`, `60m`, `90m`, `120m` quick presets), and a 1–5 star confidence rating with input validation and save confirmation.
2. **Saved Study History (`Study History`)**
   - Displays all logged and demo sessions sorted newest-first (`date` descending, then creation timestamp), clearly distinguishing `Saved` and `Sample` records and persisting across browser refreshes.
3. **Edit & Delete Sessions**
   - Edit any session's date, subject, topic, duration, or confidence in an accessible modal (supporting `Escape` to close), or delete single records / clear all records with inline confirmation. Changes immediately recalculate dashboard charts, metrics, and alerts.
4. **Search & Multi-Criteria Filtering**
   - Filter history by topic/subject search query, subject dropdown (including custom subjects), quick date presets (`All Dates`, `This Week`, `Today`), custom `From`/`To` date ranges, and record origin (`All Records`, `Saved`, `Sample`), with one-click filter clearing.
5. **Weekly Goal & Analytics Dashboard (`Dashboard` & `Goals`)**
   - Configure weekly hour targets (`5–60` hours via slider, stepper, or quick presets), inspect circular progress rings, remaining hours, completion percentage, a 7-day study activity bar chart (`Hours` / `Sessions` toggle), subject distribution donut chart, subject-wise confidence overview, weakest-subject detection, and a cumulative weekly progress trajectory chart.
6. **Smart Alerts (`Smart Alerts`)**
   - Automatically generates and updates alerts for subjects neglected for `3+` days, weekly goal shortfalls, weekly target completion achievements, study streak milestones, and low-confidence (`<= 2/5`) revision cues—with category filtering, dismiss/restore persistence, and one-click jump into a prefilled Study Tracker form.

### Additional Productivity Tools
- **Quick Sprint Focus Timer** on the Dashboard Hero (`25m`/`45m`/`60m` presets, start/pause, reset, subject selection, and direct session logging).
- **Weekly Study Planner (`Weekly Planner`)** for scheduling Monday–Sunday study blocks by subject, topic, and planned minutes, filtering by weekday, toggling completion, and launching blocks straight into the Study Tracker.
- **Exam Countdown** in the Goals view to track remaining days until an upcoming exam milestone.
- **Study Streak Tracker** measuring consecutive daily study activity.

---

## Technologies Used

- **React 19** (`react`, `react-dom`) — component architecture and state management
- **TypeScript 7** — strict static typing across components, domain models, and storage helpers
- **Vite 8** (`vite`, `@vitejs/plugin-react`) — development server and production bundler
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) — utility-first dark theme styling
- **Lucide React** (`lucide-react`) — crisp vector iconography
- **Browser `localStorage`** — client-side persistence (zero backend, authentication, or external database required)

---

## Installation Instructions

### Prerequisites
- **Node.js** `v20+` (tested on `v22.23.5`)
- **npm** (included with Node.js)

### Setup
```bash
# 1. Clone the repository
git clone <your-github-repo-url>
cd <your-repo-folder>

# 2. Install dependencies
npm install
```

No `.env` configuration, API keys, or database setup are required to run StudySprint.

---

## How to Run Locally

```bash
# Start the local development server on http://localhost:3000
npm run dev
```

Open `http://localhost:3000` in your browser.

Additional useful scripts:
```bash
# Run TypeScript type checking
npm run lint

# Build production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Project Structure

```text
.
├── .env.example                 # Template environment variables (none required at runtime)
├── .gitignore                   # Git ignore rules for dependencies, builds, logs, and env files
├── index.html                   # HTML entry point, font imports, and page metadata
├── metadata.json                # App metadata manifest
├── package.json                 # Project dependencies and npm scripts
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite + Tailwind v4 configuration and static asset copy hook
└── src/
    ├── App.tsx                  # Root application state, navigation, and localStorage sync
    ├── index.css                # Tailwind v4 setup and theme font tokens
    ├── main.tsx                 # React entry point
    ├── assets/
    │   └── images/              # Bundled static profile image asset
    ├── components/
    │   ├── DashboardView.tsx    # Hero sprint timer, KPI cards, charts, and smart insights
    │   ├── GoalsView.tsx        # Weekly goal controls, trajectory chart, and exam countdown
    │   ├── HistoryView.tsx      # Searchable/filterable session history, edit modal, and delete
    │   ├── Sidebar.tsx          # Desktop sidebar and responsive mobile drawer navigation
    │   ├── SmartAlertsView.tsx  # Categorized study alerts with dismiss/restore controls
    │   ├── StarRating.tsx       # Interactive & read-only 1–5 confidence star rating component
    │   ├── StudyTrackerView.tsx # Study session logging form and recent session log
    │   ├── TopHeader.tsx        # Top header bar with page title, date, and student profile
    │   └── WeeklyPlannerView.tsx# Monday–Sunday study block planner and tracker launcher
    ├── data/
    │   └── sampleStudyData.ts   # Initial demo datasets, date helpers, and alert/streak analytics
    ├── types/
    │   └── study.ts             # TypeScript interfaces and union types
    └── utils/
        └── storage.ts           # Input validators and resilient localStorage persistence
```

---

## Data Storage Explanation

StudySprint is a **100% client-side application**—no user accounts, backend server, or external database are required. All user records and settings are persisted locally in the browser via `window.localStorage` under versioned keys:

| Key | Purpose |
| --- | --- |
| `studysprint.sessions.v1` | Logged and demo study sessions (validated on read/write) |
| `studysprint.weeklyGoalHours.v1` | Weekly study target in hours (`1–168`, UI range `5–60`) |
| `studysprint.dismissedAlerts.v1` | Dismissed smart alert IDs |
| `studysprint.preferences.v1` | Exam countdown title/date and sprint timer preset (`25`/`45`/`60` min) |
| `studysprint.weeklyPlan.v1` | Weekly Planner study blocks, day assignments, and completion states |

- **First-Run Seeding**: On initial load, StudySprint populates realistic demo sessions, weekly plan blocks, and an exam countdown milestone so analytics work immediately.
- **Corruption Recovery**: All `localStorage` loaders validate stored schemas and fall back gracefully to clean defaults if storage data is malformed or unavailable.
- **Workspace Controls**: Users can click **Reset demo data** (in the Sidebar or Study History) to restore default sample records, or **Clear all records** to start from a clean slate.

---

## Build & Deployment Commands

### Production Build
```bash
npm run lint
npm run build
```
This runs TypeScript type-checking (`tsc --noEmit`) and outputs the static production bundle to `dist/` (including copying `src/assets` into `dist/src/assets`).

### Static Hosting Deployment
Because StudySprint has no backend dependency, `dist/` can be deployed directly to any static hosting provider:

- **Vercel**:
  ```bash
  npx vercel --prod
  ```
  *(Build command: `npm run build` · Output directory: `dist`)*

- **Netlify**:
  ```bash
  npx netlify-cli deploy --prod --dir=dist
  ```
  *(Build command: `npm run build` · Publish directory: `dist`)*

- **Cloudflare Pages**:
  ```bash
  npx wrangler pages deploy dist
  ```

---

## AI Tools & Third-Party Libraries Disclosure

- **UI Design & AI Assistance**: Initial UI layout concepts were designed with **Google Stitch**, and application engineering, QA verification, and bundled avatar artwork generation were assisted using AI development tooling.
- **Third-Party Open-Source Libraries**:
  - `react` & `react-dom` (UI rendering)
  - `lucide-react` (icons)
  - `tailwindcss` & `@tailwindcss/vite` (styling)
  - `vite` & `@vitejs/plugin-react` (build tooling)
  - `typescript` (static type checking)
  - `Google Fonts` (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono` loaded via stylesheet in `index.html`)
  - *Note*: `package.json` includes template packages (`@google/genai`, `express`, `dotenv`, `motion`) inherited from the starter template, none of which are imported or required by StudySprint at runtime.
