import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Flame,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  calculateWeeklyGoalStats,
  formatLocalDateISO,
  getWeakestSubjectsAnalysis,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import {
  DailyActivityPoint,
  NavPage,
  StudySession,
  SubjectSummary,
} from '../types/study';
import { StarRating } from './StarRating';

interface DashboardViewProps {
  sessions: StudySession[];
  weeklyActivity: DailyActivityPoint[];
  subjectSummaries: SubjectSummary[];
  weeklyCompletedMinutes: number;
  weeklyCompletedHours: number;
  weeklyGoalHours: number;
  streak: number;
  timerPresetMinutes: number;
  onChangeTimerPreset: (minutes: number) => void;
  onQuickLogSession: (prefillSubject?: string, prefillTopic?: string) => void;
  onAddQuickSession: (session: Omit<StudySession, 'id' | 'createdAt'>) => void;
  onNavigate: (page: NavPage) => void;
}

const TIMER_PRESETS = [25, 45, 60];

export function DashboardView({
  sessions,
  weeklyActivity,
  subjectSummaries,
  weeklyCompletedMinutes,
  weeklyCompletedHours,
  weeklyGoalHours,
  streak,
  timerPresetMinutes,
  onChangeTimerPreset,
  onQuickLogSession,
  onAddQuickSession,
  onNavigate,
}: DashboardViewProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [chartMetric, setChartMetric] = useState<'hours' | 'sessions'>('hours');
  const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);
  const lastSprintSaveAtRef = useRef<number>(0);

  // Interactive Hero Sprint Timer state + tie-aware weakest subject analysis
  const studiedSubjects = subjectSummaries.filter((s) => s.sessionCount > 0);
  const weakestAnalysis = getWeakestSubjectsAnalysis(subjectSummaries);
  const weakestSubject = weakestAnalysis.weakestSubjects[0] ?? null;

  const timerPresetMin = timerPresetMinutes;
  const [secondsLeft, setSecondsLeft] = useState<number>(timerPresetMinutes * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerSubject, setTimerSubject] = useState<string>(
    () => weakestSubject?.subject ?? SUBJECT_OPTIONS[0]
  );
  const [sprintSavedMsg, setSprintSavedMsg] = useState<string>('');

  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(timerPresetMinutes * 60);
  }, [timerPresetMinutes]);

  const hasTimerSubject =
    SUBJECT_OPTIONS.includes(timerSubject) ||
    subjectSummaries.some((s) => s.subject === timerSubject);

  useEffect(() => {
    if (!hasTimerSubject) {
      setTimerSubject(weakestSubject?.subject ?? SUBJECT_OPTIONS[0]);
    }
  }, [hasTimerSubject, weakestSubject?.subject]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const handleSelectPreset = (minutes: number) => {
    setTimerRunning(false);
    onChangeTimerPreset(minutes);
    setSecondsLeft(minutes * 60);
    setSprintSavedMsg('');
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(timerPresetMin * 60);
    setSprintSavedMsg('');
  };

  const handleSaveSprint = () => {
    const now = Date.now();
    if (now - lastSprintSaveAtRef.current < 3000) {
      setSprintSavedMsg('Sprint already saved just now');
      return;
    }
    const elapsedSeconds = timerPresetMin * 60 - secondsLeft;
    const elapsedMin =
      elapsedSeconds >= 60
        ? Math.round(elapsedSeconds / 60)
        : timerPresetMin;

    lastSprintSaveAtRef.current = now;
    onAddQuickSession({
      date: formatLocalDateISO(new Date()),
      subject: timerSubject,
      topic: `Focused ${elapsedMin}-min Study Sprint`,
      durationMinutes: Math.max(1, elapsedMin),
      confidence: 4,
      isSample: false,
    });
    setTimerRunning(false);
    setSecondsLeft(timerPresetMin * 60);
    setSprintSavedMsg(`Logged ${elapsedMin}m in ${timerSubject}`);
  };

  const totalTimerSeconds = timerPresetMin * 60;
  const timerProgress =
    totalTimerSeconds > 0
      ? (totalTimerSeconds - secondsLeft) / totalTimerSeconds
      : 0;
  const timerMinsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const timerSecsDisplay = String(secondsLeft % 60).padStart(2, '0');

  // Core KPI Calculations (exact integer minute arithmetic)
  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const avgSessionMinutes =
    sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0;

  const goalStats = calculateWeeklyGoalStats(
    weeklyCompletedMinutes,
    weeklyGoalHours
  );
  const goalPercentage = goalStats.progressPct;
  const remainingGoalHours = goalStats.remainingHours;
  const remainingGoalMinutes = goalStats.remainingMinutes;

  // Avg confidence overall
  const overallAvgConfidence =
    sessions.length > 0
      ? (
          sessions.reduce((acc, s) => acc + s.confidence, 0) / sessions.length
        ).toFixed(1)
      : '0.0';

  // Sparkline points for Card 1 (7-day weekly activity trend)
  const sparkMax = Math.max(1, ...weeklyActivity.map((d) => d.hours));
  const sparkPoints = weeklyActivity
    .map((d, i) => {
      const x = (i / 6) * 84 + 2;
      const y = 26 - (d.hours / sparkMax) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const sparkArea = `2,28 ${sparkPoints} 86,28`;

  // Weekly Bar Chart scaling
  const dailyTarget = Number((weeklyGoalHours / 7).toFixed(1));
  const maxDayMetric =
    chartMetric === 'hours'
      ? Math.max(dailyTarget * 1.25, ...weeklyActivity.map((d) => d.hours), 3.5)
      : Math.max(3, ...weeklyActivity.map((d) => d.sessions));

  const activeHoverPoint =
    weeklyActivity.find((d) => d.date === hoveredDay) ?? null;

  // Donut Chart Calculations (Study Time by Subject)
  const donutRadius = 64;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let accumulatedOffset = 0;
  const donutSegments = studiedSubjects.map((item) => {
    const fraction = totalMinutes > 0 ? item.totalMinutes / totalMinutes : 0;
    const dashLength = fraction * donutCircumference;
    const segment = {
      ...item,
      sharePct: Math.round(fraction * 100),
      dashLength,
      dashOffset: -accumulatedOffset,
    };
    accumulatedOffset += dashLength;
    return segment;
  });

  const focusedDonutSubject =
    donutSegments.find((s) => s.subject === hoveredSubject) ?? null;

  // Subjects needing attention (3-day spacing rule or low confidence)
  const attentionSubjects =
    sessions.length === 0
      ? []
      : subjectSummaries
          .filter(
            (s) =>
              s.daysSinceLastStudied === null ||
              s.daysSinceLastStudied >= 3 ||
              (s.sessionCount > 0 && s.avgConfidence < 3.2)
          )
          .slice(0, 3);

  // Smart recommendations
  const recommendations: Array<{
    title: string;
    detail: string;
    subject?: string;
  }> = [];
  if (weakestSubject) {
    recommendations.push({
      title: weakestAnalysis.isTie
        ? `Prioritize ${weakestAnalysis.weakestSubjects.map((s) => s.subject).slice(0, 2).join(' & ')}`
        : `Prioritize ${weakestSubject.subject}`,
      detail: weakestAnalysis.isTie
        ? `${weakestAnalysis.weakestSubjects.length} subjects are tied at ${weakestSubject.avgConfidence}/5 confidence. Schedule a 45-minute active recall block today.`
        : `Average confidence is ${weakestSubject.avgConfidence}/5. Schedule a 45-minute active recall block today.`,
      subject: weakestSubject.subject,
    });
  }
  if (remainingGoalMinutes > 0) {
    recommendations.push({
      title: `Close your ${remainingGoalHours} hr (${remainingGoalMinutes} min) weekly gap`,
      detail: `Split into ${Math.max(
        1,
        Math.ceil(remainingGoalMinutes / 75)
      )} focused 75-minute sprints to cross ${weeklyGoalHours} hrs cleanly.`,
    });
  } else {
    recommendations.push({
      title: 'Weekly sprint target achieved',
      detail:
        'Use extra sessions this week for spaced-repetition review of lower-confidence topics.',
    });
  }
  const idleSubject = subjectSummaries.find(
    (s) => s.daysSinceLastStudied !== null && s.daysSinceLastStudied >= 5
  );
  if (idleSubject) {
    recommendations.push({
      title: `Refresh ${idleSubject.subject}`,
      detail: `Last reviewed ${idleSubject.daysSinceLastStudied} days ago. A brief 30-minute summary prevents decay.`,
      subject: idleSubject.subject,
    });
  }

  // Mini radial arc for Card 3
  const miniRingR = 16;
  const miniRingC = 2 * Math.PI * miniRingR;
  const miniRingOffset = miniRingC - (goalPercentage / 100) * miniRingC;

  // Timer ring geometry
  const timerRingR = 54;
  const timerRingC = 2 * Math.PI * timerRingR;
  const timerRingOffset = timerRingC * (1 - timerProgress);

  return (
    <div className="space-y-8">
      {/* Hero Command Deck */}
      <section className="relative overflow-hidden rounded-3xl liquid-glass-hero p-6 sm:p-8 lg:p-9">
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Column: Greeting, Summary & Primary CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-medium text-slate-600 tracking-wide">
                Daily Focus Command Center
              </p>
              <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Good morning, Student!
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed max-w-xl">
                Your learning journey starts with one focused session.
              </p>
            </div>

            {/* Clean Unboxed Live Sprint Readout */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-600 tabular-nums">
              <span>
                <strong className="text-slate-900 font-semibold">{streak}-day</strong>{' '}
                study streak
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span>
                <strong className="text-slate-900 font-semibold">
                  {weeklyCompletedHours.toFixed(1)}h
                </strong>{' '}
                of {weeklyGoalHours}h weekly goal
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span>
                <strong className="text-slate-900 font-semibold">
                  {sessions.length > 0 ? `${overallAvgConfidence}/5` : '—'}
                </strong>{' '}
                {sessions.length > 0 ? 'avg confidence' : 'no ratings yet'}
              </span>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onQuickLogSession()}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Log Study Session
              </button>

              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl liquid-glass-segment hover:bg-white/80 hover:border-white text-slate-800 hover:text-slate-950 text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Target className="w-4 h-4 text-slate-600" aria-hidden="true" />
                Weekly Goal ({goalPercentage}%)
              </button>
            </div>
          </div>

          {/* Right Hero Column: Interactive Live Sprint Focus Timer */}
          <div className="lg:col-span-5 lg:border-l lg:border-slate-900/[0.08] lg:pl-8 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Timer className="w-4 h-4 text-blue-600" aria-hidden="true" />
                Quick Sprint Timer
              </span>
              <div className="flex items-center gap-1">
                {TIMER_PRESETS.map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => handleSelectPreset(min)}
                    className={`px-2 py-1 rounded-lg text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                      timerPresetMin === min
                        ? 'bg-white/90 text-slate-900 border border-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.12)] font-semibold'
                        : 'text-slate-600 hover:text-slate-900 border border-transparent hover:bg-white/50'
                    }`}
                  >
                    {min}m
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-5">
              {/* Circular Timer SVG */}
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
                  <defs>
                    <linearGradient
                      id="heroTimerGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#0EA5E9" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="64"
                    cy="64"
                    r={timerRingR}
                    fill="none"
                    stroke="rgba(15, 23, 42, 0.08)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={timerRingR}
                    fill="none"
                    stroke="url(#heroTimerGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={timerRingC}
                    strokeDashoffset={timerRingOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-xl font-bold text-slate-900 tabular-nums tracking-tight">
                    {timerMinsDisplay}:{timerSecsDisplay}
                  </span>
                  <span className="text-[10px] text-slate-600 mt-0.5">
                    {timerRunning ? 'Focusing' : 'Ready'}
                  </span>
                </div>
              </div>

              {/* Timer Subject & Controls */}
              <div className="flex-1 min-w-0 space-y-3">
                <div>
                  <label htmlFor="hero-timer-subject" className="sr-only">
                    Focus sprint subject
                  </label>
                  <select
                    id="hero-timer-subject"
                    value={timerSubject}
                    onChange={(e) => setTimerSubject(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-xl liquid-glass-input text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                  >
                    {Array.from(
                      new Set([
                        ...SUBJECT_OPTIONS,
                        ...subjectSummaries.map((s) => s.subject),
                      ])
                    ).map((subj) => (
                      <option key={subj} value={subj} className="bg-white text-slate-900">
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSprintSavedMsg('');
                      setTimerRunning((r) => !r);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-white/85 hover:bg-white border border-white shadow-[0_3px_10px_-3px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,1)] text-xs font-semibold text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        Start
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetTimer}
                    aria-label="Reset sprint timer"
                    className="h-9 w-9 inline-flex items-center justify-center rounded-xl liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80 transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveSprint}
                    title="Complete and log this sprint block"
                    className="h-9 px-3 rounded-xl liquid-glass-segment text-xs font-medium text-slate-800 hover:text-slate-950 hover:bg-white/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Save
                  </button>
                </div>

                {sprintSavedMsg && (
                  <p className="text-[11px] text-emerald-700 font-medium truncate">
                    {sprintSavedMsg}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Cards (4-column Bento KPI strip with inline micro-visuals) */}
      <section aria-label="Study statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {/* Card 1: Total Study Hours + 7-day Sparkline */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-xs font-medium">Total Study Hours</span>
              <CalendarClock className="w-4 h-4 text-slate-500" aria-hidden="true" />
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                  {totalHours}{' '}
                  <span className="text-sm font-medium text-slate-600">hrs</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
                  {weeklyCompletedHours.toFixed(1)}h logged this week
                </p>
              </div>

              <svg
                viewBox="0 0 88 30"
                className="w-20 h-8 shrink-0"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polygon points={sparkArea} fill="url(#sparkFill)" />
                <polyline
                  points={sparkPoints}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Card 2: Study Sessions + Subject Distribution Strip */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-xs font-medium">Study Sessions</span>
              <BookOpen className="w-4 h-4 text-slate-500" aria-hidden="true" />
            </div>

            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {sessions.length}{' '}
                <span className="text-sm font-medium text-slate-600">sessions</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
                {sessions.length > 0
                  ? `Avg ${avgSessionMinutes} min per session`
                  : 'Log your first session'}
              </p>
            </div>

            {/* Proportional Subject Activity Strip */}
            <div
              className="h-1.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden flex gap-0.5"
              aria-hidden="true"
            >
              {studiedSubjects.map((s) => (
                <div
                  key={s.subject}
                  style={{
                    width: `${Math.max(
                      4,
                      Math.round((s.totalMinutes / Math.max(1, totalMinutes)) * 100)
                    )}%`,
                    backgroundColor: s.colorHex,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Card 3: Weekly Goal Progress + Mini Radial Gauge */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-xs font-medium">Weekly Goal Progress</span>
              <Target className="w-4 h-4 text-slate-500" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                  {goalPercentage}%
                </div>
                <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
                  {weeklyCompletedHours.toFixed(1)} / {weeklyGoalHours} hrs target
                </p>
              </div>

              <svg viewBox="0 0 42 42" className="w-11 h-11 -rotate-90 shrink-0">
                <circle
                  cx="21"
                  cy="21"
                  r={miniRingR}
                  fill="none"
                  stroke="rgba(15, 23, 42, 0.08)"
                  strokeWidth="4.5"
                />
                <circle
                  cx="21"
                  cy="21"
                  r={miniRingR}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={miniRingC}
                  strokeDashoffset={miniRingOffset}
                  className="transition-all duration-300"
                />
              </svg>
            </div>
          </div>

          {/* Card 4: Current Study Streak + 7-Day Momentum Bars */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-xs font-medium">Current Study Streak</span>
              <Flame className="w-4 h-4 text-amber-600" aria-hidden="true" />
            </div>

            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {streak}{' '}
                <span className="text-sm font-medium text-slate-600">
                  {streak === 1 ? 'day' : 'days'}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
                {streak > 0 ? 'Active daily momentum' : 'Log today to start streak'}
              </p>
            </div>

            {/* 7-Day Activity Heat Strip */}
            <div className="grid grid-cols-7 gap-1.5 pt-0.5" aria-hidden="true">
              {weeklyActivity.map((d) => (
                <div key={d.date} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-full h-1.5 rounded-full ${
                      d.hours > 0
                        ? d.isToday
                          ? 'bg-blue-600'
                          : 'bg-slate-400'
                        : 'bg-slate-900/[0.08]'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Charts & Analytics Section */}
      <section
        aria-label="Charts and analytics"
        className="grid grid-cols-1 xl:grid-cols-12 gap-5"
      >
        {/* Chart 1: Weekly Study Activity Bar Chart with Metric Toggle */}
        <div className="xl:col-span-7 rounded-2xl liquid-glass-card p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Weekly Study Activity (Last 7 Days)
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                {chartMetric === 'hours'
                  ? `Daily focused hours vs ${dailyTarget} hr target pace`
                  : 'Number of completed focus sessions per day'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Segmented Hours / Sessions Toggle */}
              <div className="inline-flex items-center p-0.5 rounded-xl liquid-glass-segment">
                {(['hours', 'sessions'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setChartMetric(mode)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                      chartMetric === mode
                        ? 'bg-white/90 text-slate-900 border border-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.12)] font-semibold'
                        : 'text-slate-600 hover:text-slate-900 border border-transparent'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Hover Readout Strip */}
          <div className="mb-3 h-5 flex items-center justify-between text-xs font-mono tabular-nums">
            {activeHoverPoint ? (
              <span className="text-slate-700">
                {activeHoverPoint.dayFull}:{' '}
                <strong className="text-slate-950">
                  {activeHoverPoint.hours.toFixed(1)}h
                </strong>{' '}
                <span className="text-slate-400">·</span>{' '}
                {activeHoverPoint.sessions}{' '}
                {activeHoverPoint.sessions === 1 ? 'session' : 'sessions'}
              </span>
            ) : (
              <span className="text-slate-600">
                Hover or tap a day bar to inspect breakdown
              </span>
            )}
            <span className="text-slate-600">
              Week total:{' '}
              <strong className="text-slate-900">
                {chartMetric === 'hours'
                  ? `${weeklyCompletedHours.toFixed(1)} hrs`
                  : `${weeklyActivity.reduce((a, d) => a + d.sessions, 0)} sessions`}
              </strong>
            </span>
          </div>

          {/* Bar Chart Canvas */}
          <div className="relative h-56 pt-4 pb-1 flex flex-col justify-end">
            {/* Horizontal Gridlines */}
            <div
              className="absolute inset-x-0 top-4 bottom-8 flex flex-col justify-between pointer-events-none"
              aria-hidden="true"
            >
              {[1, 0.5, 0].map((tick) => (
                <div
                  key={tick}
                  className="border-b border-slate-900/[0.08] flex items-center"
                >
                  <span className="text-[10px] font-mono tabular-nums text-slate-500 -mt-4 pr-2">
                    {chartMetric === 'hours'
                      ? `${(maxDayMetric * tick).toFixed(1)}h`
                      : Math.round(maxDayMetric * tick)}
                  </span>
                </div>
              ))}
            </div>

            {/* Daily Target Pace Line (Hours Mode) */}
            {chartMetric === 'hours' && (
              <div
                className="absolute inset-x-8 border-t border-dashed border-slate-400/70 pointer-events-none"
                style={{
                  bottom: `calc(2rem + ${
                    (Math.min(dailyTarget, maxDayMetric) / maxDayMetric) * 100
                  }% * 0.82)`,
                }}
                aria-hidden="true"
              />
            )}

            {/* 7 Day Columns */}
            <div className="relative z-10 grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pl-7">
              {weeklyActivity.map((day) => {
                const value =
                  chartMetric === 'hours' ? day.hours : day.sessions;
                const heightPct = Math.max(
                  value > 0 ? 10 : 3,
                  Math.round((value / maxDayMetric) * 100)
                );
                const isHovered = hoveredDay === day.date;
                return (
                  <div
                    key={day.date}
                    onMouseEnter={() => setHoveredDay(day.date)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onClick={() =>
                      setHoveredDay((curr) => (curr === day.date ? null : day.date))
                    }
                    className={`h-full flex flex-col items-center justify-end gap-2 rounded-xl px-1 transition-colors cursor-pointer ${
                      isHovered ? 'bg-white/50' : ''
                    }`}
                  >
                    <div className="w-full h-full flex items-end justify-center">
                      <div
                        className={`w-full max-w-[38px] rounded-t-lg transition-all duration-200 ${
                          value === 0
                            ? 'bg-slate-900/[0.08]'
                            : day.isToday
                            ? 'bg-blue-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                            : isHovered
                            ? 'bg-blue-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'
                            : 'bg-blue-500/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        day.isToday
                          ? 'text-slate-950 font-semibold'
                          : 'text-slate-600'
                      }`}
                    >
                      {day.dayShort}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chart 2: Interactive Donut + Subject Time Breakdown */}
        <div className="xl:col-span-5 rounded-2xl liquid-glass-card p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Study Time by Subject
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Hover a slice or subject to inspect share
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              {studiedSubjects.length} active
            </span>
          </div>

          {studiedSubjects.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-600">
              No subject hours logged yet.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-6 my-auto">
              {/* Interactive Donut Ring */}
              <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r={donutRadius}
                    fill="none"
                    stroke="rgba(15, 23, 42, 0.08)"
                    strokeWidth="16"
                  />
                  {donutSegments.map((seg) => {
                    const isActive = hoveredSubject === seg.subject;
                    const isDimmed =
                      hoveredSubject !== null && hoveredSubject !== seg.subject;
                    return (
                      <circle
                        key={seg.subject}
                        cx="80"
                        cy="80"
                        r={donutRadius}
                        fill="none"
                        stroke={seg.colorHex}
                        strokeWidth={isActive ? 20 : 16}
                        strokeDasharray={`${seg.dashLength} ${donutCircumference}`}
                        strokeDashoffset={seg.dashOffset}
                        strokeOpacity={isDimmed ? 0.3 : 1}
                        onMouseEnter={() => setHoveredSubject(seg.subject)}
                        onMouseLeave={() => setHoveredSubject(null)}
                        onClick={() =>
                          setHoveredSubject((curr) =>
                            curr === seg.subject ? null : seg.subject
                          )
                        }
                        className="transition-all duration-200 cursor-pointer"
                      />
                    );
                  })}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
                  <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {focusedDonutSubject
                      ? `${focusedDonutSubject.totalHours.toFixed(1)}h`
                      : `${totalHours}h`}
                  </span>
                  <span className="text-[11px] text-slate-600 truncate max-w-[92px]">
                    {focusedDonutSubject
                      ? `${focusedDonutSubject.sharePct}% share`
                      : 'All subjects'}
                  </span>
                </div>
              </div>

              {/* Subject Legend & Shares */}
              <div className="w-full space-y-2.5">
                {donutSegments.map((item) => {
                  const isActive = hoveredSubject === item.subject;
                  return (
                    <div
                      key={item.subject}
                      onMouseEnter={() => setHoveredSubject(item.subject)}
                      onMouseLeave={() => setHoveredSubject(null)}
                      onClick={() =>
                        setHoveredSubject((curr) =>
                          curr === item.subject ? null : item.subject
                        )
                      }
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
                        isActive ? 'bg-white/80 shadow-xs' : 'hover:bg-white/55'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: item.colorHex }}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium text-slate-800 truncate">
                          {item.subject}
                        </span>
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                        {item.totalHours.toFixed(1)}h{' '}
                        <span className="text-slate-400">·</span> {item.sharePct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Subject-Wise Confidence Overview */}
      <section className="rounded-2xl liquid-glass-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Subject-Wise Confidence Overview
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Self-assessed mastery across courses — click any subject to log a focus session
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-slate-700 hover:text-slate-950 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          >
            Inspect sessions
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {studiedSubjects.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-slate-800">
              No subject ratings recorded yet
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Confidence averages appear automatically after your first logged study session.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
            {subjectSummaries.map((item) => {
              const confidencePct = Math.round((item.avgConfidence / 5) * 100);
              const statusText =
                item.sessionCount === 0
                  ? 'Not started'
                  : item.avgConfidence >= 4
                  ? 'Strong'
                  : item.avgConfidence >= 3
                  ? 'Moderate'
                  : 'Needs review';
              const statusColor =
                item.sessionCount === 0
                  ? 'text-slate-500'
                  : item.avgConfidence >= 4
                  ? 'text-emerald-700'
                  : item.avgConfidence >= 3
                  ? 'text-slate-700'
                  : 'text-amber-700';

              return (
                <button
                  key={item.subject}
                  type="button"
                  onClick={() => onQuickLogSession(item.subject)}
                  className="text-left group flex flex-col justify-between gap-2 pb-3.5 border-b border-slate-900/[0.08] hover:border-slate-900/20 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-sm font-medium text-slate-800 group-hover:text-slate-950 transition-colors truncate">
                      {item.subject}
                    </span>
                    <span className={`text-xs font-medium shrink-0 ${statusColor}`}>
                      {statusText}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 w-full">
                    <StarRating
                      value={Math.round(item.avgConfidence)}
                      readOnly
                      size="sm"
                    />
                    <span className="text-xs font-mono tabular-nums text-slate-600">
                      {item.sessionCount > 0
                        ? `${item.avgConfidence.toFixed(1)} / 5`
                        : '—'}
                      <span className="text-slate-400 mx-1.5">·</span>
                      {item.sessionCount} {item.sessionCount === 1 ? 'log' : 'logs'}
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.avgConfidence >= 4
                          ? 'bg-emerald-600'
                          : item.avgConfidence >= 3
                          ? 'bg-blue-600'
                          : 'bg-amber-600'
                      }`}
                      style={{ width: `${confidencePct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Smart Insights Section */}
      <section aria-label="Smart insights">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Smart Insights
            </h3>
            <p className="text-xs text-slate-600">
              Actionable signals derived from your recent pace and confidence ratings
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="text-xs font-medium text-slate-700 hover:text-slate-950 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          >
            View all alerts
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Insight 1: Weakest Subject Card */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-amber-700">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  {weakestAnalysis.isTie ? 'Lowest Confidence (Tie)' : 'Weakest Subject'}
                </span>
                {weakestSubject && (
                  <span className="text-xs font-mono tabular-nums text-slate-600">
                    {weakestAnalysis.isTie
                      ? `${weakestAnalysis.weakestSubjects.length} tied · ${weakestSubject.avgConfidence.toFixed(1)}/5`
                      : `${weakestSubject.avgConfidence.toFixed(1)} / 5 confidence`}
                  </span>
                )}
              </div>

              {weakestSubject ? (
                <>
                  <h4 className="font-display text-lg font-semibold text-slate-900">
                    {weakestAnalysis.isTie
                      ? weakestAnalysis.weakestSubjects.map((s) => s.subject).join(' & ')
                      : weakestSubject.subject}
                  </h4>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                    {weakestAnalysis.isTie
                      ? `${weakestAnalysis.weakestSubjects.length} subjects are tied at ${weakestSubject.avgConfidence.toFixed(
                          1
                        )}/5 avg confidence. Focusing on ${weakestSubject.subject} (${weakestSubject.totalHours.toFixed(
                          1
                        )} hrs logged) is recommended next.`
                      : weakestAnalysis.hasInsufficientComparison
                      ? `Only 1 subject logged so far (${weakestSubject.avgConfidence.toFixed(
                          1
                        )}/5 across ${weakestSubject.sessionCount} ${
                          weakestSubject.sessionCount === 1 ? 'session' : 'sessions'
                        }). Log another subject to compare strengths.`
                      : `Lowest confidence across ${weakestSubject.sessionCount} logged ${
                          weakestSubject.sessionCount === 1 ? 'session' : 'sessions'
                        } (${weakestSubject.totalHours.toFixed(
                          1
                        )} hrs total). Focused problem sets will lift retention fastest here.`}
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-700">
                  No study data yet — log your first study session to evaluate subject confidence.
                </p>
              )}
            </div>

            {weakestSubject && (
              <div className="pt-2 border-t border-slate-900/[0.08] flex items-center justify-between">
                <span className="text-xs text-slate-600 tabular-nums">
                  Last studied:{' '}
                  {weakestSubject.daysSinceLastStudied === 0
                    ? 'Today'
                    : `${weakestSubject.daysSinceLastStudied}d ago`}
                </span>
                <button
                  type="button"
                  onClick={() => onQuickLogSession(weakestSubject.subject)}
                  className="text-xs font-semibold text-slate-800 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                >
                  Practice {weakestAnalysis.isTie ? weakestSubject.subject.split(' ')[0] : 'now'}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Insight 2: Subjects That Need Attention */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-rose-700">
                  <CalendarClock className="w-4 h-4" aria-hidden="true" />
                  Subjects That Need Attention
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {attentionSubjects.length} flagged
                </span>
              </div>

              {sessions.length === 0 ? (
                <p className="text-sm text-slate-700 py-2">
                  Log at least one session to track 3-day subject spacing and review priorities.
                </p>
              ) : attentionSubjects.length === 0 ? (
                <div className="py-4 flex items-center gap-2.5 text-sm text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  All active subjects have been reviewed within the last 3 days.
                </div>
              ) : (
                <div className="divide-y divide-slate-900/[0.08]">
                  {attentionSubjects.map((item) => (
                    <div
                      key={item.subject}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {item.subject}
                        </div>
                        <div className="text-xs text-slate-600 tabular-nums">
                          {item.daysSinceLastStudied === null
                            ? 'No sessions logged'
                            : `${item.daysSinceLastStudied} days since last session`}
                          <span className="mx-1.5 text-slate-400">·</span>
                          {item.sessionCount > 0
                            ? `${item.avgConfidence.toFixed(1)}/5 confidence`
                            : 'Start baseline'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickLogSession(item.subject)}
                        className="px-2.5 py-1.5 rounded-lg liquid-glass-segment hover:bg-white/80 hover:border-white text-xs font-medium text-slate-800 hover:text-slate-950 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        Schedule
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Insight 3: Weekly Goal Progress Indicator */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <TrendingUp className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  Weekly Goal Progress Indicator
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-800 font-semibold">
                  {goalPercentage}%
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-4">
                <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                  {weeklyCompletedHours.toFixed(1)} hrs{' '}
                  <span className="text-sm font-normal text-slate-600">
                    of {weeklyGoalHours} hrs
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {remainingGoalMinutes > 0
                    ? `${remainingGoalMinutes} min remaining`
                    : 'Target reached'}
                </span>
              </div>

              <div className="mt-4 h-2.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${goalPercentage}%` }}
                />
              </div>

              <p className="mt-3 text-sm text-slate-700">
                {remainingGoalMinutes > 0
                  ? `Complete ${remainingGoalMinutes} more minutes (${remainingGoalHours} hrs) to reach your ${goalStats.goalTargetMinutes}-minute weekly target.`
                  : 'You have met your weekly hour target. Keep protecting your streak.'}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-900/[0.08] flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="text-xs font-semibold text-slate-800 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
              >
                Open weekly goals
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Insight 4: Smart Study Recommendations */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <Lightbulb className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  Smart Study Recommendations
                </span>
                <span className="text-xs text-slate-500">Personalized</span>
              </div>

              <div className="divide-y divide-slate-900/[0.08]">
                {recommendations.map((rec, index) => (
                  <div
                    key={rec.title}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900">
                        {index + 1}. {rec.title}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                        {rec.detail}
                      </p>
                    </div>
                    {rec.subject && (
                      <button
                        type="button"
                        onClick={() => onQuickLogSession(rec.subject)}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        Start
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
