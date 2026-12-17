import {
  DailyActivityPoint,
  SmartAlert,
  StudySession,
  SubjectSummary,
  WeekdayKey,
  WeeklyPlanItem,
} from '../types/study';

export const SUBJECT_OPTIONS: string[] = [
  'Algorithms & Data Structures',
  'Operating Systems',
  'Linear Algebra',
  'Database Systems',
  'Probability & Statistics',
  'Computer Networks',
];

export const SUBJECT_COLOR_MAP: Record<string, string> = {
  'Algorithms & Data Structures': '#3B82F6', // Clean Blue
  'Operating Systems': '#D97706', // Warm Amber
  'Linear Algebra': '#0284C7', // Ocean Sky
  'Database Systems': '#1E40AF', // Deep Cobalt
  'Probability & Statistics': '#16A34A', // Natural Green
  'Computer Networks': '#64748B', // Cool Slate
};

export function getSubjectColor(subject: string): string {
  return SUBJECT_COLOR_MAP[subject] ?? '#64748B';
}

export const WEEKDAY_OPTIONS: Array<{ key: WeekdayKey; label: string }> = [
  { key: 'Mon', label: 'Monday' },
  { key: 'Tue', label: 'Tuesday' },
  { key: 'Wed', label: 'Wednesday' },
  { key: 'Thu', label: 'Thursday' },
  { key: 'Fri', label: 'Friday' },
  { key: 'Sat', label: 'Saturday' },
  { key: 'Sun', label: 'Sunday' },
];

export function createInitialWeeklyPlan(now = Date.now()): WeeklyPlanItem[] {
  return [
    {
      id: 'plan-101',
      day: 'Mon',
      subject: 'Operating Systems',
      topic: 'Virtual Memory Page Replacement Practice',
      plannedMinutes: 60,
      completed: true,
      createdAt: now - 4000,
    },
    {
      id: 'plan-102',
      day: 'Wed',
      subject: 'Algorithms & Data Structures',
      topic: 'Graph Shortest Paths & Union-Find Timed Set',
      plannedMinutes: 75,
      completed: false,
      createdAt: now - 3000,
    },
    {
      id: 'plan-103',
      day: 'Fri',
      subject: 'Computer Networks',
      topic: 'TCP Congestion Control & Flow Windows Review',
      plannedMinutes: 45,
      completed: false,
      createdAt: now - 2000,
    },
    {
      id: 'plan-104',
      day: 'Sat',
      subject: 'Linear Algebra',
      topic: 'SVD & Orthogonality Problem Drill',
      plannedMinutes: 60,
      completed: false,
      createdAt: now - 1000,
    },
  ];
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidLocalISODate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(baseDate: Date, offsetDays: number): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + offsetDays);
  return formatLocalDateISO(d);
}

export function parseISODateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isValidLocalISODate(isoDate)) return isoDate;
  const date = parseISODateLocal(isoDate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getStartOfCurrentWeek(today: Date): Date {
  // Monday as start of calendar week
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dayOfWeek = d.getDay(); // 0=Sun, 1=Mon ... 6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  d.setDate(d.getDate() + diffToMonday);
  return d;
}

/**
 * IAIB Weekly Window Definition: the last 7 calendar days including today ([today - 6, today]).
 */
export function getLast7DaysRange(today = new Date()): {
  startISO: string;
  endISO: string;
} {
  return {
    startISO: addDaysISO(today, -6),
    endISO: addDaysISO(today, 0),
  };
}

export interface WeeklyGoalStats {
  goalHours: number;
  goalTargetMinutes: number;
  completedMinutes: number;
  completedHours: number;
  remainingMinutes: number;
  remainingHours: number;
  surplusMinutes: number;
  surplusHours: number;
  progressPct: number;
  isGoalMet: boolean;
}

export function calculateWeeklyGoalStats(
  weeklyCompletedMinutes: number,
  weeklyGoalHours: number
): WeeklyGoalStats {
  const goalHours = Math.max(1, Math.round(weeklyGoalHours));
  const goalTargetMinutes = goalHours * 60;
  const completedMinutes = Math.max(0, Math.round(weeklyCompletedMinutes));
  const remainingMinutes = Math.max(0, goalTargetMinutes - completedMinutes);
  const surplusMinutes = Math.max(0, completedMinutes - goalTargetMinutes);
  const completedHours = Number((completedMinutes / 60).toFixed(1));
  const remainingHours = Number((remainingMinutes / 60).toFixed(1));
  const surplusHours = Number((surplusMinutes / 60).toFixed(1));
  const isGoalMet = completedMinutes >= goalTargetMinutes;

  const progressPct =
    completedMinutes === 0
      ? 0
      : isGoalMet
      ? 100
      : Math.min(99, Math.round((completedMinutes / goalTargetMinutes) * 100));

  return {
    goalHours,
    goalTargetMinutes,
    completedMinutes,
    completedHours,
    remainingMinutes,
    remainingHours,
    surplusMinutes,
    surplusHours,
    progressPct,
    isGoalMet,
  };
}

export interface WeakestSubjectsAnalysis {
  minConfidence: number | null;
  weakestSubjects: SubjectSummary[];
  isTie: boolean;
  hasInsufficientComparison: boolean;
}

export function getWeakestSubjectsAnalysis(
  subjectSummaries: SubjectSummary[]
): WeakestSubjectsAnalysis {
  const studied = subjectSummaries.filter((s) => s.sessionCount > 0);
  if (studied.length === 0) {
    return {
      minConfidence: null,
      weakestSubjects: [],
      isTie: false,
      hasInsufficientComparison: true,
    };
  }

  const minConfidence = Math.min(...studied.map((s) => s.avgConfidence));
  const weakestSubjects = studied
    .filter((s) => s.avgConfidence === minConfidence)
    .sort((a, b) => {
      if (a.totalMinutes !== b.totalMinutes) {
        return a.totalMinutes - b.totalMinutes;
      }
      return a.sessionCount - b.sessionCount;
    });

  return {
    minConfidence,
    weakestSubjects,
    isTie: weakestSubjects.length > 1,
    hasInsufficientComparison: studied.length < 2,
  };
}

export function createInitialSessions(today = new Date()): StudySession[] {
  const t = (offset: number) => addDaysISO(today, offset);
  const baseTs = today.getTime();

  const baseSessions: StudySession[] = [
    {
      id: 'sess-101',
      date: t(0),
      subject: 'Algorithms & Data Structures',
      topic: 'Dynamic Programming on DAGs & Topological Sort',
      durationMinutes: 95,
      confidence: 5,
      createdAt: baseTs - 1000 * 60 * 90,
    },
    {
      id: 'sess-102',
      date: t(0),
      subject: 'Database Systems',
      topic: 'B+ Tree Indexing & Query Execution Plans',
      durationMinutes: 60,
      confidence: 4,
      createdAt: baseTs - 1000 * 60 * 240,
    },
    {
      id: 'sess-103',
      date: t(-1),
      subject: 'Linear Algebra',
      topic: 'Singular Value Decomposition & Orthogonal Projections',
      durationMinutes: 85,
      confidence: 4,
      createdAt: baseTs - 1000 * 60 * 60 * 22,
    },
    {
      id: 'sess-104',
      date: t(-1),
      subject: 'Probability & Statistics',
      topic: 'Bayes Theorem & Posterior Predictive Distributions',
      durationMinutes: 55,
      confidence: 4,
      createdAt: baseTs - 1000 * 60 * 60 * 26,
    },
    {
      id: 'sess-105',
      date: t(-2),
      subject: 'Algorithms & Data Structures',
      topic: 'Dijkstra & Bellman-Ford Shortest Path Proofs',
      durationMinutes: 110,
      confidence: 5,
      createdAt: baseTs - 1000 * 60 * 60 * 48,
    },
    {
      id: 'sess-106',
      date: t(-2),
      subject: 'Database Systems',
      topic: 'MVCC Isolation Levels & Phantom Reads',
      durationMinutes: 50,
      confidence: 3,
      createdAt: baseTs - 1000 * 60 * 60 * 52,
    },
    {
      id: 'sess-107',
      date: t(-3),
      subject: 'Linear Algebra',
      topic: 'Eigenvalues, Diagonalization & Spectral Theorem',
      durationMinutes: 90,
      confidence: 4,
      createdAt: baseTs - 1000 * 60 * 60 * 74,
    },
    {
      id: 'sess-108',
      date: t(-3),
      subject: 'Probability & Statistics',
      topic: 'Central Limit Theorem & Confidence Intervals',
      durationMinutes: 70,
      confidence: 5,
      createdAt: baseTs - 1000 * 60 * 60 * 78,
    },
    {
      id: 'sess-109',
      date: t(-4),
      subject: 'Operating Systems',
      topic: 'Multi-Level Page Tables & TLB Shootdowns',
      durationMinutes: 65,
      confidence: 2,
      createdAt: baseTs - 1000 * 60 * 60 * 96,
    },
    {
      id: 'sess-110',
      date: t(-4),
      subject: 'Algorithms & Data Structures',
      topic: 'Amortized Analysis & Disjoint Set Union',
      durationMinutes: 75,
      confidence: 4,
      createdAt: baseTs - 1000 * 60 * 60 * 102,
    },
    {
      id: 'sess-111',
      date: t(-5),
      subject: 'Database Systems',
      topic: 'Write-Ahead Logging & ARIES Recovery Protocol',
      durationMinutes: 80,
      confidence: 4,
      createdAt: baseTs - 1000 * 60 * 60 * 124,
    },
    {
      id: 'sess-112',
      date: t(-6),
      subject: 'Operating Systems',
      topic: 'Deadlock Avoidance & Banker Algorithm',
      durationMinutes: 45,
      confidence: 2,
      createdAt: baseTs - 1000 * 60 * 60 * 146,
    },
    {
      id: 'sess-113',
      date: t(-7),
      subject: 'Computer Networks',
      topic: 'TCP Congestion Control (CUBIC & BBR)',
      durationMinutes: 55,
      confidence: 3,
      createdAt: baseTs - 1000 * 60 * 60 * 170,
    },
    {
      id: 'sess-114',
      date: t(-8),
      subject: 'Linear Algebra',
      topic: 'Matrix Rank, Nullspace & Row Reduction',
      durationMinutes: 60,
      confidence: 5,
      createdAt: baseTs - 1000 * 60 * 60 * 194,
    },
    {
      id: 'sess-115',
      date: t(-9),
      subject: 'Operating Systems',
      topic: 'POSIX Thread Synchronization & Condition Variables',
      durationMinutes: 50,
      confidence: 2,
      createdAt: baseTs - 1000 * 60 * 60 * 218,
    },
    {
      id: 'sess-116',
      date: t(-10),
      subject: 'Probability & Statistics',
      topic: 'Maximum Likelihood Estimation Exercises',
      durationMinutes: 65,
      confidence: 4,
      createdAt: baseTs - 1000 * 60 * 60 * 240,
    },
  ];

  return baseSessions.map((session) => ({ ...session, isSample: true }));
}

export function calculateStreak(sessions: StudySession[], today = new Date()): number {
  if (sessions.length === 0) return 0;
  const studiedDates = new Set(sessions.map((s) => s.date));
  let streak = 0;
  let offset = 0;

  // If no session today yet, start checking from yesterday so active streaks don't vanish mid-day
  if (!studiedDates.has(addDaysISO(today, 0))) {
    offset = -1;
  }

  while (studiedDates.has(addDaysISO(today, offset))) {
    streak += 1;
    offset -= 1;
  }

  return streak;
}

const WEEKDAY_SHORTS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WEEKDAY_FULLS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/**
 * Builds the 7 daily buckets for the rolling 7-day window ending on today ([today - 6 .. today]).
 */
export function buildWeeklyActivity(
  sessions: StudySession[],
  today = new Date()
): DailyActivityPoint[] {
  const todayISO = formatLocalDateISO(today);

  return Array.from({ length: 7 }, (_, idx) => {
    const offset = idx - 6; // -6, -5, -4, -3, -2, -1, 0
    const iso = addDaysISO(today, offset);
    const localDate = parseISODateLocal(iso);
    const dow = localDate.getDay();
    const matching = sessions.filter((s) => s.date === iso);
    const minutes = matching.reduce((acc, item) => acc + item.durationMinutes, 0);

    return {
      date: iso,
      dayShort: WEEKDAY_SHORTS[dow],
      dayFull: WEEKDAY_FULLS[dow],
      hours: Number((minutes / 60).toFixed(2)),
      minutes,
      sessions: matching.length,
      isToday: iso === todayISO,
    };
  });
}

export function buildSubjectSummaries(
  sessions: StudySession[],
  today = new Date()
): SubjectSummary[] {
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ).getTime();

  const grouped = new Map<string, StudySession[]>();

  for (const subject of SUBJECT_OPTIONS) {
    grouped.set(subject, []);
  }

  for (const session of sessions) {
    const existing = grouped.get(session.subject) ?? [];
    existing.push(session);
    grouped.set(session.subject, existing);
  }

  const summaries: SubjectSummary[] = [];

  for (const [subject, items] of grouped.entries()) {
    const totalMinutes = items.reduce((acc, s) => acc + s.durationMinutes, 0);
    const avgConfidence =
      items.length > 0
        ? items.reduce((acc, s) => acc + s.confidence, 0) / items.length
        : 0;

    let lastStudiedDate: string | null = null;
    if (items.length > 0) {
      lastStudiedDate = items
        .map((s) => s.date)
        .sort((a, b) => (a === b ? 0 : a > b ? -1 : 1))[0];
    }

    let daysSinceLastStudied: number | null = null;
    if (lastStudiedDate) {
      const lastTs = parseISODateLocal(lastStudiedDate).getTime();
      daysSinceLastStudied = Math.max(
        0,
        Math.round((todayMidnight - lastTs) / (1000 * 60 * 60 * 24))
      );
    }

    summaries.push({
      subject,
      totalMinutes,
      totalHours: Number((totalMinutes / 60).toFixed(1)),
      sessionCount: items.length,
      avgConfidence: Number(avgConfidence.toFixed(1)),
      lastStudiedDate,
      daysSinceLastStudied,
      colorHex: getSubjectColor(subject),
    });
  }

  return summaries.sort((a, b) => b.totalMinutes - a.totalMinutes);
}

export function buildSmartAlerts(
  sessions: StudySession[],
  subjectSummaries: SubjectSummary[],
  weeklyCompletedMinutes: number,
  weeklyGoalHours: number,
  streak: number,
  examInfo?: { examName?: string; examDate?: string },
  today = new Date()
): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const goalStats = calculateWeeklyGoalStats(
    weeklyCompletedMinutes,
    weeklyGoalHours
  );

  // Date-based exam proximity alert (when an exam date is configured)
  const addExamDateAlert = () => {
    const rawExamDate = examInfo?.examDate?.trim() ?? '';
    if (!rawExamDate || !isValidLocalISODate(rawExamDate)) return;
    const todayMidnight = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    ).getTime();
    const daysUntil = Math.round(
      (parseISODateLocal(rawExamDate).getTime() - todayMidnight) /
        (1000 * 60 * 60 * 24)
    );
    const labelName = examInfo?.examName?.trim() || 'Upcoming Exam';
    if (daysUntil === 0) {
      alerts.push({
        id: `alert-exam-date-${rawExamDate}`,
        category: 'revision',
        title: `Exam day today: ${labelName}`,
        description: `Scheduled for ${formatDisplayDate(
          rawExamDate
        )}. Do a calm, concise formula and key-concept review.`,
        metricLabel: 'Today',
        timestampLabel: 'Exam schedule',
        actionLabel: 'Log Review',
      });
    } else if (daysUntil > 0 && daysUntil <= 30) {
      alerts.push({
        id: `alert-exam-date-${rawExamDate}`,
        category: daysUntil <= 7 ? 'shortfall' : 'revision',
        title: `${daysUntil} ${daysUntil === 1 ? 'day' : 'days'} until ${labelName}`,
        description: `Exam date is ${formatDisplayDate(
          rawExamDate
        )}. Allocate focused practice sprints toward lower-confidence subjects ahead of the deadline.`,
        metricLabel: formatDisplayDate(rawExamDate),
        timestampLabel: 'Exam schedule',
        actionLabel: 'Log Session',
      });
    }
  };

  if (sessions.length === 0) {
    alerts.push({
      id: 'alert-empty-starter',
      category: 'neglected',
      title: 'No study sessions recorded yet',
      description: `Log your first focused session to activate subject spacing alerts and track progress toward your ${goalStats.goalHours}-hour (${goalStats.goalTargetMinutes} min) weekly goal.`,
      metricLabel: '0 sessions',
      timestampLabel: 'Getting started',
      subject: SUBJECT_OPTIONS[0],
      actionLabel: 'Log Session',
    });

    alerts.push({
      id: 'alert-goal-shortfall',
      category: 'shortfall',
      title: `${goalStats.goalHours.toFixed(1)} hrs (${goalStats.goalTargetMinutes} min) remaining to hit weekly goal`,
      description: `You have 0 of ${goalStats.goalTargetMinutes} target minutes completed over the last 7 days. Start with a 45-minute block to build early momentum.`,
      metricLabel: '0% complete',
      timestampLabel: 'Weekly pace',
      actionLabel: 'Log Session',
    });

    addExamDateAlert();
    return alerts;
  }

  // 1. Neglected subject reminders: studied subjects not studied in 3+ days first, then unstarted subjects
  const staleStudied = subjectSummaries
    .filter(
      (s) => s.daysSinceLastStudied !== null && s.daysSinceLastStudied >= 3
    )
    .sort((a, b) => (b.daysSinceLastStudied ?? 0) - (a.daysSinceLastStudied ?? 0));

  for (const item of staleStudied) {
    alerts.push({
      id: `alert-neglected-${item.subject}`,
      category: 'neglected',
      title: `${item.subject} not studied in ${item.daysSinceLastStudied} days`,
      description: `It has been ${item.daysSinceLastStudied} days since your last ${item.subject} session (${formatDisplayDate(
        item.lastStudiedDate!
      )}). Short spacing gaps protect long-term retention.`,
      metricLabel: `${item.daysSinceLastStudied} days ago`,
      timestampLabel: '3-day spacing rule',
      subject: item.subject,
      actionLabel: 'Log Session',
    });
  }

  const unstarted = subjectSummaries.filter((s) => s.daysSinceLastStudied === null);
  for (const item of unstarted) {
    alerts.push({
      id: `alert-neglected-${item.subject}`,
      category: 'neglected',
      title: `${item.subject} has not been studied yet`,
      description: `No study sessions logged yet for ${item.subject}. Add a 45-minute starter block to build momentum.`,
      metricLabel: '0 sessions logged',
      timestampLabel: '3-day spacing rule',
      subject: item.subject,
      actionLabel: 'Log Session',
    });
  }

  // 2. Weekly goal shortfall OR achieved alert (exact minute calculation over last 7 days)
  if (goalStats.remainingMinutes > 0) {
    alerts.push({
      id: 'alert-goal-shortfall',
      category: 'shortfall',
      title: `${goalStats.remainingHours.toFixed(1)} hrs (${goalStats.remainingMinutes} min) remaining to hit weekly goal`,
      description: `You have completed ${goalStats.completedHours.toFixed(1)} of ${goalStats.goalHours} target hours (${goalStats.completedMinutes} / ${goalStats.goalTargetMinutes} min) in the last 7 days. You need ${goalStats.remainingMinutes} more minutes to reach your target.`,
      metricLabel: `${goalStats.progressPct}% complete`,
      timestampLabel: 'Weekly pace',
      actionLabel: 'Log Session',
    });
  } else {
    alerts.push({
      id: 'alert-achievement-goal',
      category: 'achievement',
      title:
        goalStats.surplusMinutes > 0
          ? `Weekly study goal exceeded by ${goalStats.surplusHours.toFixed(1)} hrs`
          : 'Weekly study sprint goal achieved',
      description:
        goalStats.surplusMinutes > 0
          ? `Outstanding execution — you logged ${goalStats.completedMinutes} minutes (${goalStats.completedHours.toFixed(
              1
            )} hrs) against your ${goalStats.goalTargetMinutes}-minute (${goalStats.goalHours} hr) weekly goal.`
          : `Outstanding execution — you reached ${goalStats.completedHours.toFixed(
              1
            )} hrs (${goalStats.completedMinutes} min) against your ${goalStats.goalHours} hr weekly target.`,
      metricLabel: '100% target met',
      timestampLabel: 'Goal complete',
    });
  }

  // 3. Date-based exam schedule alert
  addExamDateAlert();

  // 4. Revision reminders (low confidence sessions <= 2)
  const lowConfidenceSessions = [...sessions]
    .filter((s) => s.confidence <= 2)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date > b.date ? -1 : 1;
      return b.createdAt - a.createdAt;
    });

  if (lowConfidenceSessions.length > 0) {
    const topWeak = lowConfidenceSessions[0];
    alerts.push({
      id: `alert-revision-${topWeak.id}`,
      category: 'revision',
      title: `Spaced repetition due: ${topWeak.topic}`,
      description: `You rated your confidence ${topWeak.confidence}/5 in ${topWeak.subject} on ${formatDisplayDate(
        topWeak.date
      )}. A quick active-recall review will reinforce weak concepts.`,
      metricLabel: `${topWeak.confidence}/5 confidence`,
      timestampLabel: 'Revision cue',
      subject: topWeak.subject,
      topic: `Review: ${topWeak.topic}`,
      actionLabel: 'Review Topic',
    });
  }

  // 5. Positive achievement notifications
  if (streak >= 5) {
    alerts.push({
      id: 'alert-achievement-streak',
      category: 'achievement',
      title: `${streak}-day study streak active`,
      description: `Consistent daily study habits beat last-minute cramming. You have maintained uninterrupted focus across ${streak} consecutive days.`,
      metricLabel: `${streak} days straight`,
      timestampLabel: 'Milestone reached',
    });
  }

  const highConfidenceSubject = subjectSummaries.find((s) => s.avgConfidence >= 4.4);
  if (highConfidenceSubject) {
    alerts.push({
      id: `alert-achievement-mastery-${highConfidenceSubject.subject}`,
      category: 'achievement',
      title: `High mastery in ${highConfidenceSubject.subject}`,
      description: `Your average confidence sits at ${highConfidenceSubject.avgConfidence}/5 across ${highConfidenceSubject.sessionCount} sessions (${highConfidenceSubject.totalHours} hrs total).`,
      metricLabel: `${highConfidenceSubject.avgConfidence}/5 avg`,
      timestampLabel: 'Strong performance',
    });
  }

  return alerts;
}
