import {
  AchievementItem,
  CalendarDayActivity,
  DailyActivityPoint,
  ExamItem,
  LearningStyle,
  PrepStatus,
  ReportRangeMode,
  RevisionItem,
  SmartAlert,
  StreakSummary,
  StudyReportData,
  StudyReportSubjectRow,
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

export const GRADE_LEVEL_OPTIONS: string[] = [
  'High School — Grade 9',
  'High School — Grade 10',
  'High School — Grade 11',
  'High School — Grade 12',
  'Undergraduate — Year 1',
  'Undergraduate — Year 2',
  'Undergraduate — Year 3',
  'Undergraduate — Year 4',
  'Graduate / Postgraduate',
  'Competitive Exam / Certification',
];

export const LEARNING_STYLE_OPTIONS: Array<{
  value: LearningStyle;
  description: string;
}> = [
  {
    value: 'Visual learning',
    description: 'Diagrams, flowcharts, mind maps, and visual summaries',
  },
  {
    value: 'Reading',
    description: 'Textbooks, structured notes, papers, and written guides',
  },
  {
    value: 'Listening',
    description: 'Lectures, audio explanations, and verbal discussions',
  },
  {
    value: 'Practical learning',
    description: 'Hands-on labs, coding drills, and practice problems',
  },
];

export const SKILL_SUGGESTION_OPTIONS: string[] = [
  'Problem Solving',
  'Programming & Coding',
  'Data Analysis',
  'Technical Writing',
  'Time Management',
  'Research Methods',
  'Public Speaking',
  'Applied Mathematics',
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
      isSample: true,
    },
    {
      id: 'plan-102',
      day: 'Wed',
      subject: 'Algorithms & Data Structures',
      topic: 'Graph Shortest Paths & Union-Find Timed Set',
      plannedMinutes: 75,
      completed: false,
      createdAt: now - 3000,
      isSample: true,
    },
    {
      id: 'plan-103',
      day: 'Fri',
      subject: 'Computer Networks',
      topic: 'TCP Congestion Control & Flow Windows Review',
      plannedMinutes: 45,
      completed: false,
      createdAt: now - 2000,
      isSample: true,
    },
    {
      id: 'plan-104',
      day: 'Sat',
      subject: 'Linear Algebra',
      topic: 'SVD & Orthogonality Problem Drill',
      plannedMinutes: 60,
      completed: false,
      createdAt: now - 1000,
      isSample: true,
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

export function createInitialDemoExams(today = new Date()): ExamItem[] {
  const now = today.getTime();
  return [
    {
      id: 'demo-exam-101',
      name: 'Linear Algebra Diagnostic Quiz',
      date: addDaysISO(today, 6),
      subjects: [{ subject: 'Linear Algebra', status: 'In Progress' }],
      description: 'Sample exam entry — covers eigenvalues, SVD, and orthogonality.',
      status: 'In Progress',
      createdAt: now - 5000,
      updatedAt: now - 5000,
      isSample: true,
    },
    {
      id: 'demo-exam-102',
      name: 'Systems & Algorithms Midterm',
      date: addDaysISO(today, 18),
      subjects: [
        { subject: 'Algorithms & Data Structures', status: 'Completed' },
        { subject: 'Operating Systems', status: 'In Progress' },
        { subject: 'Database Systems', status: 'Not Started' },
      ],
      description: 'Sample cumulative midterm spanning core CS topics.',
      status: 'In Progress',
      createdAt: now - 4000,
      updatedAt: now - 4000,
      isSample: true,
    },
  ];
}

export function createInitialDemoRevisions(today = new Date()): RevisionItem[] {
  const now = today.getTime();
  return [
    {
      id: 'demo-rev-101',
      subject: 'Operating Systems',
      topic: 'Multi-Level Page Tables & TLB Shootdowns',
      nextRevisionDate: addDaysISO(today, 0),
      notes: 'Sample revision task — focus on page-walk latency calculations.',
      status: 'Pending',
      createdAt: now - 3000,
      updatedAt: now - 3000,
      isSample: true,
    },
    {
      id: 'demo-rev-102',
      subject: 'Computer Networks',
      topic: 'TCP Congestion Control (CUBIC & BBR)',
      nextRevisionDate: addDaysISO(today, 2),
      notes: 'Sample revision task — compare cwnd growth phases.',
      status: 'Pending',
      createdAt: now - 2000,
      updatedAt: now - 2000,
      isSample: true,
    },
  ];
}

export function getDaysDifferenceISO(
  targetISODate: string,
  baseDate = new Date()
): number | null {
  if (!isValidLocalISODate(targetISODate)) return null;
  const baseMidnight = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate()
  ).getTime();
  const targetMidnight = parseISODateLocal(targetISODate).getTime();
  return Math.round((targetMidnight - baseMidnight) / (1000 * 60 * 60 * 24));
}

export function calculateExamProgressPct(exam: Pick<ExamItem, 'subjects' | 'status'>): number {
  if (exam.subjects.length === 0) {
    if (exam.status === 'Completed') return 100;
    if (exam.status === 'In Progress') return 50;
    return 0;
  }
  const scoreMap: Record<PrepStatus, number> = {
    'Not Started': 0,
    'In Progress': 50,
    Completed: 100,
  };
  const total = exam.subjects.reduce((acc, s) => acc + scoreMap[s.status], 0);
  return Math.round(total / exam.subjects.length);
}

export function getValidSessionsForStreak(
  sessions: StudySession[],
  today = new Date()
): StudySession[] {
  const todayISO = formatLocalDateISO(today);
  return sessions.filter(
    (s) =>
      isValidLocalISODate(s.date) &&
      s.date <= todayISO &&
      Number.isFinite(s.durationMinutes) &&
      s.durationMinutes >= 1
  );
}

export function calculateStreak(sessions: StudySession[], today = new Date()): number {
  const validSessions = getValidSessionsForStreak(sessions, today);
  if (validSessions.length === 0) return 0;
  const studiedDates = new Set(validSessions.map((s) => s.date));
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

export function calculateLongestStreak(
  sessions: StudySession[],
  today = new Date()
): number {
  const validSessions = getValidSessionsForStreak(sessions, today);
  if (validSessions.length === 0) return 0;
  const sortedDates = Array.from(new Set(validSessions.map((s) => s.date))).sort();
  let longest = 0;
  let current = 0;
  let prevDate: Date | null = null;

  for (const iso of sortedDates) {
    const dt = parseISODateLocal(iso);
    if (prevDate) {
      const diffDays = Math.round(
        (dt.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      current = diffDays === 1 ? current + 1 : 1;
    } else {
      current = 1;
    }
    if (current > longest) longest = current;
    prevDate = dt;
  }

  return longest;
}

export function buildStreakSummary(
  sessions: StudySession[],
  today = new Date()
): StreakSummary {
  const validSessions = getValidSessionsForStreak(sessions, today);
  const activeDateSet = new Set(validSessions.map((s) => s.date));
  const totalValidMinutes = validSessions.reduce(
    (acc, s) => acc + s.durationMinutes,
    0
  );
  return {
    currentStreak: calculateStreak(validSessions, today),
    longestStreak: calculateLongestStreak(validSessions, today),
    totalActiveDays: activeDateSet.size,
    totalValidMinutes,
    totalValidSessions: validSessions.length,
  };
}

export function buildMonthlyActivityCalendar(
  sessions: StudySession[],
  year: number,
  monthZeroIndexed: number,
  today = new Date()
): CalendarDayActivity[] {
  const todayISO = formatLocalDateISO(today);
  const validSessions = getValidSessionsForStreak(sessions, today);
  const dayTotals = new Map<string, { minutes: number; count: number }>();

  for (const s of validSessions) {
    const curr = dayTotals.get(s.date) ?? { minutes: 0, count: 0 };
    curr.minutes += s.durationMinutes;
    curr.count += 1;
    dayTotals.set(s.date, curr);
  }

  const firstOfMonth = new Date(year, monthZeroIndexed, 1);
  const daysInMonth = new Date(year, monthZeroIndexed + 1, 0).getDate();
  // Monday-based index (0 = Mon .. 6 = Sun)
  const firstDowMon = (firstOfMonth.getDay() + 6) % 7;
  const totalCells = Math.ceil((firstDowMon + daysInMonth) / 7) * 7;

  const gridStart = new Date(year, monthZeroIndexed, 1 - firstDowMon);

  return Array.from({ length: totalCells }, (_, idx) => {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + idx
    );
    const iso = formatLocalDateISO(cellDate);
    const inCurrentMonth =
      cellDate.getFullYear() === year && cellDate.getMonth() === monthZeroIndexed;
    const isFuture = iso > todayISO;
    const totals = !isFuture ? dayTotals.get(iso) : undefined;

    return {
      date: iso,
      dayOfMonth: cellDate.getDate(),
      inCurrentMonth,
      isToday: iso === todayISO,
      isFuture,
      totalMinutes: totals?.minutes ?? 0,
      sessionCount: totals?.count ?? 0,
      hasActivity: (totals?.minutes ?? 0) > 0,
    };
  });
}

export function evaluateAchievements(
  sessions: StudySession[],
  weeklyGoalHours: number,
  today = new Date()
): AchievementItem[] {
  const validSessions = getValidSessionsForStreak(sessions, today);
  const streakSummary = buildStreakSummary(validSessions, today);
  const totalHours = Number((streakSummary.totalValidMinutes / 60).toFixed(1));
  const bestStreak = Math.max(
    streakSummary.currentStreak,
    streakSummary.longestStreak
  );

  const weeklyRange = getLast7DaysRange(today);
  const weeklyCompletedMinutes = validSessions
    .filter(
      (s) => s.date >= weeklyRange.startISO && s.date <= weeklyRange.endISO
    )
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const goalStats = calculateWeeklyGoalStats(
    weeklyCompletedMinutes,
    weeklyGoalHours
  );

  const pct = (value: number, target: number) =>
    value <= 0 ? 0 : Math.min(100, Math.round((value / target) * 100));

  return [
    {
      id: 'ach-first-entry',
      title: 'First Study Entry',
      description: 'Log your first valid study session to begin tracking focus.',
      criteriaLabel: 'At least 1 logged session',
      unlocked: streakSummary.totalValidSessions >= 1,
      progressText:
        streakSummary.totalValidSessions >= 1
          ? `${streakSummary.totalValidSessions} sessions logged`
          : '0 / 1 session',
      progressPct: pct(streakSummary.totalValidSessions, 1),
      metricBadge: 'Starter',
    },
    {
      id: 'ach-streak-3',
      title: '3-Day Study Streak',
      description: 'Maintain valid study activity for 3 consecutive calendar days.',
      criteriaLabel: '3 consecutive active days',
      unlocked: bestStreak >= 3,
      progressText: `${Math.min(3, bestStreak)} / 3 days`,
      progressPct: pct(bestStreak, 3),
      metricBadge: 'Consistency',
    },
    {
      id: 'ach-streak-7',
      title: '7-Day Study Streak',
      description: 'Sustain daily focused study across an entire 7-day week.',
      criteriaLabel: '7 consecutive active days',
      unlocked: bestStreak >= 7,
      progressText: `${Math.min(7, bestStreak)} / 7 days`,
      progressPct: pct(bestStreak, 7),
      metricBadge: 'Momentum',
    },
    {
      id: 'ach-hours-10',
      title: '10 Hours Studied',
      description: 'Accumulate 600 total minutes (10 hours) of logged study.',
      criteriaLabel: '10.0 cumulative hours',
      unlocked: streakSummary.totalValidMinutes >= 600,
      progressText: `${Math.min(10, totalHours).toFixed(1)} / 10.0 hrs`,
      progressPct: pct(streakSummary.totalValidMinutes, 600),
      metricBadge: 'Depth',
    },
    {
      id: 'ach-hours-25',
      title: '25 Hours Studied',
      description: 'Reach 1,500 total minutes (25 hours) of focused preparation.',
      criteriaLabel: '25.0 cumulative hours',
      unlocked: streakSummary.totalValidMinutes >= 1500,
      progressText: `${Math.min(25, totalHours).toFixed(1)} / 25.0 hrs`,
      progressPct: pct(streakSummary.totalValidMinutes, 1500),
      metricBadge: 'Mastery',
    },
    {
      id: 'ach-weekly-goal',
      title: 'Weekly Goal Completed',
      description: 'Complete 100% of your active 7-day weekly study target.',
      criteriaLabel: `${goalStats.goalHours}h in rolling 7 days`,
      unlocked: goalStats.isGoalMet,
      progressText: `${goalStats.completedHours.toFixed(1)} / ${goalStats.goalHours} hrs`,
      progressPct: goalStats.progressPct,
      metricBadge: 'Target Met',
    },
  ];
}

export function buildStudyReportData(
  sessions: StudySession[],
  weeklyGoalHours: number,
  mode: ReportRangeMode,
  customStartISO = '',
  customEndISO = '',
  now = new Date()
): StudyReportData {
  let startDate: string;
  let endDate: string;
  let periodLabel: string;

  if (mode === 'weekly') {
    const r = getLast7DaysRange(now);
    startDate = r.startISO;
    endDate = r.endISO;
    periodLabel = 'Weekly Report (Last 7 Days)';
  } else if (mode === 'monthly') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    startDate = formatLocalDateISO(firstDay);
    endDate = formatLocalDateISO(now);
    const monthName = now.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
    periodLabel = `Monthly Report (${monthName} to Date)`;
  } else {
    const fallbackStart = addDaysISO(now, -29);
    const fallbackEnd = formatLocalDateISO(now);
    startDate = isValidLocalISODate(customStartISO) ? customStartISO : fallbackStart;
    endDate = isValidLocalISODate(customEndISO) ? customEndISO : fallbackEnd;
    if (startDate > endDate) {
      const tmp = startDate;
      startDate = endDate;
      endDate = tmp;
    }
    periodLabel = 'Custom Date Range Report';
  }

  const matching = sessions.filter(
    (s) =>
      isValidLocalISODate(s.date) &&
      s.date >= startDate &&
      s.date <= endDate &&
      Number.isFinite(s.durationMinutes) &&
      s.durationMinutes >= 1
  );

  const totalMinutes = matching.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalHours = Number((totalMinutes / 60).toFixed(1));
  const sessionCount = matching.length;
  const averageSessionMinutes =
    sessionCount > 0 ? Math.round(totalMinutes / sessionCount) : 0;
  const activeDaysCount = new Set(matching.map((s) => s.date)).size;

  const overallAvgConfidence =
    sessionCount > 0
      ? Number(
          (
            matching.reduce((acc, s) => acc + s.confidence, 0) / sessionCount
          ).toFixed(1)
        )
      : null;

  const bySubject = new Map<string, StudySession[]>();
  for (const s of matching) {
    const list = bySubject.get(s.subject) ?? [];
    list.push(s);
    bySubject.set(s.subject, list);
  }

  const subjectRows: StudyReportSubjectRow[] = Array.from(bySubject.entries())
    .map(([subject, items]) => {
      const mins = items.reduce((acc, item) => acc + item.durationMinutes, 0);
      const avgConf =
        items.length > 0
          ? Number(
              (
                items.reduce((acc, item) => acc + item.confidence, 0) / items.length
              ).toFixed(1)
            )
          : null;
      return {
        subject,
        totalMinutes: mins,
        totalHours: Number((mins / 60).toFixed(1)),
        sharePct: totalMinutes > 0 ? Math.round((mins / totalMinutes) * 100) : 0,
        sessionCount: items.length,
        avgConfidence: avgConf,
        colorHex: getSubjectColor(subject),
      };
    })
    .sort((a, b) => b.totalMinutes - a.totalMinutes);

  const maxMinutes = subjectRows.length > 0 ? subjectRows[0].totalMinutes : 0;
  const mostStudiedSubjects =
    maxMinutes > 0
      ? subjectRows
          .filter((r) => r.totalMinutes === maxMinutes)
          .map((r) => r.subject)
      : [];

  const goalStats = calculateWeeklyGoalStats(totalMinutes, weeklyGoalHours);
  const weeklyGoalCompletionPct = mode === 'weekly' ? goalStats.progressPct : null;

  return {
    mode,
    periodLabel,
    startDate,
    endDate,
    generatedAtISO: formatLocalDateISO(now),
    generatedDisplay: now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }),
    totalMinutes,
    totalHours,
    sessionCount,
    averageSessionMinutes,
    activeDaysCount,
    weeklyGoalHours: goalStats.goalHours,
    weeklyGoalCompletionPct,
    mostStudiedSubjects,
    mostStudiedMinutes: maxMinutes,
    overallAvgConfidence,
    subjectRows,
  };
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
  today = new Date(),
  exams: ExamItem[] = [],
  revisions: RevisionItem[] = []
): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const todayISO = formatLocalDateISO(today);
  const goalStats = calculateWeeklyGoalStats(
    weeklyCompletedMinutes,
    weeklyGoalHours
  );

  // Date-based exam proximity alerts (integrating both Exams list & Goals exam milestone without duplicates)
  const addExamDateAlert = () => {
    const seenKeys = new Set<string>();

    const pushExamReminder = (
      idSuffix: string,
      titleName: string,
      dateStr: string
    ) => {
      if (!dateStr || !isValidLocalISODate(dateStr)) return;
      const dedupeKey = `${titleName.toLowerCase()}::${dateStr}`;
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);

      const daysUntil = getDaysDifferenceISO(dateStr, today);
      if (daysUntil === null) return;

      if (daysUntil === 0) {
        alerts.push({
          id: `alert-exam-date-${idSuffix}`,
          category: 'revision',
          priority: 'high',
          title: `Exam day today: ${titleName}`,
          description: `Scheduled for ${formatDisplayDate(
            dateStr
          )}. Do a calm, concise formula and key-concept review.`,
          metricLabel: 'Today',
          timestampLabel: 'Exam schedule',
          actionLabel: 'Log Review',
          targetRoute: 'exams',
        });
      } else if (daysUntil > 0 && daysUntil <= 30) {
        alerts.push({
          id: `alert-exam-date-${idSuffix}`,
          category: daysUntil <= 7 ? 'shortfall' : 'revision',
          priority: daysUntil <= 7 ? 'high' : 'medium',
          title: `${daysUntil} ${daysUntil === 1 ? 'day' : 'days'} until ${titleName}`,
          description: `Exam date is ${formatDisplayDate(
            dateStr
          )}. Allocate focused practice sprints toward lower-confidence subjects ahead of the deadline.`,
          metricLabel: formatDisplayDate(dateStr),
          timestampLabel: 'Exam schedule',
          actionLabel: 'View Exam',
          targetRoute: 'exams',
        });
      }
    };

    const upcomingTrackedExams = [...exams]
      .filter((e) => e.status !== 'Completed')
      .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? -1 : 1));
    for (const exam of upcomingTrackedExams) {
      pushExamReminder(exam.id, exam.name, exam.date);
    }

    const rawExamDate = examInfo?.examDate?.trim() ?? '';
    const labelName = examInfo?.examName?.trim() || 'Upcoming Exam';
    if (rawExamDate) {
      pushExamReminder(rawExamDate, labelName, rawExamDate);
    }
  };

  // Date-based pending & overdue revision task reminders
  const addRevisionScheduleAlerts = () => {
    const pendingRevisions = [...revisions]
      .filter((r) => r.status === 'Pending' && isValidLocalISODate(r.nextRevisionDate))
      .sort((a, b) =>
        a.nextRevisionDate === b.nextRevisionDate
          ? a.createdAt - b.createdAt
          : a.nextRevisionDate < b.nextRevisionDate
          ? -1
          : 1
      );

    const overdue = pendingRevisions.filter((r) => r.nextRevisionDate < todayISO);
    const dueToday = pendingRevisions.filter((r) => r.nextRevisionDate === todayISO);
    const dueSoon = pendingRevisions.filter((r) => {
      const diff = getDaysDifferenceISO(r.nextRevisionDate, today);
      return diff !== null && diff > 0 && diff <= 2;
    });

    if (overdue.length > 0) {
      const first = overdue[0];
      const daysLate = Math.abs(
        getDaysDifferenceISO(first.nextRevisionDate, today) ?? 1
      );
      alerts.push({
        id: `alert-pending-rev-overdue-${first.id}`,
        category: 'revision',
        priority: 'high',
        title:
          overdue.length === 1
            ? `Overdue revision: ${first.topic}`
            : `${overdue.length} overdue revisions — starting with ${first.topic}`,
        description: `${first.subject} was scheduled for ${formatDisplayDate(
          first.nextRevisionDate
        )} (${daysLate} ${daysLate === 1 ? 'day' : 'days'} overdue). Review or reschedule it in Study Planner.`,
        metricLabel: `${overdue.length} overdue`,
        timestampLabel: 'Revision schedule',
        subject: first.subject,
        topic: `Revise: ${first.topic}`,
        actionLabel: 'Open Revisions',
        targetRoute: 'revisions',
      });
    }

    if (dueToday.length > 0) {
      const first = dueToday[0];
      alerts.push({
        id: `alert-pending-rev-today-${first.id}`,
        category: 'revision',
        priority: 'high',
        title:
          dueToday.length === 1
            ? `Revision due today: ${first.topic}`
            : `${dueToday.length} revisions due today (${first.subject})`,
        description: `Scheduled for today (${formatDisplayDate(
          todayISO
        )}). Complete an active-recall review session to keep concepts fresh.`,
        metricLabel: 'Due Today',
        timestampLabel: 'Revision schedule',
        subject: first.subject,
        topic: `Revise: ${first.topic}`,
        actionLabel: 'Log Review',
      });
    } else if (dueSoon.length > 0 && overdue.length === 0) {
      const next = dueSoon[0];
      const daysUntil = getDaysDifferenceISO(next.nextRevisionDate, today) ?? 1;
      alerts.push({
        id: `alert-pending-rev-soon-${next.id}`,
        category: 'revision',
        priority: 'medium',
        title: `Upcoming revision in ${daysUntil} ${daysUntil === 1 ? 'day' : 'days'}: ${next.topic}`,
        description: `${next.subject} is scheduled for ${formatDisplayDate(
          next.nextRevisionDate
        )}. Keep notes handy for a focused review block.`,
        metricLabel: formatDisplayDate(next.nextRevisionDate),
        timestampLabel: 'Revision schedule',
        subject: next.subject,
        topic: `Revise: ${next.topic}`,
        actionLabel: 'Open Revisions',
        targetRoute: 'revisions',
      });
    }
  };

  if (sessions.length === 0) {
    alerts.push({
      id: 'alert-empty-starter',
      category: 'neglected',
      priority: 'medium',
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
      priority: 'high',
      title: `${goalStats.goalHours.toFixed(1)} hrs (${goalStats.goalTargetMinutes} min) remaining to hit weekly goal`,
      description: `You have 0 of ${goalStats.goalTargetMinutes} target minutes completed over the last 7 days. Start with a 45-minute block to build early momentum.`,
      metricLabel: '0% complete',
      timestampLabel: 'Weekly pace',
      actionLabel: 'Log Session',
    });

    addExamDateAlert();
    addRevisionScheduleAlerts();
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
      priority: (item.daysSinceLastStudied ?? 0) >= 5 ? 'high' : 'medium',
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
      priority: 'medium',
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
      priority: 'high',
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
      priority: 'positive',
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

  // 3. Date-based exam schedule & pending/overdue revision alerts
  addExamDateAlert();
  addRevisionScheduleAlerts();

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
      priority: 'medium',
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
      priority: 'positive',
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
      priority: 'positive',
      title: `High mastery in ${highConfidenceSubject.subject}`,
      description: `Your average confidence sits at ${highConfidenceSubject.avgConfidence}/5 across ${highConfidenceSubject.sessionCount} sessions (${highConfidenceSubject.totalHours} hrs total).`,
      metricLabel: `${highConfidenceSubject.avgConfidence}/5 avg`,
      timestampLabel: 'Strong performance',
    });
  }

  return alerts;
}
