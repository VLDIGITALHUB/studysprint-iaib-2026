# StudySprint

**Plan Smart. Learn Better. Grow Faster.**

A modern, client-side student productivity, study tracking, and academic planning web application prepared for the **IAIB 2026** hackathon evaluation.

- **Live Demo URL:** https://studysprint-iaib-2026.vercel.app/
- **GitHub Repository URL:** https://github.com/VLDIGITALHUB/studysprint-iaib-2026

---

## Project Overview

StudySprint brings focused session tracking, confidence-based analytics, goal pacing, Pomodoro focus timing, exam and spaced-revision scheduling, study reports, and personal routine tracking together in a responsive seven-section workspace (`Dashboard`, `Study`, `Study Planner`, `Progress & Insights`, `Smart Alerts`, `Personal Development`, and `Student Profile`).

First-time users open a completely clean, empty dashboard with zero preloaded entries. Students can start logging real study sessions immediately or use the highlighted **Load Demo Data** option to explore clearly labeled `Demo Data` examples without risking or overwriting any existing personal records. Everything runs locally in the browser with no login, backend server, or external database required.

---

## Problem Statement

Students frequently rely on disconnected timers, sticky notes, or static spreadsheets to manage exam preparation, making it hard to answer practical day-to-day questions:

- Which subjects are falling behind weekly hour targets or have not been reviewed in several days?
- Which studied topics still have low self-assessed confidence and need scheduled revision?
- How much focused time remains to hit this week's goal ahead of upcoming exams?
- How can students review honest progress reports, build consistent habits, and manage sleep/hydration routines without juggling multiple apps?

---

## Our Solution

StudySprint consolidates the full student study cycle into one clear, offline-friendly browser application:

1. **Structured Study Logging & History**: Record validated sessions with date, subject (preset or custom), topic, integer duration (`1–1440` minutes), and `1–5` star confidence ratings, backed by newest-first history sorting, search/multi-filter controls, editing, and safe deletion.
2. **Actionable Analytics & Goal Pacing**: Calculate live weekly completion, remaining hours/minutes, rolling 7-day activity (`Hours` / `Sessions`), subject time distribution, confidence trends, and weakest-subject insights strictly from recorded sessions.
3. **Proactive Planning & Date-Based Alerts**: Surface Smart Alerts for neglected subjects (`3+` days), weekly shortfalls, goal completions, approaching exams, overdue/due revisions, streaks, and low-confidence topics—alongside a Weekly Planner, Exam Countdown, and Revision Planner.
4. **Focused Execution & Safe Exploration**: Built-in synchronized Pomodoro Timer with custom intervals and automatic log prompts, one-click client-side PDF study reports, Student Profile personalization, and safe `Demo Data` controls that never overwrite user records.

---

## Key Features

### 1. Study Tracker
- Log study date, subject (preset subjects, profile subjects, or custom subject entry), topic studied, duration (`1–1440` positive whole minutes with `25m`, `45m`, `60m`, `90m`, and `120m` quick presets), and a `1–5` star confidence rating.
- Includes inline field validation, rapid duplicate-submission guard, instant save confirmation, and an integrated **Subject Performance** breakdown showing real logged hours and chronological confidence trends without invented scores.

### 2. Study History (Add, Edit, Delete, Search and Filter)
- Displays all saved and demo study sessions sorted newest-first (date descending, then creation timestamp), clearly distinguishing `Saved` and `Demo Data` records.
- **Edit & Delete**: Update any session's date, subject, topic, duration, or confidence in an accessible modal (`Escape` to close), delete individual records, remove only demo records (`Remove demo data only`), or clear all records with inline confirmation.
- **Search & Filter**: Filter by topic/subject keyword, subject dropdown, quick date presets (`All Dates`, `Last 7 Days`, `Today`), custom `From`/`To` date ranges (with invalid-range validation), and record origin (`All Records`, `Saved`, `Demo Data`), plus one-click filter reset.

### 3. Weekly Study Goals
- Configure weekly study targets (`5–60` hours via slider, stepper, or quick presets) synced with Student Profile goals.
- Displays live completed minutes/hours, remaining minutes/hours, exact percentage completion, cumulative weekly progress trajectory, and an optional **My Learning Goals** checklist for personal study milestones.

### 4. Dashboard and Progress Charts
- Clean executive overview featuring today's study summary, total study hours, weekly goal progress ring, subject-wise study overview, upcoming exams, upcoming revisions, recent achievements, and quick navigation actions.
- Interactive charts strictly derived from recorded data: rolling **last 7 days including today** activity bar chart (`Hours` / `Sessions` toggle), subject distribution donut chart, and weakest-subject insights (transparently handling ties and single-subject datasets).
- Empty-first-run state with a highlighted **Load Demo Data** option and safe **Remove Demo Data** control when demo examples are active.

### 5. Smart Alerts
- Dedicated main navigation page and header badge that dynamically compute and update date-aware alerts:
  - Subjects not studied in `3+` days (including last-studied date)
  - Weekly goal shortfalls (with exact remaining minutes) and `100%` goal completion celebrations
  - Upcoming exam proximity alerts and pending/today/overdue revision reminders
  - Active study streak milestones and low-confidence (`<= 2/5`) revision prompts
- Supports `All` / `Unread` filtering, `high` / `medium` / `positive` priority states, Read/Unread toggles, dismiss/restore persistence, and one-click jump into the relevant workspace or prefilled Study Tracker.

### 6. Pomodoro Timer
- Synchronized across the Dashboard Hero Command Deck and the dedicated **Pomodoro Timer** tab inside the `Study` workspace.
- Supports **Focus**, **Short Break**, and **Long Break** phases, customizable focus/short-break/long-break durations, long-break interval cycles, gentle Web Audio completion chime (`src/utils/pomodoroAudio.ts`), and an automatic study log prompt modal (`PomodoroLogModal.tsx`) upon focus completion.

### 7. Weekly Planner
- Monday–Sunday sprint block organizer (`WeeklyPlanItem`) for scheduling subject time blocks, marking blocks completed, and monitoring weekly planned vs. logged progress alongside **Weekly Study Insights** (7-day distribution and factual study patterns).

### 8. Exam Countdown
- Multi-exam countdown workspace (`ExamCountdownView.tsx`) ordered chronologically with remaining day counts, approaching-soon highlights, passed-exam messaging, optional notes, and per-subject preparation progress tracking (`Not Started`, `In Progress`, `Completed`), plus edit and delete support.

### 9. Revision Planner
- Spaced revision task scheduler (`RevisionPlannerView.tsx`) with topic/chapter tracking, target revision dates, quick status filters (`Pending`, `Completed`, `Overdue`), notes, and switchable **List** and **Calendar** views.

### 10. Achievements and Study Streaks
- Real-data study streak counter (current and longest streaks calculated strictly from logged session dates), interactive monthly study activity calendar, and unlockable milestone badges (`AchievementsView.tsx`).

### 11. Study Reports and PDF Export
- Generates **Weekly**, **Monthly**, and **Custom Date-Range** study summaries strictly from stored sessions (`StudyReportsView.tsx`).
- Includes one-click client-side PDF download (**Download PDF Report**) powered by a zero-dependency pure TypeScript PDF 1.4 generator (`src/utils/pdfReport.ts`).

### 12. Student Profile
- Standalone profile workspace (`StudentProfileView.tsx`) for managing student grade/class level, current/strong/to-improve subjects, weekly study hour target, daily sleep and water targets, personal skills, career interests, and preferred learning style—reused across Goals, Skills Development, Daily Routine, and Study Tracker without altering existing user data.

### 13. Personal Development
- Dedicated workspace (`PersonalDevelopmentView.tsx`) combining **Skills Development** and **Daily Routine** under clear sub-navigation cards/tabs while preserving Student Profile integration.

### 14. Skills Development
- Displays skills configured in the Student Profile alongside custom user-added skills, allowing students to track status (`Not Started`, `In Progress`, `Completed`) and save short progress notes (`SkillsDevelopmentView.tsx`).

### 15. Daily Routine (Sleep and Water Tracking)
- Dedicated wellness log (`WaterSleepLogView.tsx`) inside **Personal Development** for tracking daily sleep hours and daily water intake against Student Profile targets—kept strictly isolated so wellness entries never alter academic study scores or charts.

---

## Navigation Overview (7 Main Sections)

1. **Dashboard** — Empty-state onboarding / active `Demo Data` banner, Pomodoro quick timer, KPIs, progress charts, upcoming exams & revisions, and quick actions
2. **Study** — `Study Tracker` (with `Subject Performance`), `Pomodoro Timer`, and `Study History`
3. **Study Planner** — `Goals` (with `My Learning Goals`), `Weekly Plan` (with `Weekly Study Insights`), `Exams`, and `Revisions`
4. **Progress & Insights** — `Achievements` (streaks & monthly calendar) and `Study Reports` (Weekly/Monthly/Custom + PDF export)
5. **Smart Alerts** — Standalone real-time reminder and priority alerts hub
6. **Personal Development** — `Skills Development` and `Daily Routine` (water & sleep log)
7. **Student Profile** — Independent profile configuration and preferences

---

## Technologies Used

Only technologies actually present in the repository are listed below:

- **React 19** (`react`, `react-dom`) — component UI architecture and hooks state management
- **TypeScript** (`typescript`, `@types/react`, `@types/react-dom`, `@types/node`) — strict static typing across domain models, analytics, and storage validators
- **Vite** (`vite`, `@vitejs/plugin-react`) — fast local development server (port `3000`) and production static bundler
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) — utility-first frosted translucent layout, responsive design, and custom theme tokens
- **Lucide React** (`lucide-react`) — consistent vector iconography
- **Browser Web APIs**:
  - `window.localStorage` — client-side schema-validated persistence
  - **Web Audio API** — optional gentle timer completion tone (`src/utils/pomodoroAudio.ts`)
  - **Blob / Download API + Pure TypeScript PDF 1.4 Writer** — client-side PDF study report export (`src/utils/pdfReport.ts`)
- **Google Fonts** (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`) — loaded via stylesheet in `index.html`

---

## Live Demo URL

- **Production Deployment (Vercel):** https://studysprint-iaib-2026.vercel.app/

---

## GitHub Repository URL

- **Source Code Repository:** https://github.com/VLDIGITALHUB/studysprint-iaib-2026

---

## How to Run Locally

### Prerequisites
- **Node.js** `v20+` (tested on `v22.24.0`)
- **npm** (included with Node.js)

### Setup & Development
```bash
# 1. Clone the repository
git clone https://github.com/VLDIGITALHUB/studysprint-iaib-2026.git
cd studysprint-iaib-2026

# 2. Install dependencies
npm install

# 3. Start the local development server (http://localhost:3000)
npm run dev
```

No `.env` variables, API keys, authentication setup, or database services are required to run StudySprint locally.

### Build & Verification Commands
```bash
# Run TypeScript static type-checking
npm run lint

# Build static production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

### Static Hosting Deployment
Because StudySprint has no server-side runtime dependency, the `dist/` folder built by `npm run build` can be deployed to static hosting platforms such as **Vercel** (`npx vercel --prod`), **Netlify**, or **Cloudflare Pages**.

---

## First-Run Seeding & Demo Data Behavior

- **Empty Dashboard by Default (No Auto-Seeding)**: New or first-time users open a completely empty dashboard with zero preloaded demo sessions, zero demo weekly plan blocks, zero demo exams, and zero demo revisions (`loadSessionsFromStorage()`, `loadWeeklyPlanFromStorage()`, `loadExamsFromStorage()`, and `loadRevisionsFromStorage()` all return `[]` when storage is empty).
- **Load Only on User Action**: Fictional sample data loads **only** when the user explicitly clicks the highlighted **Load Demo Data** button (visible on the empty Dashboard card, Sidebar footer, and Study History controls). Clicking **Load Demo Data** populates realistic fictional example study sessions (multiple subjects, topics, durations, confidence ratings, and recent dates), weekly blocks, exams, and revisions to showcase charts, weekly goals, and Smart Alerts.
- **Fictional & Clearly Distinguishable Records**: Every demo record is tagged with `isSample: true` and visibly labeled **`Demo Data`** across the Dashboard notice banner, Dashboard upcoming exams/revisions cards, Study History rows/cards and origin filter (`All Records`, `Saved`, `Demo Data`), Study Tracker recent logs, Weekly Planner blocks, Exam Countdown cards, and Revision Planner tasks—making fictional examples unmistakably distinct from actual user-created `Saved` records.
- **Existing User Data Protection (Zero Overwrites)**:
  - Loading demo data merges entries additively by ID (`mergeDemoItemsById`) and **never overwrites, deletes, or modifies** actual user study records, Student Profile fields, weekly study goals, or preferences.
  - If records already exist in the workspace, clicking **Load Demo Data** opens a confirmation modal before adding sample items, and repeated clicks prevent duplicate demo records.
  - Clicking **Remove Demo Data** (or **Remove demo data only** in Study History) filters out only `isSample: true` demo entries (`filterOutSampleItems`), leaving all real user records untouched. Editing a demo exam or revision converts it into a user-owned record (`isSample: false`) so edits are preserved.

---

## Data Storage and Privacy

StudySprint is a **100% client-side web application**. It does **not** use any backend server, user authentication/login system, telemetry tracker, or cloud/external database.

- **Local Browser Persistence Only**: All user records and preferences stay strictly in the user's browser via `window.localStorage` under versioned keys (`src/utils/storage.ts`):

| `localStorage` Key | Stored Data |
| --- | --- |
| `studysprint.sessions.v1` | Logged and demo study sessions (validated on load and save) |
| `studysprint.weeklyGoalHours.v1` | Weekly study target in hours (`1–168`, UI range `5–60`) |
| `studysprint.dismissedAlerts.v1` | Dismissed Smart Alert IDs |
| `studysprint.readAlerts.v1` | Read Smart Alert IDs for Read/Unread tracking |
| `studysprint.preferences.v1` | Exam countdown preference and custom Pomodoro interval/sound settings |
| `studysprint.weeklyPlan.v1` | Weekly Planner study blocks and completion states |
| `studysprint.studentProfile.v1` | Student Profile fields (grade, subjects, goals, wellness targets, skills, style) |
| `studysprint.personalGoals.v1` | Optional personal learning goals |
| `studysprint.skillsProgress.v1` | Skills learning status (`Not Started` / `In Progress` / `Completed`) and notes |
| `studysprint.waterSleepLogs.v1` | Daily water and sleep routine logs (isolated from study analytics) |
| `studysprint.exams.v1` | Multi-exam schedules, descriptions, and per-subject preparation statuses |
| `studysprint.revisions.v1` | Scheduled revision tasks, dates, notes, and completion state |

- **Resilient Validation & Corruption Recovery**: Loaders validate all stored entries on read and gracefully fall back to safe defaults if stored JSON is missing or malformed.

---

## Testing & Verification Coverage

Core analytics and persistence modules (`src/data/sampleStudyData.ts` and `src/utils/storage.ts`) enforce and verify:
- Exact duration and weekly goal arithmetic (`60m = 1h`, `90m = 1.5h`, `120m = 2h`, `10h = 600m`, `360m` logged -> `240m` remaining & `60%`, exact rounding without premature `100%`).
- Rolling 7-day window (`[today - 6 days .. today]`) using local calendar dates without UTC day-shift bugs.
- Strict session validation (positive whole integers `1–1440` for duration, integer `1–5` confidence, valid local calendar dates) and duplicate-submission protection.
- Edge cases including empty state, single-subject data, tied lowest-confidence subjects, edited/deleted sessions, and goal exceeded states.

---

## Project Structure

```text
.
├── .env.example                 # Example environment template (none required at runtime)
├── .gitignore                   # Git ignore rules for dependencies, builds, logs, and env files
├── index.html                   # HTML entry point, metadata, and Google Fonts stylesheet
├── metadata.json                # Application metadata manifest
├── package.json                 # Project dependencies and npm scripts
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite + Tailwind CSS v4 config and static asset copy hook
└── src/
    ├── App.tsx                  # Root state management, modal/confirmation orchestration, and storage sync
    ├── index.css                # Tailwind v4 setup, frosted liquid-glass styling, and typography tokens
    ├── main.tsx                 # React entry point
    ├── assets/
    │   └── images/              # Bundled static profile avatar image asset
    ├── components/
    │   ├── AchievementsView.tsx        # Real-data streaks, monthly activity calendar & badges
    │   ├── DashboardView.tsx           # Empty-state CTA, Demo Data notice, Pomodoro hero, KPIs & charts
    │   ├── ExamCountdownView.tsx       # Multi-exam countdown & per-subject preparation tracker
    │   ├── GoalsView.tsx               # Weekly goal controls, trajectory chart & My Learning Goals
    │   ├── HistoryView.tsx             # Searchable/filterable study history, edit modal & safe delete
    │   ├── MyLearningGoalsView.tsx       # Weekly goal progress + optional personal goals list
    │   ├── PersonalDevelopmentView.tsx   # Personal Development tabs (Skills Development, Daily Routine)
    │   ├── PomodoroLogModal.tsx          # Automatic study log prompt modal after Pomodoro focus session
    │   ├── PomodoroTimerPanel.tsx        # Synchronized Pomodoro timer & custom interval settings
    │   ├── ProgressInsightsView.tsx      # Progress & Insights tabs (Achievements, Study Reports)
    │   ├── RevisionPlannerView.tsx       # Spaced revision scheduler with List & Calendar views
    │   ├── Sidebar.tsx                   # Collapsible 7-item desktop sidebar & responsive mobile drawer
    │   ├── SkillsDevelopmentView.tsx     # Profile skills + custom skill status & notes
    │   ├── SmartAlertsView.tsx           # Standalone Smart Alerts hub with read/unread & priority filters
    │   ├── StarRating.tsx                # Accessible 1–5 star confidence selector and display
    │   ├── StudentProfileView.tsx        # Independent Student Profile management
    │   ├── StudyPlannerWorkspaceView.tsx # Study Planner tabs (Goals, Weekly Plan, Exams, Revisions)
    │   ├── StudyReportsView.tsx          # Weekly, Monthly, and Custom reports + PDF export
    │   ├── StudyTrackerView.tsx          # Study entry form, recent log & Subject Performance
    │   ├── StudyWorkspaceView.tsx        # Study tabs (Study Tracker, Pomodoro Timer, Study History)
    │   ├── SubjectPerformanceView.tsx    # Subject-wise hours and confidence trends
    │   ├── TopHeader.tsx                 # Responsive header bar, quick log action & date display
    │   ├── WaterSleepLogView.tsx         # Daily water and sleep routine tracker
    │   ├── WeeklyPlannerView.tsx         # Monday–Sunday study planner & Weekly Study Insights
    │   ├── WeeklyStudyInsightsView.tsx   # 7-day breakdown, top subject & factual insights
    │   └── WorkspaceSubNav.tsx           # Accessible card/tab sub-navigation for grouped workspaces
    ├── data/
    │   └── sampleStudyData.ts   # Non-destructive demo datasets, local date utils & analytics builders
    ├── types/
    │   └── study.ts             # TypeScript interfaces and domain types
    └── utils/
        ├── pdfReport.ts         # Pure TypeScript PDF 1.4 report generator
        ├── pomodoroAudio.ts     # Web Audio completion chime helper
        └── storage.ts           # Input validators, merge/filter helpers & localStorage persistence
```

---

## AI Tools and Libraries Disclosure

In accordance with **IAIB 2026** submission guidelines:

- **AI & Design Tools Used**:
  - **Google Stitch** — used for initial UI design exploration and screen layout concepts.
  - **Google AI Studio** — used for React/TypeScript implementation, refactoring, accessibility and analytics verification, documentation updates, and bundled profile artwork generation.
- **Open-Source Libraries & Assets Used**:
  - `react` & `react-dom` — UI rendering
  - `lucide-react` — icon library
  - `tailwindcss` & `@tailwindcss/vite` — styling framework
  - `vite` & `@vitejs/plugin-react` — build tool and dev server
  - `typescript` — static type checking (`@types/react`, `@types/react-dom`, `@types/node`)
  - **Google Fonts** (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`) — web typography

---

## Screenshots

> Add captured screenshots to `docs/screenshots/` (or update the paths below) before final submission presentation.

### 1. Empty Dashboard & Highlighted Load Demo Data Option
![Dashboard Empty State Placeholder](docs/screenshots/01-dashboard-empty.png)
*Clean first-run Dashboard showing the empty state and highlighted **Load Demo Data** action.*

### 2. Active Dashboard, Charts & Pomodoro Focus Hero
![Dashboard Overview Placeholder](docs/screenshots/02-dashboard-analytics.png)
*Dashboard populated with labeled `Demo Data`, 7-day activity bars, subject distribution donut chart, and goal progress ring.*

### 3. Study Tracker, Subject Performance & Pomodoro Timer
![Study Workspace Placeholder](docs/screenshots/03-study-tracker-pomodoro.png)
*Session entry form with validation, duration presets, star confidence rating, and synchronized Pomodoro controls.*

### 4. Study History (Search, Filter, Edit & Safe Delete)
![Study History Placeholder](docs/screenshots/04-study-history.png)
*Newest-first session table with multi-criteria filtering, `Demo Data` badges, edit modal, and non-destructive demo removal.*

### 5. Study Planner (Goals, Weekly Plan, Exam Countdown & Revisions)
![Study Planner Placeholder](docs/screenshots/05-study-planner.png)
*Unified planner workspace showing weekly sprint blocks, multi-exam countdowns, and spaced revision schedules.*

### 6. Smart Alerts & Study Reports (PDF Export)
![Smart Alerts & Reports Placeholder](docs/screenshots/06-alerts-and-reports.png)
*Date-based Smart Alerts hub alongside Weekly/Monthly/Custom Study Reports with client-side PDF export.*

### 7. Student Profile & Personal Development (Skills & Daily Routine)
![Profile & Personal Development Placeholder](docs/screenshots/07-profile-and-personal-dev.png)
*Student Profile configuration, Skills Development progress tracker, and isolated Daily Sleep/Water routine log.*
