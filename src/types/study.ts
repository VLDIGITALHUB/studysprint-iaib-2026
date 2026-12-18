export type NavPage =
  | 'dashboard'
  | 'study'
  | 'study-planner'
  | 'progress-insights'
  | 'alerts'
  | 'personal-development'
  | 'profile';

export type StudySubTab = 'tracker' | 'history' | 'pomodoro';
export type StudyPlannerSubTab = 'goals' | 'weekly-plan' | 'exams' | 'revisions';
export type ProgressInsightsSubTab = 'achievements' | 'reports';
export type PersonalDevSubTab = 'skills' | 'daily-routine';

export type NavigationTarget =
  | NavPage
  | 'tracker'
  | 'history'
  | 'pomodoro'
  | 'goals'
  | 'planner'
  | 'exams'
  | 'revisions'
  | 'achievements'
  | 'reports'
  | 'skills'
  | 'water-sleep';

export type SubjectName =
  | 'Algorithms & Data Structures'
  | 'Operating Systems'
  | 'Linear Algebra'
  | 'Database Systems'
  | 'Probability & Statistics'
  | 'Computer Networks';

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD (local date)
  subject: SubjectName | string;
  topic: string;
  durationMinutes: number;
  confidence: 1 | 2 | 3 | 4 | 5;
  createdAt: number;
  isSample?: boolean;
}

export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  soundEnabled: boolean;
  autoStartBreaks: boolean;
}

export interface PomodoroCompletionPrompt {
  id: string;
  subject: string;
  topic: string;
  durationMinutes: number;
  completedCycles: number;
  recommendedNextPhase: 'shortBreak' | 'longBreak';
  recommendedBreakMinutes: number;
  completedAt: number;
}

export interface UserPreferences {
  examName: string;
  examDate: string; // YYYY-MM-DD or ''
  timerPresetMinutes: number;
  shortBreakMinutes?: number;
  longBreakMinutes?: number;
  longBreakInterval?: number;
  pomodoroSoundEnabled?: boolean;
  autoStartBreaks?: boolean;
}

export type LearningStyle =
  | 'Visual learning'
  | 'Reading'
  | 'Listening'
  | 'Practical learning';

export interface StudentProfile {
  gradeLevel: string;
  currentSubjects: string[];
  strongSubjects: string[];
  improveSubjects: string[];
  weeklyStudyGoalHours: number;
  dailySleepGoalHours: number;
  dailyWaterGoalGlasses: number;
  skillsInterested: string[];
  careerInterests: string;
  learningStyle: LearningStyle | '';
  skippedSetup: boolean;
  updatedAt: number | null;
}

export interface PersonalLearningGoal {
  id: string;
  title: string;
  subject: string;
  targetDate: string; // YYYY-MM-DD or ''
  completed: boolean;
  createdAt: number;
}

export type SkillLearningStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface SkillProgressItem {
  id: string;
  name: string;
  status: SkillLearningStatus;
  notes: string;
  isCustom: boolean;
  updatedAt: number;
}

export interface WaterSleepLogEntry {
  id: string;
  date: string; // YYYY-MM-DD (local date)
  sleepHours: number;
  waterGlasses: number;
  note: string;
  updatedAt: number;
}

export type PrepStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface ExamSubjectProgress {
  subject: string;
  status: PrepStatus;
}

export interface ExamItem {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD (local date)
  subjects: ExamSubjectProgress[];
  description: string;
  status: PrepStatus;
  createdAt: number;
  updatedAt: number;
  isSample?: boolean;
}

export type RevisionStatus = 'Pending' | 'Completed';

export interface RevisionItem {
  id: string;
  subject: string;
  topic: string;
  nextRevisionDate: string; // YYYY-MM-DD (local date)
  notes: string;
  status: RevisionStatus;
  createdAt: number;
  updatedAt: number;
  isSample?: boolean;
}

export interface CalendarDayActivity {
  date: string;
  dayOfMonth: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
  totalMinutes: number;
  sessionCount: number;
  hasActivity: boolean;
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  totalValidMinutes: number;
  totalValidSessions: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  unlocked: boolean;
  progressText: string;
  progressPct: number;
  metricBadge: string;
}

export type ReportRangeMode = 'weekly' | 'monthly' | 'custom';

export interface StudyReportSubjectRow {
  subject: string;
  totalMinutes: number;
  totalHours: number;
  sharePct: number;
  sessionCount: number;
  avgConfidence: number | null;
  colorHex: string;
}

export interface StudyReportData {
  mode: ReportRangeMode;
  periodLabel: string;
  startDate: string;
  endDate: string;
  generatedAtISO: string;
  generatedDisplay: string;
  totalMinutes: number;
  totalHours: number;
  sessionCount: number;
  averageSessionMinutes: number;
  activeDaysCount: number;
  weeklyGoalHours: number;
  weeklyGoalCompletionPct: number | null;
  mostStudiedSubjects: string[];
  mostStudiedMinutes: number;
  overallAvgConfidence: number | null;
  subjectRows: StudyReportSubjectRow[];
}

export type AlertCategory =
  | 'neglected'
  | 'shortfall'
  | 'revision'
  | 'achievement';

export type AlertPriority = 'high' | 'medium' | 'positive';

export interface SmartAlert {
  id: string;
  category: AlertCategory;
  priority?: AlertPriority;
  title: string;
  description: string;
  metricLabel: string;
  timestampLabel: string;
  subject?: string;
  topic?: string;
  actionLabel?: string;
  targetRoute?: NavigationTarget;
  dismissed?: boolean;
}

export interface SubjectSummary {
  subject: string;
  totalMinutes: number;
  totalHours: number;
  sessionCount: number;
  avgConfidence: number;
  lastStudiedDate: string | null;
  daysSinceLastStudied: number | null;
  colorHex: string;
}

export interface DailyActivityPoint {
  date: string;
  dayShort: string;
  dayFull: string;
  hours: number;
  minutes: number;
  sessions: number;
  isToday: boolean;
}

export type WeekdayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface WeeklyPlanItem {
  id: string;
  day: WeekdayKey;
  subject: string;
  topic: string;
  plannedMinutes: number;
  completed: boolean;
  createdAt: number;
  isSample?: boolean;
}
