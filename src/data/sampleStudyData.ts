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
  const date = parseISODateLocal(isoDate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getStartOfCurrentWeek(today: Date): Date {
  // Monday as start of sprint week
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dayOfWeek = d.getDay(); // 0=Sun, 1=Mon ... 6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  d.setDate(d.getDate() + diffToMonday);
  return d;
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

export function buildWeeklyActivity(
  sessions: StudySession[],
  today = new Date()
): DailyActivityPoint[] {
  const weekStart = getStartOfCurrentWeek(today);
  const todayISO = formatLocalDateISO(today);
  const dayShorts = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayFulls = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  return dayShorts.map((dayShort, idx) => {
    const iso = addDaysISO(weekStart, idx);
    const matching = sessions.filter((s) => s.date === iso);
    const minutes = matching.reduce((acc, item) => acc + item.durationMinutes, 0);
    return {
      date: iso,
      dayShort,
      dayFull: dayFulls[idx],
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
  weeklyCompletedHours: number,
  weeklyGoalHours: number,
  streak: number
): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  if (sessions.length === 0) {
    alerts.push({
      id: 'alert-empty-starter',
      category: 'neglected',
      title: 'No study sessions recorded yet',
      description: `Log your first focused session to activate subject spacing alerts and track progress toward your ${weeklyGoalHours}-hour weekly goal.`,
      metricLabel: '0 sessions',
      timestampLabel: 'Getting started',
      subject: SUBJECT_OPTIONS[0],
      actionLabel: 'Log Session',
    });

    if (weeklyGoalHours > 0) {
      alerts.push({
        id: 'alert-goal-shortfall',
        category: 'shortfall',
        title: `${weeklyGoalHours.toFixed(1)} hrs remaining to hit weekly goal`,
        description: `You have 0.0 of ${weeklyGoalHours} target hours completed this week. Start with a 45-minute block to build early momentum.`,
        metricLabel: '0% complete',
        timestampLabel: 'Weekly pace',
        actionLabel: 'Log Session',
      });
    }
    return alerts;
  }

  // 1. Neglected subject reminders (not studied in the last 3 days or 0 sessions)
  const neglected = subjectSummaries.filter(
    (s) => s.daysSinceLastStudied === null || s.daysSinceLastStudied >= 3
  );
  for (const item of neglected) {
    alerts.push({
      id: `alert-neglected-${item.subject}`,
      category: 'neglected',
      title:
        item.daysSinceLastStudied === null
          ? `${item.subject} has not been studied yet`
          : `${item.subject} not studied in ${item.daysSinceLastStudied} days`,
      description:
        item.daysSinceLastStudied === null
          ? `No study sessions logged yet for ${item.subject}. Add a 45-minute starter block to build momentum.`
          : `It has been ${item.daysSinceLastStudied} days since your last ${item.subject} session (${formatDisplayDate(
              item.lastStudiedDate!
            )}). Short spacing gaps protect long-term retention.`,
      metricLabel:
        item.daysSinceLastStudied === null
          ? '0 sessions logged'
          : `${item.daysSinceLastStudied} days ago`,
      timestampLabel: '3-day spacing rule',
      subject: item.subject,
      actionLabel: 'Log Session',
    });
  }

  // 2. Weekly goal shortfall alert
  const remaining = Math.max(0, Number((weeklyGoalHours - weeklyCompletedHours).toFixed(1)));
  if (remaining > 0) {
    const remainingMinutes = Math.round(remaining * 60);
    alerts.push({
      id: 'alert-goal-shortfall',
      category: 'shortfall',
      title: `${remaining} hrs (${remainingMinutes} min) remaining to hit weekly goal`,
      description: `You have completed ${weeklyCompletedHours.toFixed(
        1
      )} of ${weeklyGoalHours} target hours this week. You need ${remaining} more hours to reach your target.`,
      metricLabel: `${Math.round((weeklyCompletedHours / Math.max(1, weeklyGoalHours)) * 100)}% complete`,
      timestampLabel: 'Weekly pace',
      actionLabel: 'Log Session',
    });
  }

  // 3. Revision reminders (low confidence sessions <= 2)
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

  // 4. Positive achievement notifications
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

  if (remaining === 0 && weeklyGoalHours > 0) {
    alerts.push({
      id: 'alert-achievement-goal',
      category: 'achievement',
      title: 'Weekly study sprint goal achieved',
      description: `Outstanding execution — you reached ${weeklyCompletedHours.toFixed(
        1
      )} hrs against your ${weeklyGoalHours} hr weekly target.`,
      metricLabel: '100% target met',
      timestampLabel: 'Goal complete',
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
