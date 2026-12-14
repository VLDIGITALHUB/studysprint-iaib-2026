export type NavPage =
  | 'dashboard'
  | 'tracker'
  | 'history'
  | 'goals'
  | 'planner'
  | 'alerts';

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

export interface UserPreferences {
  examName: string;
  examDate: string; // YYYY-MM-DD or ''
  timerPresetMinutes: number;
}

export type AlertCategory =
  | 'neglected'
  | 'shortfall'
  | 'revision'
  | 'achievement';

export interface SmartAlert {
  id: string;
  category: AlertCategory;
  title: string;
  description: string;
  metricLabel: string;
  timestampLabel: string;
  subject?: string;
  topic?: string;
  actionLabel?: string;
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
}
