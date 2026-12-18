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
   - Record date, subject (preset list or custom subject), topic studied, duration (strict positive integer `1–1440` minutes with `25m`, `45m`, `60m`, `90m`, `120m` quick presets), and a 1–5 star confidence rating with input validation, rapid duplicate-submission guard, and save confirmation.
2. **Saved Study History (`Study History`)**
   - Displays all logged and demo sessions sorted newest-first (`date` descending, then creation timestamp), clearly distinguishing `Saved` and `Sample` records and persisting across browser refreshes.
3. **Edit & Delete Sessions**
   - Edit any session's date, subject, topic, duration, or confidence in an accessible modal (supporting `Escape` to close), or delete single records / clear all records with inline confirmation. Changes immediately recalculate dashboard charts, metrics, and alerts.
4. **Search & Multi-Criteria Filtering**
   - Filter history by topic/subject search query, subject dropdown (including custom subjects), quick date presets (`All Dates`, `Last 7 Days`, `Today`), custom `From`/`To` date ranges (with invalid range warning), and record origin (`All Records`, `Saved`, `Sample`), with one-click filter clearing.
5. **Weekly Goal & Analytics Dashboard (`Dashboard` & `Goals`)**
   - Configure weekly hour targets (`5–60` hours via slider, stepper, or quick presets), inspect circular progress rings, exact remaining minutes/hours, completion percentage, a rolling **last 7 days including today** study activity bar chart (`Hours` / `Sessions` toggle), subject distribution donut chart, subject-wise confidence overview, weakest-subject detection (transparently handling ties and insufficient single-subject data), and a cumulative weekly progress trajectory chart.
6. **Smart Alerts (`Smart Alerts`)**
   - Standalone main navigation page that automatically generates and updates alerts for subjects neglected for `3+` days (with last-studied dates), weekly goal shortfalls with exact remaining minutes, weekly target completion achievements, upcoming exam date proximity reminders, pending/overdue/today revision reminders, study streak milestones, and low-confidence (`<= 2/5`) revision cues—with `All` / `Unread` filtering, `high` / `medium` / `positive` priority indicators, per-alert Read/Unread toggles, dismiss/restore persistence, and one-click jump into the relevant workspace or prefilled Study Tracker form.

### Organized 7-Item Navigation & Productivity Workspaces
1. **Dashboard (`Dashboard`)**: Synchronized interactive **Pomodoro Focus Timer** (Focus, Short Break, Long Break phases with custom intervals and automatic completion study log prompt), Today's study summary, total study hours, weekly goal progress, subject-wise overview, upcoming exams, upcoming revisions, recent achievements, profile completion/summary prompt, and quick actions.
2. **Study (`Study`)** — tabbed workspace combining:
   - **Study Tracker**: Session logging form, presets, recent log, and Subject Performance analytics.
   - **Pomodoro Timer**: Full distraction-free focus countdown with custom focus/short/long break intervals, long-break cycle tracker, gentle Web Audio completion chime, and automatic study log prompt on completion.
   - **Study History**: Searchable/filterable full session log, edit modal, and record delete/clear/reset controls.
3. **Study Planner (`Study Planner`)** — tabbed workspace combining:
   - **Goals**: Weekly target controls, progress ring, trajectory, exam milestone, and My Learning Goals.
   - **Weekly Plan**: Monday–Sunday study block planner and Weekly Study Insights.
   - **Exams**: Multi-exam countdown schedules, chronological ordering, approaching-soon highlights, and per-subject preparation tracking (`Not Started` / `In Progress` / `Completed`).
   - **Revisions**: Spaced revision scheduler with topic/chapter tracking, target revision dates, `Pending` / `Completed` / `Overdue` filters, and List/Calendar views.
4. **Progress & Insights (`Progress & Insights`)** — tabbed workspace combining:
   - **Achievements**: Real-data streaks, interactive monthly activity calendar, and milestone badges.
   - **Study Reports**: Weekly, Monthly, and Custom date-range study reports strictly from saved records with one-click client-side PDF report downloads (`Download PDF Report`).
5. **Smart Alerts (`Smart Alerts`)**: Dedicated alerts hub (kept independent for immediate visibility of goal, exam, revision, and study reminders).
6. **Personal Development (`Personal Development`)** — tabbed workspace combining:
   - **Skills Development**: Reuses Student Profile skills alongside custom skills with status (`Not Started` / `In Progress` / `Completed`) and progress notes.
   - **Daily Routine**: Daily water and sleep log tied to Student Profile wellness goals, kept strictly isolated from study performance scores.
7. **Student Profile (`Student Profile`)**: Dedicated page for personalizing grade/class level, current/strong/to-improve subjects, weekly study goal, daily sleep/water targets, skills, career interests, and preferred learning style.

---

## Technologies Used

- **React 19** (`react`, `react-dom`) — component architecture and state management
- **TypeScript** — strict static typing across components, domain models, and storage helpers
- **Vite** (`vite`, `@vitejs/plugin-react`) — development server and production bundler
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) — utility-first frosted translucent blur UI theme with subtle light gradients
- **Lucide React** (`lucide-react`) — crisp vector iconography
- **Google Fonts** (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`) — display, body, and tabular numeric typography
- **Browser `localStorage`** — client-side persistence (zero backend, authentication, or external database required)

---

## Installation Instructions

### Prerequisites
- **Node.js** `v20+` (tested on `v22.24.0`)
- **npm** (included with Node.js)

### Setup
```bash
# 1. Clone the repository
git clone https://github.com/VLDIGITALHUB/studysprint-iaib-2026.git
cd studysprint-iaib-2026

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

## Testing & Verification Checklist

StudySprint's core analytics and validation helpers (`src/data/sampleStudyData.ts` and `src/utils/storage.ts`) cover:
- Duration & goal math accuracy (`60m = 1h`, `90m = 1.5h`, `120m = 2h`, `10h = 600m`, `360m` completed -> `240m` remaining & `60%`, exact minute rounding without premature `100%`).
- Rolling 7-day window (`[today - 6 days .. today]`) using local calendar dates rather than UTC shifts.
- Edge cases: empty sessions, single session, multiple subjects, duplicate dates, tied lowest-confidence subjects, edited/deleted sessions, and goal achieved/exceeded states.
- Strict F1 input validation (positive integers only for duration, integer `1–5` confidence, valid calendar dates) and resilient `localStorage` fallback on corrupted JSON.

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
    ├── index.css                # Tailwind v4 setup, frosted liquid-glass theme, and font tokens
    ├── main.tsx                 # React entry point
    ├── assets/
    │   └── images/              # Bundled static profile image asset
    ├── components/
    │   ├── AchievementsView.tsx        # Real-data streaks, monthly activity calendar & badges
    │   ├── DashboardView.tsx           # Hero sprint timer, KPI cards, charts, and smart insights
    │   ├── ExamCountdownView.tsx       # Multi-exam countdown & per-subject preparation tracker
    │   ├── GoalsView.tsx               # Weekly goal controls, trajectory chart, exam milestone & My Learning Goals
    │   ├── HistoryView.tsx             # Searchable/filterable session history, edit modal, and delete
    │   ├── MyLearningGoalsView.tsx       # Weekly profile goal progress + optional personal goals section
    │   ├── PersonalDevelopmentView.tsx   # Combined Personal Development tabs (Skills Development, Daily Routine)
    │   ├── PomodoroLogModal.tsx          # Automatic study log prompt modal on Pomodoro focus completion
    │   ├── PomodoroTimerPanel.tsx        # Synchronized Pomodoro countdown & custom break interval settings
    │   ├── ProgressInsightsView.tsx      # Combined Progress & Insights tabs (Achievements, Study Reports)
    │   ├── RevisionPlannerView.tsx       # Spaced revision scheduler with List & Calendar views
    │   ├── Sidebar.tsx                   # Collapsible 7-item desktop sidebar & responsive mobile drawer
    │   ├── SkillsDevelopmentView.tsx     # Profile skills + custom skill status/progress tracking
    │   ├── SmartAlertsView.tsx           # Standalone Smart Alerts page with read/unread & priority controls
    │   ├── StarRating.tsx                # Interactive & read-only 1–5 confidence star rating component
    │   ├── StudentProfileView.tsx        # Student Profile setup, editing, and local persistence
    │   ├── StudyPlannerWorkspaceView.tsx # Combined Study Planner tabs (Goals, Weekly Plan, Exams, Revisions)
    │   ├── StudyReportsView.tsx          # Weekly, Monthly, and Custom study reports & PDF download
    │   ├── StudyTrackerView.tsx          # Session logging form, recent log & Subject Performance section
    │   ├── StudyWorkspaceView.tsx        # Combined Study tabs (Study Tracker, Pomodoro Timer, Study History)
    │   ├── SubjectPerformanceView.tsx    # Profile subjects study hours & chronological confidence trends
    │   ├── TopHeader.tsx                 # Top header bar with workspace title/sub-tab, quick CTA & date
    │   ├── WaterSleepLogView.tsx       # Daily water and sleep log kept separate from study scores
    │   ├── WeeklyPlannerView.tsx         # Monday–Sunday study block planner & Weekly Study Insights section
    │   ├── WeeklyStudyInsightsView.tsx   # 7-day distribution, most-studied subject, and factual insights
    │   └── WorkspaceSubNav.tsx           # Accessible responsive card/tab sub-navigation for grouped workspaces
    ├── data/
    │   └── sampleStudyData.ts   # Initial demo datasets, local date helpers, and alert/streak/report analytics
    ├── types/
    │   └── study.ts             # TypeScript interfaces and union types
    └── utils/
        ├── pdfReport.ts         # Zero-dependency pure TypeScript PDF 1.4 report generator
        ├── pomodoroAudio.ts     # Web Audio gentle chime for Pomodoro phase completions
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
| `studysprint.readAlerts.v1` | Read smart alert IDs for Read/Unread tracking |
| `studysprint.preferences.v1` | Exam countdown title/date and custom Pomodoro focus, break, cycle & sound settings |
| `studysprint.weeklyPlan.v1` | Weekly Planner study blocks, day assignments, and completion states |
| `studysprint.studentProfile.v1` | Single-record Student Profile settings (grade, subjects, goals, skills, style) |
| `studysprint.personalGoals.v1` | Optional personal learning goals alongside weekly study targets |
| `studysprint.skillsProgress.v1` | Skills learning status (`Not Started` / `In Progress` / `Completed`) and notes |
| `studysprint.waterSleepLogs.v1` | Daily water and sleep logs kept strictly separate from study scores |
| `studysprint.exams.v1` | Multi-exam countdown schedules, descriptions, and per-subject preparation statuses |
| `studysprint.revisions.v1` | Scheduled revision tasks, next revision dates, notes, and completion status |

- **Empty Dashboard by Default**: First-time users start with a clean empty dashboard with zero preloaded demo entries. Users can log their own sessions right away or click **Load Demo Data** on the empty dashboard to explore realistic fictional examples labeled `Demo Data`.
- **Corruption Recovery**: All `localStorage` loaders validate stored schemas and fall back gracefully to clean defaults if storage data is malformed or unavailable.
- **Non-Destructive Demo Controls**: Clicking **Load Demo Data** merges fictional example entries without overwriting or deleting existing user records (prompting for confirmation whenever records already exist and preventing duplicates on repeated clicks), and **Remove Demo Data** safely clears only demo entries while preserving all user-created records.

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

- **UI Design & AI Development Tools**:
  - **Google Stitch** — used to generate initial UI layout concepts and screen visual structure.
  - **Google AI Studio** — used for code generation, refactoring, quality/calculation auditing, and bundled avatar artwork generation.
- **Third-Party Open-Source Libraries**:
  - `react` & `react-dom` (UI rendering)
  - `lucide-react` (vector icons)
  - `tailwindcss` & `@tailwindcss/vite` (styling)
  - `vite` & `@vitejs/plugin-react` (build tooling)
  - `typescript` (static type checking)
  - `Google Fonts` (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono` loaded via stylesheet in `index.html`)
