import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Database,
  Flame,
  GraduationCap,
  Info,
  Lightbulb,
  Pencil,
  Plus,
  RefreshCw,
  Target,
  Timer,
  Trash2,
  TrendingUp,
  UserCircle2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  calculateExamProgressPct,
  calculateWeeklyGoalStats,
  evaluateAchievements,
  formatDisplayDate,
  formatLocalDateISO,
  getDaysDifferenceISO,
  getWeakestSubjectsAnalysis,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import {
  DailyActivityPoint,
  ExamItem,
  NavigationTarget,
  PomodoroPhase,
  PomodoroSettings,
  RevisionItem,
  StudentProfile,
  StudySession,
  SubjectSummary,
} from '../types/study';
import { calculateStudentProfileCompletion } from '../utils/storage';
import { PomodoroTimerPanel } from './PomodoroTimerPanel';
import { StarRating } from './StarRating';

export interface PomodoroControlProps {
  phase: PomodoroPhase;
  secondsLeft: number;
  isRunning: boolean;
  completedFocusCycles: number;
  settings: PomodoroSettings;
  subject: string;
  topic: string;
  statusBanner?: string;
  onChangePhase: (phase: PomodoroPhase) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onSkipPhase: () => void;
  onCompleteAndPromptLog: () => void;
  onChangeSubject: (subject: string) => void;
  onChangeTopic: (topic: string) => void;
  onUpdateSettings: (partial: Partial<PomodoroSettings>) => void;
}

interface DashboardViewProps {
  sessions: StudySession[];
  weeklyActivity: DailyActivityPoint[];
  subjectSummaries: SubjectSummary[];
  weeklyCompletedMinutes: number;
  weeklyCompletedHours: number;
  weeklyGoalHours: number;
  streak: number;
  studentProfile: StudentProfile;
  exams: ExamItem[];
  revisions: RevisionItem[];
  pomodoro: PomodoroControlProps;
  hasDemoData: boolean;
  demoSessionCount: number;
  userSessionCount: number;
  demoActionNotice?: string;
  onDismissDemoNotice?: () => void;
  onLoadDemoData: () => void;
  onRemoveDemoData: () => void;
  onSkipProfile: () => void;
  onQuickLogSession: (prefillSubject?: string, prefillTopic?: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

export function DashboardView({
  sessions,
  weeklyActivity,
  subjectSummaries,
  weeklyCompletedMinutes,
  weeklyCompletedHours,
  weeklyGoalHours,
  streak,
  studentProfile,
  exams,
  revisions,
  pomodoro,
  hasDemoData,
  demoSessionCount,
  userSessionCount,
  demoActionNotice,
  onDismissDemoNotice,
  onLoadDemoData,
  onRemoveDemoData,
  onSkipProfile,
  onQuickLogSession,
  onNavigate,
}: DashboardViewProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [chartMetric, setChartMetric] = useState<'hours' | 'sessions'>('hours');
  const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);

  const studiedSubjects = subjectSummaries.filter((s) => s.sessionCount > 0);
  const weakestAnalysis = getWeakestSubjectsAnalysis(subjectSummaries);
  const weakestSubject = weakestAnalysis.weakestSubjects[0] ?? null;

  // Core KPI Calculations (exact integer minute arithmetic)
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatLocalDateISO(today), [today]);

  const todaySessions = useMemo(
    () => sessions.filter((s) => s.date === todayISO),
    [sessions, todayISO]
  );
  const todayMinutes = useMemo(
    () => todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    [todaySessions]
  );
  const todayHours = (todayMinutes / 60).toFixed(1);

  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const avgSessionMinutes =
    sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0;

  const upcomingExams = useMemo(
    () =>
      exams
        .map((exam) => ({
          exam,
          daysRemaining: getDaysDifferenceISO(exam.date, today) ?? 0,
        }))
        .filter((item) => item.daysRemaining >= 0)
        .sort((a, b) => a.daysRemaining - b.daysRemaining)
        .slice(0, 3),
    [exams, today]
  );

  const upcomingRevisions = useMemo(
    () =>
      revisions
        .filter((r) => r.status === 'Pending')
        .sort((a, b) =>
          a.nextRevisionDate === b.nextRevisionDate
            ? a.createdAt - b.createdAt
            : a.nextRevisionDate < b.nextRevisionDate
            ? -1
            : 1
        )
        .slice(0, 3),
    [revisions]
  );

  const overdueRevisionsCount = useMemo(
    () =>
      revisions.filter(
        (r) => r.status === 'Pending' && r.nextRevisionDate < todayISO
      ).length,
    [revisions, todayISO]
  );

  const allAchievements = useMemo(
    () => evaluateAchievements(sessions, weeklyGoalHours, today),
    [sessions, weeklyGoalHours, today]
  );
  const unlockedAchievements = useMemo(
    () => allAchievements.filter((a) => a.unlocked),
    [allAchievements]
  );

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

  // Profile-informed study suggestions (keeps calculations & health goals separate)
  const profileCompletion = calculateStudentProfileCompletion(studentProfile);
  if (studentProfile.improveSubjects.length > 0) {
    const profileFocusSubject =
      studentProfile.improveSubjects.find(
        (subj) => !recommendations.some((r) => r.subject === subj)
      ) ?? null;
    if (profileFocusSubject) {
      recommendations.push({
        title: `Focus on ${profileFocusSubject}`,
        detail: `Marked as a subject to improve in your Student Profile${
          studentProfile.learningStyle
            ? ` — suited for a ${studentProfile.learningStyle.toLowerCase()} session`
            : ''
        }.`,
        subject: profileFocusSubject,
      });
    }
  } else if (studentProfile.currentSubjects.length > 0) {
    const unloggedProfileSubject = studentProfile.currentSubjects.find(
      (subj) =>
        !sessions.some((s) => s.subject.toLowerCase() === subj.toLowerCase()) &&
        !recommendations.some((r) => r.subject === subj)
    );
    if (unloggedProfileSubject) {
      recommendations.push({
        title: `Start ${unloggedProfileSubject}`,
        detail:
          'Selected in your Student Profile with no logged sessions yet. Add a 45-minute starter block.',
        subject: unloggedProfileSubject,
      });
    }
  }

  // Mini radial arc for Card 3
  const miniRingR = 16;
  const miniRingC = 2 * Math.PI * miniRingR;
  const miniRingOffset = miniRingC - (goalPercentage / 100) * miniRingC;

  return (
    <div className="space-y-8">
      {/* Feedback status notice after loading/removing demo data */}
      {demoActionNotice && (
        <div
          role="status"
          className="rounded-2xl liquid-glass-card px-5 py-3.5 flex items-center justify-between gap-3 border-blue-200/80 bg-blue-50/40"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-800">
            <Info className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            <span>{demoActionNotice}</span>
          </div>
          {onDismissDemoNotice && (
            <button
              type="button"
              onClick={onDismissDemoNotice}
              aria-label="Dismiss status notice"
              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Compact Student Profile Prompt or Summary Card */}
      {!profileCompletion.isComplete && !studentProfile.skippedSetup ? (
        <section
          aria-label="Complete your student profile"
          className="rounded-2xl liquid-glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/85 border border-white shadow-xs flex items-center justify-center shrink-0 text-blue-600">
              <UserCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Complete Your Profile
                </h2>
                <span className="text-xs font-mono tabular-nums text-blue-700 font-semibold">
                  {profileCompletion.percentage}% completed
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Personalize your learning experience by completing your student profile.
              </p>
              <div
                className="h-1.5 w-48 max-w-full rounded-full bg-slate-900/[0.08] overflow-hidden"
                role="progressbar"
                aria-valuenow={profileCompletion.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Profile completion progress"
              >
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${profileCompletion.percentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onSkipProfile}
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-white/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Skip for Now
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Complete Profile
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : profileCompletion.isComplete ? (
        <section
          aria-label="My student profile summary"
          className="rounded-2xl liquid-glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/85 border border-white shadow-xs flex items-center justify-center shrink-0 text-blue-600">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  My Profile
                </h2>
                <span className="text-slate-400 text-xs" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-medium text-slate-800">
                  {studentProfile.gradeLevel}
                </span>
                <span className="text-slate-400 text-xs" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-mono tabular-nums text-blue-700 font-semibold">
                  {studentProfile.weeklyStudyGoalHours}h/wk goal
                </span>
                <span className="text-slate-400 text-xs" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {profileCompletion.percentage}% complete
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 truncate max-w-3xl">
                <span className="font-medium text-slate-800">Subjects:</span>{' '}
                {studentProfile.currentSubjects.slice(0, 4).join(', ')}
                {studentProfile.currentSubjects.length > 4
                  ? ` +${studentProfile.currentSubjects.length - 4} more`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs sm:text-sm font-semibold text-slate-800 hover:text-slate-950 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              Edit Profile
            </button>
          </div>
        </section>
      ) : null}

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

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onQuickLogSession()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Log Study Session
              </button>

              <button
                type="button"
                onClick={() => onNavigate('pomodoro')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl liquid-glass-segment hover:bg-white/80 hover:border-white text-slate-800 hover:text-slate-950 text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Timer className="w-4 h-4 text-blue-600" aria-hidden="true" />
                Pomodoro
              </button>

              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl liquid-glass-segment hover:bg-white/80 hover:border-white text-slate-800 hover:text-slate-950 text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Target className="w-4 h-4 text-slate-600" aria-hidden="true" />
                Goal ({goalPercentage}%)
              </button>

              <button
                type="button"
                onClick={() => onNavigate('revisions')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl liquid-glass-segment hover:bg-white/80 hover:border-white text-slate-800 hover:text-slate-950 text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                Revisions
              </button>

              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl liquid-glass-segment hover:bg-white/80 hover:border-white text-slate-800 hover:text-slate-950 text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <TrendingUp className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                Reports
              </button>
            </div>
          </div>

          {/* Right Hero Column: Synchronized Interactive Pomodoro Focus Timer */}
          <div className="lg:col-span-5 lg:border-l lg:border-slate-900/[0.08] lg:pl-8">
            <PomodoroTimerPanel
              variant="compact"
              phase={pomodoro.phase}
              secondsLeft={pomodoro.secondsLeft}
              isRunning={pomodoro.isRunning}
              completedFocusCycles={pomodoro.completedFocusCycles}
              settings={pomodoro.settings}
              subject={pomodoro.subject}
              topic={pomodoro.topic}
              availableSubjects={[
                ...studentProfile.currentSubjects,
                ...subjectSummaries.map((s) => s.subject),
                ...SUBJECT_OPTIONS,
              ]}
              statusBanner={pomodoro.statusBanner}
              onChangePhase={pomodoro.onChangePhase}
              onToggleRun={pomodoro.onToggleRun}
              onReset={pomodoro.onReset}
              onSkipPhase={pomodoro.onSkipPhase}
              onCompleteAndPromptLog={pomodoro.onCompleteAndPromptLog}
              onChangeSubject={pomodoro.onChangeSubject}
              onChangeTopic={pomodoro.onChangeTopic}
              onUpdateSettings={pomodoro.onUpdateSettings}
            />
          </div>
        </div>
      </section>

      {/* Empty Dashboard CTA OR Active Demo Data Banner */}
      {sessions.length === 0 && !hasDemoData ? (
        <section
          aria-label="Empty dashboard actions"
          className="rounded-2xl liquid-glass-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-blue-200/75"
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 shadow-xs flex items-center justify-center shrink-0 text-blue-600">
              <Database className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Your dashboard is empty
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                First-time setup starts completely clean without preloaded examples. Log your own study session, or click{' '}
                <strong className="text-slate-800">Load Demo Data</strong> to preview dashboard charts, weekly goals, study history, and Smart Alerts.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onQuickLogSession()}
              className="min-h-[42px] px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Log Study Session
            </button>
            <button
              type="button"
              onClick={onLoadDemoData}
              className="min-h-[42px] px-4.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 border border-amber-600 text-xs sm:text-sm font-bold text-white shadow-md shadow-amber-500/25 ring-2 ring-amber-300/70 transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Database className="w-4 h-4 text-white" aria-hidden="true" />
              Load Demo Data
            </button>
          </div>
        </section>
      ) : hasDemoData ? (
        <section
          aria-label="Demo Data notice"
          className="rounded-2xl liquid-glass-card px-5 py-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-amber-300/75 bg-amber-50/35"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="mt-0.5 px-2.5 py-1 rounded-md bg-amber-100 border border-amber-300/90 text-amber-900 text-xs font-semibold shrink-0">
              Demo Data
            </span>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {userSessionCount > 0
                ? `Showing ${demoSessionCount} fictional example ${
                    demoSessionCount === 1 ? 'session' : 'sessions'
                  } alongside your ${userSessionCount} saved real ${
                    userSessionCount === 1 ? 'record' : 'records'
                  }. Your actual study entries are kept separate and protected.`
                : `Showing ${demoSessionCount} fictional example ${
                    demoSessionCount === 1 ? 'session' : 'sessions'
                  } (plus sample planner, exam, and revision previews) to demonstrate charts, weekly goals, and Smart Alerts. Real sessions you log are saved separately.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRemoveDemoData}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/85 hover:bg-white border border-amber-300/90 text-xs font-semibold text-amber-900 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Trash2 className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
              Remove Demo Data
            </button>
          </div>
        </section>
      ) : null}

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

          {/* Card 2: Today's Study Summary + Session Count */}
          <div className="rounded-2xl liquid-glass-card liquid-glass-card-3d p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-xs font-medium">Today&apos;s Study</span>
              <BookOpen className="w-4 h-4 text-slate-500" aria-hidden="true" />
            </div>

            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {todayHours}{' '}
                <span className="text-sm font-medium text-slate-600">hrs</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
                {todaySessions.length}{' '}
                {todaySessions.length === 1 ? 'session' : 'sessions'} today ·{' '}
                {sessions.length} total (avg {avgSessionMinutes}m)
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

      {/* Upcoming Exams, Upcoming Revisions & Recent Achievements */}
      <section
        aria-label="Upcoming schedule and achievements"
        className="grid grid-cols-1 lg:grid-cols-3 gap-5"
      >
        {/* Upcoming Exams */}
        <div className="rounded-2xl liquid-glass-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900 inline-flex items-center gap-2">
                <CalendarClock
                  className="w-4 h-4 text-blue-600"
                  aria-hidden="true"
                />
                Upcoming Exams
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {upcomingExams.length} scheduled
              </span>
            </div>

            {upcomingExams.length === 0 ? (
              <p className="text-xs text-slate-600 leading-relaxed py-2">
                No upcoming exams added yet. Add exam dates and subject prep
                checklists in Study Planner.
              </p>
            ) : (
              <div className="divide-y divide-slate-900/[0.08]">
                {upcomingExams.map(({ exam, daysRemaining }) => {
                  const pct = calculateExamProgressPct(exam);
                  return (
                    <div
                      key={exam.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-900 truncate">
                            {exam.name}
                          </span>
                          {exam.isSample && (
                            <span className="text-[10px] font-semibold text-amber-700 shrink-0">
                              Demo Data
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 tabular-nums">
                          {formatDisplayDate(exam.date)} · {pct}% prep
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono font-semibold tabular-nums shrink-0 ${
                          daysRemaining <= 7 ? 'text-amber-700' : 'text-blue-700'
                        }`}
                      >
                        {daysRemaining === 0 ? 'Today' : `${daysRemaining}d`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-900/[0.08] flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('exams')}
              className="text-xs font-semibold text-slate-800 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
            >
              Manage exams
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Upcoming Revisions */}
        <div className="rounded-2xl liquid-glass-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900 inline-flex items-center gap-2">
                <RefreshCw
                  className="w-4 h-4 text-blue-600"
                  aria-hidden="true"
                />
                Upcoming Revisions
              </h3>
              <span
                className={`text-xs font-mono tabular-nums ${
                  overdueRevisionsCount > 0
                    ? 'text-rose-700 font-semibold'
                    : 'text-slate-600'
                }`}
              >
                {overdueRevisionsCount > 0
                  ? `${overdueRevisionsCount} overdue`
                  : `${upcomingRevisions.length} pending`}
              </span>
            </div>

            {upcomingRevisions.length === 0 ? (
              <p className="text-xs text-slate-600 leading-relaxed py-2">
                No pending revisions scheduled. Plan topic revisions to retain
                challenging concepts before exams.
              </p>
            ) : (
              <div className="divide-y divide-slate-900/[0.08]">
                {upcomingRevisions.map((item) => {
                  const isOverdue = item.nextRevisionDate < todayISO;
                  const isToday = item.nextRevisionDate === todayISO;
                  return (
                    <div
                      key={item.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-900 truncate">
                            {item.topic}
                          </span>
                          {item.isSample && (
                            <span className="text-[10px] font-semibold text-amber-700 shrink-0">
                              Demo Data
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 truncate">
                          {item.subject}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono tabular-nums shrink-0 ${
                          isOverdue
                            ? 'text-rose-700 font-semibold'
                            : isToday
                            ? 'text-amber-700 font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        {isOverdue
                          ? 'Overdue'
                          : isToday
                          ? 'Today'
                          : formatDisplayDate(item.nextRevisionDate)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-900/[0.08] flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('revisions')}
              className="text-xs font-semibold text-slate-800 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
            >
              Open revision planner
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="rounded-2xl liquid-glass-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900 inline-flex items-center gap-2">
                <Award
                  className="w-4 h-4 text-emerald-600"
                  aria-hidden="true"
                />
                Recent Achievements
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {unlockedAchievements.length} / {allAchievements.length}
              </span>
            </div>

            {unlockedAchievements.length === 0 ? (
              <p className="text-xs text-slate-600 leading-relaxed py-2">
                Log your first valid study session to start unlocking milestone
                badges.
              </p>
            ) : (
              <div className="divide-y divide-slate-900/[0.08]">
                {unlockedAchievements.slice(0, 3).map((ach) => (
                  <div
                    key={ach.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">
                        {ach.title}
                      </div>
                      <div className="text-xs text-slate-600 truncate">
                        {ach.progressText}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 shrink-0">
                      Unlocked
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-900/[0.08] flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('achievements')}
              className="text-xs font-semibold text-slate-800 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
            >
              View achievements
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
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
