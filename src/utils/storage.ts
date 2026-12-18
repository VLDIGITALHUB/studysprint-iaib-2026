import {
  addDaysISO,
  createInitialSessions,
  createInitialWeeklyPlan,
  GRADE_LEVEL_OPTIONS,
  isValidLocalISODate,
  LEARNING_STYLE_OPTIONS,
  WEEKDAY_OPTIONS,
} from '../data/sampleStudyData';
import {
  ExamItem,
  ExamSubjectProgress,
  LearningStyle,
  PersonalLearningGoal,
  PrepStatus,
  RevisionItem,
  RevisionStatus,
  SkillLearningStatus,
  SkillProgressItem,
  StudentProfile,
  StudySession,
  UserPreferences,
  WaterSleepLogEntry,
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
  STUDENT_PROFILE: 'studysprint.studentProfile.v1',
  PERSONAL_GOALS: 'studysprint.personalGoals.v1',
  SKILLS_PROGRESS: 'studysprint.skillsProgress.v1',
  WATER_SLEEP_LOGS: 'studysprint.waterSleepLogs.v1',
  EXAMS: 'studysprint.exams.v1',
  REVISIONS: 'studysprint.revisions.v1',
  READ_ALERTS: 'studysprint.readAlerts.v1',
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

export function loadReadAlertsFromStorage(): string[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.READ_ALERTS);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function saveReadAlertsToStorage(ids: string[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.READ_ALERTS, JSON.stringify(ids));
  } catch {
    // Ignore write failures
  }
}

export function getDefaultPreferences(today = new Date()): UserPreferences {
  return {
    examName: 'Systems & Algorithms Midterm',
    examDate: addDaysISO(today, 18),
    timerPresetMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    longBreakInterval: 4,
    pomodoroSoundEnabled: true,
    autoStartBreaks: false,
  };
}

function clampInt(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const rounded = Math.round(value);
  if (rounded < min || rounded > max) return fallback;
  return rounded;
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
      timerPresetMinutes: clampInt(
        parsed.timerPresetMinutes,
        1,
        120,
        defaults.timerPresetMinutes
      ),
      shortBreakMinutes: clampInt(
        parsed.shortBreakMinutes,
        1,
        30,
        defaults.shortBreakMinutes ?? 5
      ),
      longBreakMinutes: clampInt(
        parsed.longBreakMinutes,
        5,
        60,
        defaults.longBreakMinutes ?? 15
      ),
      longBreakInterval: clampInt(
        parsed.longBreakInterval,
        2,
        8,
        defaults.longBreakInterval ?? 4
      ),
      pomodoroSoundEnabled:
        typeof parsed.pomodoroSoundEnabled === 'boolean'
          ? parsed.pomodoroSoundEnabled
          : true,
      autoStartBreaks:
        typeof parsed.autoStartBreaks === 'boolean'
          ? parsed.autoStartBreaks
          : false,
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

const VALID_LEARNING_STYLES = new Set<string>(
  LEARNING_STYLE_OPTIONS.map((opt) => opt.value)
);
const VALID_GRADE_LEVELS = new Set<string>(GRADE_LEVEL_OPTIONS);

export function createEmptyStudentProfile(): StudentProfile {
  return {
    gradeLevel: '',
    currentSubjects: [],
    strongSubjects: [],
    improveSubjects: [],
    weeklyStudyGoalHours: 0,
    dailySleepGoalHours: 0,
    dailyWaterGoalGlasses: 0,
    skillsInterested: [],
    careerInterests: '',
    learningStyle: '',
    skippedSetup: false,
    updatedAt: null,
  };
}

export function dedupeStringList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of values) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim().slice(0, 80);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

export interface ProfileCompletionStatus {
  completedCount: number;
  totalCount: number;
  percentage: number;
  isComplete: boolean;
}

export function calculateStudentProfileCompletion(
  profile: StudentProfile
): ProfileCompletionStatus {
  const checks = [
    profile.gradeLevel.trim().length > 0,
    profile.currentSubjects.length > 0,
    profile.strongSubjects.length > 0,
    profile.improveSubjects.length > 0,
    profile.weeklyStudyGoalHours >= 1,
    profile.dailySleepGoalHours >= 1,
    profile.dailyWaterGoalGlasses >= 1,
    profile.skillsInterested.length > 0,
    VALID_LEARNING_STYLES.has(profile.learningStyle),
  ];

  const completedCount = checks.filter(Boolean).length;
  const totalCount = checks.length;
  const percentage = Math.round((completedCount / totalCount) * 100);

  const isComplete =
    profile.updatedAt !== null &&
    profile.gradeLevel.trim().length > 0 &&
    profile.currentSubjects.length > 0 &&
    profile.weeklyStudyGoalHours >= 1 &&
    profile.dailySleepGoalHours >= 4 &&
    profile.dailyWaterGoalGlasses >= 1 &&
    VALID_LEARNING_STYLES.has(profile.learningStyle);

  return {
    completedCount,
    totalCount,
    percentage,
    isComplete,
  };
}

export interface StudentProfileValidationResult {
  valid: boolean;
  error?: string;
  normalized?: Omit<StudentProfile, 'skippedSetup' | 'updatedAt'>;
}

export function validateStudentProfileInput(input: {
  gradeLevel: string;
  currentSubjects: string[];
  strongSubjects: string[];
  improveSubjects: string[];
  weeklyStudyGoalHours: string | number;
  dailySleepGoalHours: string | number;
  dailyWaterGoalGlasses: string | number;
  skillsInterested: string[];
  careerInterests: string;
  learningStyle: string;
}): StudentProfileValidationResult {
  const gradeLevel = String(input.gradeLevel ?? '').trim();
  const currentSubjects = dedupeStringList(input.currentSubjects);
  const strongSubjects = dedupeStringList(input.strongSubjects);
  const improveSubjects = dedupeStringList(input.improveSubjects);
  const skillsInterested = dedupeStringList(input.skillsInterested);
  const careerInterests = String(input.careerInterests ?? '').trim().slice(0, 120);
  const learningStyle = String(input.learningStyle ?? '').trim();

  if (!gradeLevel) {
    return { valid: false, error: 'Please select your Class / Grade level.' };
  }
  if (currentSubjects.length === 0) {
    return {
      valid: false,
      error: 'Please select at least one subject you are currently studying.',
    };
  }

  const strongKeys = new Set(strongSubjects.map((s) => s.toLowerCase()));
  const overlapping = improveSubjects.filter((s) =>
    strongKeys.has(s.toLowerCase())
  );
  if (overlapping.length > 0) {
    return {
      valid: false,
      error: `${overlapping[0]} cannot be marked as both a strong subject and a subject to improve.`,
    };
  }

  const weeklyRaw = String(input.weeklyStudyGoalHours ?? '').trim();
  if (!POSITIVE_INT_RE.test(weeklyRaw)) {
    return {
      valid: false,
      error: 'Weekly study goal must be a whole number of hours (between 1 and 100).',
    };
  }
  const weeklyStudyGoalHours = Number(weeklyRaw);
  if (
    !Number.isInteger(weeklyStudyGoalHours) ||
    weeklyStudyGoalHours < 1 ||
    weeklyStudyGoalHours > 100
  ) {
    return {
      valid: false,
      error: 'Weekly study goal must be between 1 and 100 hours.',
    };
  }

  const sleepRaw = String(input.dailySleepGoalHours ?? '').trim();
  const sleepParsed = Number(sleepRaw);
  if (
    !sleepRaw ||
    !Number.isFinite(sleepParsed) ||
    sleepParsed < 4 ||
    sleepParsed > 14 ||
    Math.round(sleepParsed * 2) !== sleepParsed * 2
  ) {
    return {
      valid: false,
      error: 'Daily sleep goal must be between 4 and 14 hours (in 0.5-hour steps).',
    };
  }

  const waterRaw = String(input.dailyWaterGoalGlasses ?? '').trim();
  if (!POSITIVE_INT_RE.test(waterRaw)) {
    return {
      valid: false,
      error: 'Daily water goal must be a whole number of glasses (between 1 and 20).',
    };
  }
  const dailyWaterGoalGlasses = Number(waterRaw);
  if (
    !Number.isInteger(dailyWaterGoalGlasses) ||
    dailyWaterGoalGlasses < 1 ||
    dailyWaterGoalGlasses > 20
  ) {
    return {
      valid: false,
      error: 'Daily water goal must be between 1 and 20 glasses.',
    };
  }

  if (!VALID_LEARNING_STYLES.has(learningStyle)) {
    return {
      valid: false,
      error: 'Please select your preferred learning style.',
    };
  }

  return {
    valid: true,
    normalized: {
      gradeLevel,
      currentSubjects,
      strongSubjects,
      improveSubjects,
      weeklyStudyGoalHours,
      dailySleepGoalHours: sleepParsed,
      dailyWaterGoalGlasses,
      skillsInterested,
      careerInterests,
      learningStyle: learningStyle as LearningStyle,
    },
  };
}

export function loadStudentProfileFromStorage(): StudentProfile {
  const empty = createEmptyStudentProfile();
  const storage = getStorage();
  if (!storage) return empty;

  try {
    const raw = storage.getItem(STORAGE_KEYS.STUDENT_PROFILE);
    if (raw === null) return empty;

    const parsed = JSON.parse(raw) as Partial<StudentProfile> | null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return empty;
    }

    const gradeLevel =
      typeof parsed.gradeLevel === 'string' &&
      (parsed.gradeLevel === '' || VALID_GRADE_LEVELS.has(parsed.gradeLevel) || parsed.gradeLevel.trim().length > 0)
        ? parsed.gradeLevel.trim().slice(0, 80)
        : '';

    const weeklyStudyGoalHours =
      typeof parsed.weeklyStudyGoalHours === 'number' &&
      Number.isInteger(parsed.weeklyStudyGoalHours) &&
      parsed.weeklyStudyGoalHours >= 1 &&
      parsed.weeklyStudyGoalHours <= 100
        ? parsed.weeklyStudyGoalHours
        : 0;

    const dailySleepGoalHours =
      typeof parsed.dailySleepGoalHours === 'number' &&
      Number.isFinite(parsed.dailySleepGoalHours) &&
      parsed.dailySleepGoalHours >= 4 &&
      parsed.dailySleepGoalHours <= 14
        ? Math.round(parsed.dailySleepGoalHours * 2) / 2
        : 0;

    const dailyWaterGoalGlasses =
      typeof parsed.dailyWaterGoalGlasses === 'number' &&
      Number.isInteger(parsed.dailyWaterGoalGlasses) &&
      parsed.dailyWaterGoalGlasses >= 1 &&
      parsed.dailyWaterGoalGlasses <= 20
        ? parsed.dailyWaterGoalGlasses
        : 0;

    const learningStyle =
      typeof parsed.learningStyle === 'string' &&
      VALID_LEARNING_STYLES.has(parsed.learningStyle)
        ? (parsed.learningStyle as LearningStyle)
        : '';

    const updatedAt =
      typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)
        ? parsed.updatedAt
        : null;

    return {
      gradeLevel,
      currentSubjects: dedupeStringList(parsed.currentSubjects),
      strongSubjects: dedupeStringList(parsed.strongSubjects),
      improveSubjects: dedupeStringList(parsed.improveSubjects),
      weeklyStudyGoalHours,
      dailySleepGoalHours,
      dailyWaterGoalGlasses,
      skillsInterested: dedupeStringList(parsed.skillsInterested),
      careerInterests:
        typeof parsed.careerInterests === 'string'
          ? parsed.careerInterests.trim().slice(0, 120)
          : '',
      learningStyle,
      skippedSetup: Boolean(parsed.skippedSetup),
      updatedAt,
    };
  } catch {
    return empty;
  }
}

export function saveStudentProfileToStorage(profile: StudentProfile): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.STUDENT_PROFILE, JSON.stringify(profile));
  } catch {
    // Ignore write failures
  }
}

// --- Personal Learning Goals (studysprint.personalGoals.v1) ---

export function validatePersonalGoalInput(input: {
  title: string;
  subject: string;
  targetDate: string;
}): {
  valid: boolean;
  error?: string;
  normalized?: { title: string; subject: string; targetDate: string };
} {
  const title = String(input.title ?? '').trim().slice(0, 120);
  const subject = String(input.subject ?? '').trim().slice(0, 80) || 'General';
  const targetDate = String(input.targetDate ?? '').trim();

  if (!title) {
    return { valid: false, error: 'Please enter a short learning goal title.' };
  }
  if (targetDate && !isValidLocalISODate(targetDate)) {
    return { valid: false, error: 'Please select a valid target date.' };
  }

  return {
    valid: true,
    normalized: { title, subject, targetDate },
  };
}

function isValidStoredPersonalGoal(item: unknown): item is PersonalLearningGoal {
  if (!item || typeof item !== 'object') return false;
  const g = item as Record<string, unknown>;
  return (
    typeof g.id === 'string' &&
    g.id.length > 0 &&
    typeof g.title === 'string' &&
    g.title.trim().length > 0 &&
    typeof g.subject === 'string' &&
    typeof g.targetDate === 'string' &&
    (g.targetDate === '' || isValidLocalISODate(g.targetDate)) &&
    typeof g.completed === 'boolean' &&
    typeof g.createdAt === 'number' &&
    Number.isFinite(g.createdAt)
  );
}

export function loadPersonalGoalsFromStorage(): PersonalLearningGoal[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.PERSONAL_GOALS);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStoredPersonalGoal);
  } catch {
    return [];
  }
}

export function savePersonalGoalsToStorage(goals: PersonalLearningGoal[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.PERSONAL_GOALS, JSON.stringify(goals));
  } catch {
    // Ignore write failures
  }
}

// --- Skills Development Progress (studysprint.skillsProgress.v1) ---

const VALID_SKILL_STATUSES = new Set<SkillLearningStatus>([
  'Not Started',
  'In Progress',
  'Completed',
]);

export function validateNewSkillInput(input: {
  name: string;
  status: string;
  notes: string;
  existingSkillNames: string[];
}): {
  valid: boolean;
  error?: string;
  normalized?: { name: string; status: SkillLearningStatus; notes: string };
} {
  const name = String(input.name ?? '').trim().slice(0, 80);
  const status = String(input.status ?? '').trim() as SkillLearningStatus;
  const notes = String(input.notes ?? '').trim().slice(0, 240);

  if (!name) {
    return { valid: false, error: 'Please enter a skill name.' };
  }
  if (
    input.existingSkillNames.some(
      (existing) => existing.trim().toLowerCase() === name.toLowerCase()
    )
  ) {
    return {
      valid: false,
      error: `"${name}" is already in your Skills Development list.`,
    };
  }
  if (!VALID_SKILL_STATUSES.has(status)) {
    return { valid: false, error: 'Please select a valid learning status.' };
  }

  return {
    valid: true,
    normalized: { name, status, notes },
  };
}

function isValidStoredSkillItem(item: unknown): item is SkillProgressItem {
  if (!item || typeof item !== 'object') return false;
  const s = item as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    s.id.length > 0 &&
    typeof s.name === 'string' &&
    s.name.trim().length > 0 &&
    typeof s.status === 'string' &&
    VALID_SKILL_STATUSES.has(s.status as SkillLearningStatus) &&
    typeof s.notes === 'string' &&
    typeof s.isCustom === 'boolean' &&
    typeof s.updatedAt === 'number' &&
    Number.isFinite(s.updatedAt)
  );
}

export function loadSkillsProgressFromStorage(): SkillProgressItem[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.SKILLS_PROGRESS);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStoredSkillItem);
  } catch {
    return [];
  }
}

export function saveSkillsProgressToStorage(items: SkillProgressItem[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.SKILLS_PROGRESS, JSON.stringify(items));
  } catch {
    // Ignore write failures
  }
}

// --- Water & Sleep Logs (studysprint.waterSleepLogs.v1) ---

export function validateWaterSleepLogInput(input: {
  date: string;
  sleepHours: string | number;
  waterGlasses: string | number;
  note: string;
}): {
  valid: boolean;
  error?: string;
  normalized?: {
    date: string;
    sleepHours: number;
    waterGlasses: number;
    note: string;
  };
} {
  const date = String(input.date ?? '').trim();
  const sleepRaw = String(input.sleepHours ?? '').trim();
  const waterRaw = String(input.waterGlasses ?? '').trim();
  const note = String(input.note ?? '').trim().slice(0, 160);

  if (!date || !isValidLocalISODate(date)) {
    return { valid: false, error: 'Please select a valid log date.' };
  }

  const sleepParsed = Number(sleepRaw);
  if (
    !sleepRaw ||
    !Number.isFinite(sleepParsed) ||
    sleepParsed < 0 ||
    sleepParsed > 24 ||
    Math.round(sleepParsed * 2) !== sleepParsed * 2
  ) {
    return {
      valid: false,
      error: 'Sleep hours must be between 0 and 24 (in 0.5-hour steps).',
    };
  }

  if (!/^\d+$/.test(waterRaw)) {
    return {
      valid: false,
      error: 'Water intake must be a whole number of glasses (0 to 40).',
    };
  }
  const waterParsed = Number(waterRaw);
  if (!Number.isInteger(waterParsed) || waterParsed < 0 || waterParsed > 40) {
    return {
      valid: false,
      error: 'Water intake must be between 0 and 40 glasses.',
    };
  }

  return {
    valid: true,
    normalized: {
      date,
      sleepHours: sleepParsed,
      waterGlasses: waterParsed,
      note,
    },
  };
}

function isValidStoredWaterSleepLog(item: unknown): item is WaterSleepLogEntry {
  if (!item || typeof item !== 'object') return false;
  const entry = item as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    entry.id.length > 0 &&
    typeof entry.date === 'string' &&
    isValidLocalISODate(entry.date) &&
    typeof entry.sleepHours === 'number' &&
    Number.isFinite(entry.sleepHours) &&
    entry.sleepHours >= 0 &&
    entry.sleepHours <= 24 &&
    typeof entry.waterGlasses === 'number' &&
    Number.isInteger(entry.waterGlasses) &&
    entry.waterGlasses >= 0 &&
    entry.waterGlasses <= 40 &&
    typeof entry.note === 'string' &&
    typeof entry.updatedAt === 'number' &&
    Number.isFinite(entry.updatedAt)
  );
}

export function loadWaterSleepLogsFromStorage(): WaterSleepLogEntry[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.WATER_SLEEP_LOGS);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStoredWaterSleepLog);
  } catch {
    return [];
  }
}

export function saveWaterSleepLogsToStorage(entries: WaterSleepLogEntry[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.WATER_SLEEP_LOGS, JSON.stringify(entries));
  } catch {
    // Ignore write failures
  }
}

// --- Exam Countdown & Preparation (studysprint.exams.v1) ---

const VALID_PREP_STATUSES = new Set<PrepStatus>([
  'Not Started',
  'In Progress',
  'Completed',
]);

export function validateExamInput(input: {
  name: string;
  date: string;
  subjects: ExamSubjectProgress[];
  description: string;
  status: string;
}): {
  valid: boolean;
  error?: string;
  normalized?: {
    name: string;
    date: string;
    subjects: ExamSubjectProgress[];
    description: string;
    status: PrepStatus;
  };
} {
  const name = String(input.name ?? '').trim().slice(0, 100);
  const date = String(input.date ?? '').trim();
  const description = String(input.description ?? '').trim().slice(0, 300);
  const status = String(input.status ?? '').trim() as PrepStatus;

  if (!name) {
    return { valid: false, error: 'Please enter an exam name.' };
  }
  if (!date || !isValidLocalISODate(date)) {
    return { valid: false, error: 'Please select a valid exam date.' };
  }

  const seenSubjects = new Set<string>();
  const cleanSubjects: ExamSubjectProgress[] = [];
  for (const item of Array.isArray(input.subjects) ? input.subjects : []) {
    const subjName = String(item?.subject ?? '').trim().slice(0, 80);
    if (!subjName) continue;
    const key = subjName.toLowerCase();
    if (seenSubjects.has(key)) continue;
    seenSubjects.add(key);
    const subjStatus = VALID_PREP_STATUSES.has(item.status)
      ? item.status
      : 'Not Started';
    cleanSubjects.push({ subject: subjName, status: subjStatus });
  }

  if (cleanSubjects.length === 0) {
    return {
      valid: false,
      error: 'Please select or add at least one subject included in this exam.',
    };
  }

  if (!VALID_PREP_STATUSES.has(status)) {
    return { valid: false, error: 'Please select a valid preparation status.' };
  }

  return {
    valid: true,
    normalized: {
      name,
      date,
      subjects: cleanSubjects,
      description,
      status,
    },
  };
}

function isValidStoredExamSubject(item: unknown): item is ExamSubjectProgress {
  if (!item || typeof item !== 'object') return false;
  const s = item as Record<string, unknown>;
  return (
    typeof s.subject === 'string' &&
    s.subject.trim().length > 0 &&
    typeof s.status === 'string' &&
    VALID_PREP_STATUSES.has(s.status as PrepStatus)
  );
}

function isValidStoredExam(item: unknown): item is ExamItem {
  if (!item || typeof item !== 'object') return false;
  const e = item as Record<string, unknown>;
  return (
    typeof e.id === 'string' &&
    e.id.length > 0 &&
    typeof e.name === 'string' &&
    e.name.trim().length > 0 &&
    typeof e.date === 'string' &&
    isValidLocalISODate(e.date) &&
    Array.isArray(e.subjects) &&
    e.subjects.every(isValidStoredExamSubject) &&
    typeof e.description === 'string' &&
    typeof e.status === 'string' &&
    VALID_PREP_STATUSES.has(e.status as PrepStatus) &&
    typeof e.createdAt === 'number' &&
    Number.isFinite(e.createdAt) &&
    typeof e.updatedAt === 'number' &&
    Number.isFinite(e.updatedAt)
  );
}

export function loadExamsFromStorage(): ExamItem[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.EXAMS);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStoredExam);
  } catch {
    return [];
  }
}

export function saveExamsToStorage(exams: ExamItem[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(exams));
  } catch {
    // Ignore write failures
  }
}

// --- Revision Planner (studysprint.revisions.v1) ---

const VALID_REVISION_STATUSES = new Set<RevisionStatus>([
  'Pending',
  'Completed',
]);

export function validateRevisionInput(input: {
  subject: string;
  topic: string;
  nextRevisionDate: string;
  notes: string;
  status: string;
}): {
  valid: boolean;
  error?: string;
  normalized?: {
    subject: string;
    topic: string;
    nextRevisionDate: string;
    notes: string;
    status: RevisionStatus;
  };
} {
  const subject = String(input.subject ?? '').trim().slice(0, 80);
  const topic = String(input.topic ?? '').trim().slice(0, 140);
  const nextRevisionDate = String(input.nextRevisionDate ?? '').trim();
  const notes = String(input.notes ?? '').trim().slice(0, 300);
  const status = String(input.status ?? '').trim() as RevisionStatus;

  if (!subject) {
    return { valid: false, error: 'Please select or enter a subject.' };
  }
  if (!topic) {
    return {
      valid: false,
      error: 'Please enter the topic or chapter to revise.',
    };
  }
  if (!nextRevisionDate || !isValidLocalISODate(nextRevisionDate)) {
    return {
      valid: false,
      error: 'Please select a valid next revision date.',
    };
  }
  if (!VALID_REVISION_STATUSES.has(status)) {
    return { valid: false, error: 'Please select a valid revision status.' };
  }

  return {
    valid: true,
    normalized: {
      subject,
      topic,
      nextRevisionDate,
      notes,
      status,
    },
  };
}

function isValidStoredRevision(item: unknown): item is RevisionItem {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    r.id.length > 0 &&
    typeof r.subject === 'string' &&
    r.subject.trim().length > 0 &&
    typeof r.topic === 'string' &&
    r.topic.trim().length > 0 &&
    typeof r.nextRevisionDate === 'string' &&
    isValidLocalISODate(r.nextRevisionDate) &&
    typeof r.notes === 'string' &&
    typeof r.status === 'string' &&
    VALID_REVISION_STATUSES.has(r.status as RevisionStatus) &&
    typeof r.createdAt === 'number' &&
    Number.isFinite(r.createdAt) &&
    typeof r.updatedAt === 'number' &&
    Number.isFinite(r.updatedAt)
  );
}

export function loadRevisionsFromStorage(): RevisionItem[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.REVISIONS);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStoredRevision);
  } catch {
    return [];
  }
}

export function saveRevisionsToStorage(items: RevisionItem[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.REVISIONS, JSON.stringify(items));
  } catch {
    // Ignore write failures
  }
}
