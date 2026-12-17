import {
  addDaysISO,
  createInitialSessions,
  createInitialWeeklyPlan,
  isValidLocalISODate,
  WEEKDAY_OPTIONS,
} from '../data/sampleStudyData';
import {
  StudySession,
  UserPreferences,
  WeekdayKey,
  WeeklyPlanItem,
} from '../types/study';

export { isValidLocalISODate };

export const STORAGE_KEYS = {
  SESSIONS: 'studysprint.sessions.v1',
  WEEKLY_GOAL: 'studysprint.weeklyGoalHours.v1',
  DISMISSED_ALERTS: 'studysprint.dismissedAlerts.v1',
  PREFERENCES: 'studysprint.preferences.v1',
  WEEKLY_PLAN: 'studysprint.weeklyPlan.v1',
} as const;

export interface SessionInputValidationResult {
  valid: boolean;
  error?: string;
  normalized?: {
    date: string;
    subject: string;
    topic: string;
    durationMinutes: number;
    confidence: 1 | 2 | 3 | 4 | 5;
  };
}

const POSITIVE_INT_RE = /^\d+$/;

function parsePositiveIntegerMinutes(rawInput: string | number): number | null {
  if (typeof rawInput === 'number') {
    if (!Number.isInteger(rawInput) || rawInput < 1) return null;
    return rawInput;
  }
  const trimmed = String(rawInput ?? '').trim();
  if (!POSITIVE_INT_RE.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return parsed;
}

export function validateSessionInput(input: {
  date: string;
  subject: string;
  topic: string;
  durationMinutes: string | number;
  confidence: number;
}): SessionInputValidationResult {
  const date = String(input.date ?? '').trim();
  const subject = String(input.subject ?? '').trim();
  const topic = String(input.topic ?? '').trim();
  const parsedDuration = parsePositiveIntegerMinutes(input.durationMinutes);
  const rawConfidence = Number(input.confidence);

  if (!date || !isValidLocalISODate(date)) {
    return { valid: false, error: 'Please select a valid study date.' };
  }
  if (!subject) {
    return { valid: false, error: 'Please select or enter a subject name.' };
  }
  if (!topic) {
    return { valid: false, error: 'Please enter the topic you studied.' };
  }
  if (parsedDuration === null) {
    return {
      valid: false,
      error: 'Study duration must be a positive whole number of minutes (at least 1).',
    };
  }
  if (parsedDuration > 1440) {
    return {
      valid: false,
      error: 'Single study session duration cannot exceed 1440 minutes (24 hours).',
    };
  }
  if (
    !Number.isInteger(rawConfidence) ||
    rawConfidence < 1 ||
    rawConfidence > 5
  ) {
    return {
      valid: false,
      error: 'Confidence rating must be an integer between 1 and 5.',
    };
  }

  return {
    valid: true,
    normalized: {
      date,
      subject,
      topic,
      durationMinutes: parsedDuration,
      confidence: rawConfidence as 1 | 2 | 3 | 4 | 5,
    },
  };
}

function isValidStoredSession(item: unknown): item is StudySession {
  if (!item || typeof item !== 'object') return false;
  const s = item as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    s.id.length > 0 &&
    typeof s.date === 'string' &&
    isValidLocalISODate(s.date) &&
    typeof s.subject === 'string' &&
    s.subject.trim().length > 0 &&
    typeof s.topic === 'string' &&
    s.topic.trim().length > 0 &&
    typeof s.durationMinutes === 'number' &&
    Number.isInteger(s.durationMinutes) &&
    s.durationMinutes >= 1 &&
    s.durationMinutes <= 1440 &&
    typeof s.confidence === 'number' &&
    Number.isInteger(s.confidence) &&
    s.confidence >= 1 &&
    s.confidence <= 5 &&
    typeof s.createdAt === 'number' &&
    Number.isFinite(s.createdAt)
  );
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadSessionsFromStorage(): StudySession[] {
  const storage = getStorage();
  if (!storage) return createInitialSessions();

  try {
    const raw = storage.getItem(STORAGE_KEYS.SESSIONS);
    if (raw === null) {
      const initial = createInitialSessions();
      saveSessionsToStorage(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored sessions payload is not an array');
    }
    const validItems = parsed.filter(isValidStoredSession);
    return validItems;
  } catch {
    const fallback = createInitialSessions();
    saveSessionsToStorage(fallback);
    return fallback;
  }
}

export function saveSessionsToStorage(sessions: StudySession[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota / private-browsing write errors gracefully
  }
}

export function loadWeeklyGoalFromStorage(): number {
  const storage = getStorage();
  if (!storage) return 20;
  try {
    const raw = storage.getItem(STORAGE_KEYS.WEEKLY_GOAL);
    if (raw === null) return 20;
    const parsed = Number(JSON.parse(raw));
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 168) {
      return 20;
    }
    return Math.round(parsed);
  } catch {
    return 20;
  }
}

export function saveWeeklyGoalToStorage(hours: number): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    const safeHours = Math.min(168, Math.max(1, Math.round(hours)));
    storage.setItem(STORAGE_KEYS.WEEKLY_GOAL, JSON.stringify(safeHours));
  } catch {
    // Ignore write failures
  }
}

export function loadDismissedAlertsFromStorage(): string[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.DISMISSED_ALERTS);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function saveDismissedAlertsToStorage(ids: string[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.DISMISSED_ALERTS, JSON.stringify(ids));
  } catch {
    // Ignore write failures
  }
}

export function getDefaultPreferences(today = new Date()): UserPreferences {
  return {
    examName: 'Systems & Algorithms Midterm',
    examDate: addDaysISO(today, 18),
    timerPresetMinutes: 25,
  };
}

export function loadPreferencesFromStorage(
  today = new Date()
): UserPreferences {
  const defaults = getDefaultPreferences(today);
  const storage = getStorage();
  if (!storage) return defaults;

  try {
    const raw = storage.getItem(STORAGE_KEYS.PREFERENCES);
    if (raw === null) {
      savePreferencesToStorage(defaults);
      return defaults;
    }
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      examName:
        typeof parsed.examName === 'string'
          ? parsed.examName.slice(0, 80)
          : defaults.examName,
      examDate:
        typeof parsed.examDate === 'string' &&
        (parsed.examDate === '' || isValidLocalISODate(parsed.examDate))
          ? parsed.examDate
          : defaults.examDate,
      timerPresetMinutes:
        typeof parsed.timerPresetMinutes === 'number' &&
        [25, 45, 60].includes(parsed.timerPresetMinutes)
          ? parsed.timerPresetMinutes
          : defaults.timerPresetMinutes,
    };
  } catch {
    return defaults;
  }
}

export function savePreferencesToStorage(prefs: UserPreferences): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
  } catch {
    // Ignore write failures
  }
}

const VALID_WEEKDAYS = new Set<string>(WEEKDAY_OPTIONS.map((d) => d.key));

export interface PlanItemValidationResult {
  valid: boolean;
  error?: string;
  normalized?: {
    day: WeekdayKey;
    subject: string;
    topic: string;
    plannedMinutes: number;
  };
}

export function validatePlanItemInput(input: {
  day: string;
  subject: string;
  topic: string;
  plannedMinutes: string | number;
}): PlanItemValidationResult {
  const day = String(input.day ?? '').trim();
  const subject = String(input.subject ?? '').trim();
  const topic = String(input.topic ?? '').trim();
  const parsedMinutes = parsePositiveIntegerMinutes(input.plannedMinutes);

  if (!VALID_WEEKDAYS.has(day)) {
    return { valid: false, error: 'Please select a valid day of the week.' };
  }
  if (!subject) {
    return { valid: false, error: 'Please select or enter a subject.' };
  }
  if (!topic) {
    return { valid: false, error: 'Please enter a planned topic or task.' };
  }
  if (parsedMinutes === null) {
    return {
      valid: false,
      error: 'Planned duration must be a positive whole number of minutes (at least 1).',
    };
  }
  if (parsedMinutes > 1440) {
    return {
      valid: false,
      error: 'Single planned block cannot exceed 1440 minutes (24 hours).',
    };
  }

  return {
    valid: true,
    normalized: {
      day: day as WeekdayKey,
      subject,
      topic,
      plannedMinutes: parsedMinutes,
    },
  };
}

function isValidStoredPlanItem(item: unknown): item is WeeklyPlanItem {
  if (!item || typeof item !== 'object') return false;
  const p = item as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    p.id.length > 0 &&
    typeof p.day === 'string' &&
    VALID_WEEKDAYS.has(p.day) &&
    typeof p.subject === 'string' &&
    p.subject.trim().length > 0 &&
    typeof p.topic === 'string' &&
    p.topic.trim().length > 0 &&
    typeof p.plannedMinutes === 'number' &&
    Number.isInteger(p.plannedMinutes) &&
    p.plannedMinutes >= 1 &&
    p.plannedMinutes <= 1440 &&
    typeof p.completed === 'boolean' &&
    typeof p.createdAt === 'number' &&
    Number.isFinite(p.createdAt)
  );
}

export function loadWeeklyPlanFromStorage(): WeeklyPlanItem[] {
  const storage = getStorage();
  if (!storage) return createInitialWeeklyPlan();

  try {
    const raw = storage.getItem(STORAGE_KEYS.WEEKLY_PLAN);
    if (raw === null) {
      const initial = createInitialWeeklyPlan();
      saveWeeklyPlanToStorage(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored weekly plan payload is not an array');
    }
    return parsed.filter(isValidStoredPlanItem);
  } catch {
    const fallback = createInitialWeeklyPlan();
    saveWeeklyPlanToStorage(fallback);
    return fallback;
  }
}

export function saveWeeklyPlanToStorage(items: WeeklyPlanItem[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.WEEKLY_PLAN, JSON.stringify(items));
  } catch {
    // Ignore write failures
  }
}
