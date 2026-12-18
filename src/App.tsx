import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DashboardView, PomodoroControlProps } from './components/DashboardView';
import { PersonalDevelopmentView } from './components/PersonalDevelopmentView';
import { PomodoroLogModal } from './components/PomodoroLogModal';
import { ProgressInsightsView } from './components/ProgressInsightsView';
import { Sidebar } from './components/Sidebar';
import { SmartAlertsView } from './components/SmartAlertsView';
import { StudentProfileView } from './components/StudentProfileView';
import { StudyPlannerWorkspaceView } from './components/StudyPlannerWorkspaceView';
import { StudyWorkspaceView } from './components/StudyWorkspaceView';
import { TopHeader } from './components/TopHeader';
import {
  buildSmartAlerts,
  buildSubjectSummaries,
  buildWeeklyActivity,
  calculateStreak,
  createInitialSessions,
  createInitialWeeklyPlan,
  SUBJECT_OPTIONS,
} from './data/sampleStudyData';
import {
  ExamItem,
  NavigationTarget,
  NavPage,
  PersonalDevSubTab,
  PersonalLearningGoal,
  PomodoroCompletionPrompt,
  PomodoroPhase,
  PomodoroSettings,
  ProgressInsightsSubTab,
  RevisionItem,
  SkillLearningStatus,
  SkillProgressItem,
  StudentProfile,
  StudyPlannerSubTab,
  StudySession,
  StudySubTab,
  UserPreferences,
  WaterSleepLogEntry,
  WeeklyPlanItem,
} from './types/study';
import { playPomodoroCompletionChime } from './utils/pomodoroAudio';
import {
  calculateStudentProfileCompletion,
  getDefaultPreferences,
  loadDismissedAlertsFromStorage,
  loadExamsFromStorage,
  loadPersonalGoalsFromStorage,
  loadPreferencesFromStorage,
  loadReadAlertsFromStorage,
  loadRevisionsFromStorage,
  loadSessionsFromStorage,
  loadSkillsProgressFromStorage,
  loadStudentProfileFromStorage,
  loadWaterSleepLogsFromStorage,
  loadWeeklyGoalFromStorage,
  loadWeeklyPlanFromStorage,
  saveDismissedAlertsToStorage,
  saveExamsToStorage,
  savePersonalGoalsToStorage,
  savePreferencesToStorage,
  saveReadAlertsToStorage,
  saveRevisionsToStorage,
  saveSessionsToStorage,
  saveSkillsProgressToStorage,
  saveStudentProfileToStorage,
  saveWaterSleepLogsToStorage,
  saveWeeklyGoalToStorage,
  saveWeeklyPlanToStorage,
} from './utils/storage';

const STUDY_TAB_LABELS: Record<StudySubTab, string> = {
  tracker: 'Study Tracker',
  pomodoro: 'Pomodoro Timer',
  history: 'Study History',
};

const PLANNER_TAB_LABELS: Record<StudyPlannerSubTab, string> = {
  goals: 'Goals',
  'weekly-plan': 'Weekly Plan',
  exams: 'Exams',
  revisions: 'Revisions',
};

const PROGRESS_TAB_LABELS: Record<ProgressInsightsSubTab, string> = {
  achievements: 'Achievements',
  reports: 'Study Reports',
};

const PERSONAL_TAB_LABELS: Record<PersonalDevSubTab, string> = {
  skills: 'Skills Development',
  'daily-routine': 'Daily Routine',
};

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [studyTab, setStudyTab] = useState<StudySubTab>('tracker');
  const [plannerTab, setPlannerTab] = useState<StudyPlannerSubTab>('goals');
  const [progressTab, setProgressTab] =
    useState<ProgressInsightsSubTab>('achievements');
  const [personalDevTab, setPersonalDevTab] =
    useState<PersonalDevSubTab>('skills');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Persistent client-side state backed by browser localStorage
  const [sessions, setSessions] = useState<StudySession[]>(() =>
    loadSessionsFromStorage()
  );
  const [weeklyGoalHours, setWeeklyGoalHours] = useState<number>(() =>
    loadWeeklyGoalFromStorage()
  );
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>(() =>
    loadDismissedAlertsFromStorage()
  );
  const [readAlertIds, setReadAlertIds] = useState<string[]>(() =>
    loadReadAlertsFromStorage()
  );
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadPreferencesFromStorage()
  );
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlanItem[]>(() =>
    loadWeeklyPlanFromStorage()
  );
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() =>
    loadStudentProfileFromStorage()
  );
  const [personalGoals, setPersonalGoals] = useState<PersonalLearningGoal[]>(
    () => loadPersonalGoalsFromStorage()
  );
  const [skillsProgress, setSkillsProgress] = useState<SkillProgressItem[]>(() =>
    loadSkillsProgressFromStorage()
  );
  const [waterSleepLogs, setWaterSleepLogs] = useState<WaterSleepLogEntry[]>(
    () => loadWaterSleepLogsFromStorage()
  );
  const [exams, setExams] = useState<ExamItem[]>(() => loadExamsFromStorage());
  const [revisions, setRevisions] = useState<RevisionItem[]>(() =>
    loadRevisionsFromStorage()
  );

  // Optional prefill when jumping from Dashboard or Smart Alerts to Study Tracker
  const [trackerPrefill, setTrackerPrefill] = useState<{
    subject?: string;
    topic?: string;
  }>({});

  // Interactive Pomodoro Timer state synchronized across Dashboard & Study Workspace
  const pomodoroSettings: PomodoroSettings = useMemo(
    () => ({
      focusMinutes: preferences.timerPresetMinutes ?? 25,
      shortBreakMinutes: preferences.shortBreakMinutes ?? 5,
      longBreakMinutes: preferences.longBreakMinutes ?? 15,
      longBreakInterval: preferences.longBreakInterval ?? 4,
      soundEnabled: preferences.pomodoroSoundEnabled ?? true,
      autoStartBreaks: preferences.autoStartBreaks ?? false,
    }),
    [preferences]
  );

  const [pomodoroPhase, setPomodoroPhase] = useState<PomodoroPhase>('focus');
  const [pomodoroSecondsLeft, setPomodoroSecondsLeft] = useState<number>(
    () => (preferences.timerPresetMinutes ?? 25) * 60
  );
  const [pomodoroRunning, setPomodoroRunning] = useState<boolean>(false);
  const [pomodoroCycles, setPomodoroCycles] = useState<number>(0);
  const [pomodoroSubject, setPomodoroSubject] = useState<string>(
    () => studentProfile.currentSubjects[0] ?? SUBJECT_OPTIONS[0]
  );
  const [pomodoroTopic, setPomodoroTopic] = useState<string>('');
  const [pomodoroStatusBanner, setPomodoroStatusBanner] = useState<string>('');
  const [pendingPomodoroPrompt, setPendingPomodoroPrompt] =
    useState<PomodoroCompletionPrompt | null>(null);

  const pomodoroTargetEndMsRef = useRef<number | null>(null);
  const pomodoroHandledZeroRef = useRef<boolean>(false);
  const latestPomodoroStateRef = useRef({
    secondsLeft: pomodoroSecondsLeft,
    subject: pomodoroSubject,
    topic: pomodoroTopic,
    cycles: pomodoroCycles,
    settings: pomodoroSettings,
  });
  latestPomodoroStateRef.current = {
    secondsLeft: pomodoroSecondsLeft,
    subject: pomodoroSubject,
    topic: pomodoroTopic,
    cycles: pomodoroCycles,
    settings: pomodoroSettings,
  };

  useEffect(() => {
    saveSessionsToStorage(sessions);
  }, [sessions]);

  useEffect(() => {
    saveWeeklyGoalToStorage(weeklyGoalHours);
  }, [weeklyGoalHours]);

  useEffect(() => {
    saveDismissedAlertsToStorage(dismissedAlertIds);
  }, [dismissedAlertIds]);

  useEffect(() => {
    saveReadAlertsToStorage(readAlertIds);
  }, [readAlertIds]);

  useEffect(() => {
    savePreferencesToStorage(preferences);
  }, [preferences]);

  useEffect(() => {
    saveWeeklyPlanToStorage(weeklyPlan);
  }, [weeklyPlan]);

  useEffect(() => {
    saveStudentProfileToStorage(studentProfile);
  }, [studentProfile]);

  useEffect(() => {
    savePersonalGoalsToStorage(personalGoals);
  }, [personalGoals]);

  useEffect(() => {
    saveSkillsProgressToStorage(skillsProgress);
  }, [skillsProgress]);

  useEffect(() => {
    saveWaterSleepLogsToStorage(waterSleepLogs);
  }, [waterSleepLogs]);

  useEffect(() => {
    saveExamsToStorage(exams);
  }, [exams]);

  useEffect(() => {
    saveRevisionsToStorage(revisions);
  }, [revisions]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const getPhaseMinutes = useCallback(
    (phase: PomodoroPhase, settings: PomodoroSettings) =>
      phase === 'focus'
        ? settings.focusMinutes
        : phase === 'shortBreak'
        ? settings.shortBreakMinutes
        : settings.longBreakMinutes,
    []
  );

  const triggerFocusCompletePrompt = useCallback((durationMinutes: number) => {
    const live = latestPomodoroStateRef.current;
    const nextCycles = live.cycles + 1;
    const isLong = nextCycles % live.settings.longBreakInterval === 0;
    const recommendedNextPhase: 'shortBreak' | 'longBreak' = isLong
      ? 'longBreak'
      : 'shortBreak';
    const recommendedBreakMinutes = isLong
      ? live.settings.longBreakMinutes
      : live.settings.shortBreakMinutes;

    setPomodoroCycles(nextCycles);
    setPomodoroRunning(false);
    pomodoroTargetEndMsRef.current = null;
    setPomodoroPhase('focus');
    setPomodoroSecondsLeft(live.settings.focusMinutes * 60);

    setPendingPomodoroPrompt({
      id: `pomo-${Date.now()}`,
      subject: live.subject,
      topic: live.topic,
      durationMinutes: Math.max(1, Math.round(durationMinutes)),
      completedCycles: nextCycles,
      recommendedNextPhase,
      recommendedBreakMinutes,
      completedAt: Date.now(),
    });
  }, []);

  // Wall-clock accurate Pomodoro countdown tick
  useEffect(() => {
    if (!pomodoroRunning) {
      pomodoroTargetEndMsRef.current = null;
      return;
    }

    const live = latestPomodoroStateRef.current;
    const initialSeconds =
      live.secondsLeft > 0
        ? live.secondsLeft
        : getPhaseMinutes(pomodoroPhase, live.settings) * 60;

    pomodoroHandledZeroRef.current = false;
    pomodoroTargetEndMsRef.current = Date.now() + initialSeconds * 1000;

    const tick = () => {
      if (pomodoroTargetEndMsRef.current === null) return;
      const current = latestPomodoroStateRef.current;
      const remaining = Math.max(
        0,
        Math.ceil((pomodoroTargetEndMsRef.current - Date.now()) / 1000)
      );
      setPomodoroSecondsLeft(remaining);

      if (remaining === 0 && !pomodoroHandledZeroRef.current) {
        pomodoroHandledZeroRef.current = true;
        pomodoroTargetEndMsRef.current = null;
        setPomodoroRunning(false);

        if (current.settings.soundEnabled) {
          playPomodoroCompletionChime(pomodoroPhase);
        }

        if (pomodoroPhase === 'focus') {
          triggerFocusCompletePrompt(current.settings.focusMinutes);
        } else {
          setPomodoroPhase('focus');
          setPomodoroSecondsLeft(current.settings.focusMinutes * 60);
          setPomodoroStatusBanner(
            'Break complete — ready for your next focus interval.'
          );
        }
      }
    };

    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [pomodoroRunning, pomodoroPhase, getPhaseMinutes, triggerFocusCompletePrompt]);

  const weeklyActivity = useMemo(
    () => buildWeeklyActivity(sessions),
    [sessions]
  );

  const weeklyCompletedMinutes = useMemo(
    () => weeklyActivity.reduce((acc, day) => acc + day.minutes, 0),
    [weeklyActivity]
  );

  const weeklyCompletedHours = useMemo(
    () => Number((weeklyCompletedMinutes / 60).toFixed(1)),
    [weeklyCompletedMinutes]
  );

  const subjectSummaries = useMemo(
    () => buildSubjectSummaries(sessions),
    [sessions]
  );

  const streak = useMemo(() => calculateStreak(sessions), [sessions]);

  const smartAlerts = useMemo(
    () =>
      buildSmartAlerts(
        sessions,
        subjectSummaries,
        weeklyCompletedMinutes,
        weeklyGoalHours,
        streak,
        {
          examName: preferences.examName,
          examDate: preferences.examDate,
        },
        new Date(),
        exams,
        revisions
      ),
    [
      sessions,
      subjectSummaries,
      weeklyCompletedMinutes,
      weeklyGoalHours,
      streak,
      preferences.examName,
      preferences.examDate,
      exams,
      revisions,
    ]
  );

  const activeAlertCount = useMemo(
    () => smartAlerts.filter((a) => !dismissedAlertIds.includes(a.id)).length,
    [smartAlerts, dismissedAlertIds]
  );

  const navigateTo = (target: NavigationTarget) => {
    let resolvedPage: NavPage = 'dashboard';

    switch (target) {
      case 'dashboard':
      case 'alerts':
      case 'profile':
        resolvedPage = target;
        break;
      case 'study':
        resolvedPage = 'study';
        break;
      case 'tracker':
        resolvedPage = 'study';
        setStudyTab('tracker');
        break;
      case 'pomodoro':
        resolvedPage = 'study';
        setStudyTab('pomodoro');
        break;
      case 'history':
        resolvedPage = 'study';
        setStudyTab('history');
        break;
      case 'study-planner':
        resolvedPage = 'study-planner';
        break;
      case 'goals':
        resolvedPage = 'study-planner';
        setPlannerTab('goals');
        break;
      case 'planner':
        resolvedPage = 'study-planner';
        setPlannerTab('weekly-plan');
        break;
      case 'exams':
        resolvedPage = 'study-planner';
        setPlannerTab('exams');
        break;
      case 'revisions':
        resolvedPage = 'study-planner';
        setPlannerTab('revisions');
        break;
      case 'progress-insights':
        resolvedPage = 'progress-insights';
        break;
      case 'achievements':
        resolvedPage = 'progress-insights';
        setProgressTab('achievements');
        break;
      case 'reports':
        resolvedPage = 'progress-insights';
        setProgressTab('reports');
        break;
      case 'personal-development':
        resolvedPage = 'personal-development';
        break;
      case 'skills':
        resolvedPage = 'personal-development';
        setPersonalDevTab('skills');
        break;
      case 'water-sleep':
        resolvedPage = 'personal-development';
        setPersonalDevTab('daily-routine');
        break;
    }

    setActivePage(resolvedPage);
    if (resolvedPage !== 'study') {
      setTrackerPrefill({});
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickLogSession = (subject?: string, topic?: string) => {
    setTrackerPrefill({ subject, topic });
    setActivePage('study');
    setStudyTab('tracker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleActOnAlert = (
    subject?: string,
    topic?: string,
    targetRoute?: NavigationTarget
  ) => {
    if (targetRoute) {
      navigateTo(targetRoute);
      return;
    }
    handleQuickLogSession(subject, topic);
  };

  const handleAddSession = (
    payload: Omit<StudySession, 'id' | 'createdAt'>
  ) => {
    const newSession: StudySession = {
      ...payload,
      isSample: payload.isSample ?? false,
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    setSessions((prev) => [newSession, ...prev]);
    setTrackerPrefill({});
  };

  const handleUpdateSession = (updated: StudySession) => {
    setSessions((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetDemoData = () => {
    const freshDemo = createInitialSessions();
    const defaultPrefs = getDefaultPreferences();
    const freshPlan = createInitialWeeklyPlan();
    setSessions(freshDemo);
    setWeeklyGoalHours(20);
    setDismissedAlertIds([]);
    setReadAlertIds([]);
    setPreferences(defaultPrefs);
    setWeeklyPlan(freshPlan);
  };

  const handleAddPlanItem = (
    payload: Omit<WeeklyPlanItem, 'id' | 'completed' | 'createdAt'>
  ) => {
    const newItem: WeeklyPlanItem = {
      ...payload,
      id: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      completed: false,
      createdAt: Date.now(),
    };
    setWeeklyPlan((prev) => [...prev, newItem]);
  };

  const handleTogglePlanItem = (id: string) => {
    setWeeklyPlan((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleDeletePlanItem = (id: string) => {
    setWeeklyPlan((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCompletedPlanItems = () => {
    setWeeklyPlan((prev) => prev.filter((item) => !item.completed));
  };

  const handleClearAllSessions = () => {
    setSessions([]);
    setDismissedAlertIds([]);
    setReadAlertIds([]);
  };

  const handleDismissAlert = (id: string) => {
    setDismissedAlertIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRestoreAllAlerts = () => {
    setDismissedAlertIds([]);
  };

  const handleToggleReadAlert = (id: string) => {
    setReadAlertIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleMarkAllAlertsRead = () => {
    const activeIds = smartAlerts
      .filter((a) => !dismissedAlertIds.includes(a.id))
      .map((a) => a.id);
    setReadAlertIds((prev) => Array.from(new Set([...prev, ...activeIds])));
  };

  const handleSaveStudentProfile = (updated: StudentProfile) => {
    setStudentProfile(updated);
    if (updated.weeklyStudyGoalHours >= 1) {
      setWeeklyGoalHours(updated.weeklyStudyGoalHours);
    }
  };

  const handleSkipStudentProfile = () => {
    setStudentProfile((prev) => ({
      ...prev,
      skippedSetup: true,
    }));
  };

  const handleChangeWeeklyGoal = (hours: number) => {
    setWeeklyGoalHours(hours);
    setStudentProfile((prev) =>
      calculateStudentProfileCompletion(prev).isComplete
        ? { ...prev, weeklyStudyGoalHours: hours }
        : prev
    );
  };

  const handleAddPersonalGoal = (payload: {
    title: string;
    subject: string;
    targetDate: string;
  }) => {
    const newGoal: PersonalLearningGoal = {
      id: `pgoal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: payload.title,
      subject: payload.subject,
      targetDate: payload.targetDate,
      completed: false,
      createdAt: Date.now(),
    };
    setPersonalGoals((prev) => [newGoal, ...prev]);
  };

  const handleTogglePersonalGoal = (id: string) => {
    setPersonalGoals((prev) =>
      prev.map((goal) =>
        goal.id === id ? { ...goal, completed: !goal.completed } : goal
      )
    );
  };

  const handleDeletePersonalGoal = (id: string) => {
    setPersonalGoals((prev) => prev.filter((goal) => goal.id !== id));
  };

  const handleUpsertSkillProgress = (payload: {
    name: string;
    status: SkillLearningStatus;
    notes: string;
    isCustom: boolean;
  }) => {
    const key = payload.name.trim().toLowerCase();
    const now = Date.now();
    setSkillsProgress((prev) => {
      const idx = prev.findIndex(
        (item) => item.name.trim().toLowerCase() === key
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          status: payload.status,
          notes: payload.notes,
          updatedAt: now,
        };
        return updated;
      }
      return [
        {
          id: `skill-${now}-${Math.random().toString(36).slice(2, 6)}`,
          name: payload.name.trim(),
          status: payload.status,
          notes: payload.notes,
          isCustom: payload.isCustom,
          updatedAt: now,
        },
        ...prev,
      ];
    });
  };

  const handleDeleteCustomSkill = (name: string) => {
    const key = name.trim().toLowerCase();
    setSkillsProgress((prev) =>
      prev.filter(
        (item) => !(item.isCustom && item.name.trim().toLowerCase() === key)
      )
    );
  };

  const handleSaveWaterSleepLog = (payload: {
    date: string;
    sleepHours: number;
    waterGlasses: number;
    note: string;
  }) => {
    const now = Date.now();
    setWaterSleepLogs((prev) => {
      const idx = prev.findIndex((item) => item.date === payload.date);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          sleepHours: payload.sleepHours,
          waterGlasses: payload.waterGlasses,
          note: payload.note,
          updatedAt: now,
        };
        return updated;
      }
      return [
        {
          id: `ws-${now}-${Math.random().toString(36).slice(2, 6)}`,
          date: payload.date,
          sleepHours: payload.sleepHours,
          waterGlasses: payload.waterGlasses,
          note: payload.note,
          updatedAt: now,
        },
        ...prev,
      ];
    });
  };

  const handleDeleteWaterSleepLog = (id: string) => {
    setWaterSleepLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddExam = (
    payload: Omit<ExamItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = Date.now();
    const newExam: ExamItem = {
      ...payload,
      id: `exam-${now}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    setExams((prev) => [...prev, newExam]);
  };

  const handleUpdateExam = (updated: ExamItem) => {
    setExams((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteExam = (id: string) => {
    setExams((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddRevision = (
    payload: Omit<RevisionItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = Date.now();
    const newItem: RevisionItem = {
      ...payload,
      id: `rev-${now}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    setRevisions((prev) => [...prev, newItem]);
  };

  const handleUpdateRevision = (updated: RevisionItem) => {
    setRevisions((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteRevision = (id: string) => {
    setRevisions((prev) => prev.filter((item) => item.id !== id));
  };

  const pomodoroController: PomodoroControlProps = {
    phase: pomodoroPhase,
    secondsLeft: pomodoroSecondsLeft,
    isRunning: pomodoroRunning,
    completedFocusCycles: pomodoroCycles,
    settings: pomodoroSettings,
    subject: pomodoroSubject,
    topic: pomodoroTopic,
    statusBanner: pomodoroStatusBanner,
    onChangePhase: (nextPhase) => {
      setPomodoroRunning(false);
      pomodoroTargetEndMsRef.current = null;
      setPomodoroPhase(nextPhase);
      setPomodoroSecondsLeft(getPhaseMinutes(nextPhase, pomodoroSettings) * 60);
      setPomodoroStatusBanner('');
    },
    onToggleRun: () => {
      setPomodoroStatusBanner('');
      setPomodoroRunning((prev) => {
        if (!prev && pomodoroSecondsLeft <= 0) {
          setPomodoroSecondsLeft(
            getPhaseMinutes(pomodoroPhase, pomodoroSettings) * 60
          );
        }
        return !prev;
      });
    },
    onReset: () => {
      setPomodoroRunning(false);
      pomodoroTargetEndMsRef.current = null;
      setPomodoroSecondsLeft(
        getPhaseMinutes(pomodoroPhase, pomodoroSettings) * 60
      );
      setPomodoroStatusBanner('');
    },
    onSkipPhase: () => {
      setPomodoroRunning(false);
      pomodoroTargetEndMsRef.current = null;
      setPomodoroStatusBanner('');
      if (pomodoroPhase === 'focus') {
        const nextIsLong =
          (pomodoroCycles + 1) % pomodoroSettings.longBreakInterval === 0;
        const nextBreak: PomodoroPhase = nextIsLong
          ? 'longBreak'
          : 'shortBreak';
        setPomodoroPhase(nextBreak);
        setPomodoroSecondsLeft(getPhaseMinutes(nextBreak, pomodoroSettings) * 60);
      } else {
        setPomodoroPhase('focus');
        setPomodoroSecondsLeft(pomodoroSettings.focusMinutes * 60);
      }
    },
    onCompleteAndPromptLog: () => {
      const totalFocusSecs = pomodoroSettings.focusMinutes * 60;
      const elapsedSecs = totalFocusSecs - pomodoroSecondsLeft;
      const minutesToLog =
        elapsedSecs >= 60
          ? Math.round(elapsedSecs / 60)
          : pomodoroSettings.focusMinutes;
      triggerFocusCompletePrompt(minutesToLog);
    },
    onChangeSubject: (subj) => setPomodoroSubject(subj),
    onChangeTopic: (val) => setPomodoroTopic(val),
    onUpdateSettings: (partial) => {
      const merged: PomodoroSettings = {
        ...pomodoroSettings,
        ...partial,
      };
      setPreferences((prev) => ({
        ...prev,
        timerPresetMinutes: merged.focusMinutes,
        shortBreakMinutes: merged.shortBreakMinutes,
        longBreakMinutes: merged.longBreakMinutes,
        longBreakInterval: merged.longBreakInterval,
        pomodoroSoundEnabled: merged.soundEnabled,
        autoStartBreaks: merged.autoStartBreaks,
      }));
      if (!pomodoroRunning) {
        setPomodoroSecondsLeft(getPhaseMinutes(pomodoroPhase, merged) * 60);
      }
    },
  };

  const handleSavePomodoroPrompt = (
    sessionPayload: Omit<StudySession, 'id' | 'createdAt'>,
    startBreakPhase?: 'shortBreak' | 'longBreak'
  ) => {
    handleAddSession(sessionPayload);
    setPendingPomodoroPrompt(null);

    if (startBreakPhase) {
      const breakMins = getPhaseMinutes(startBreakPhase, pomodoroSettings);
      setPomodoroPhase(startBreakPhase);
      setPomodoroSecondsLeft(breakMins * 60);
      setPomodoroRunning(true);
      setPomodoroStatusBanner(
        `Logged ${sessionPayload.durationMinutes}m in ${sessionPayload.subject} · ${breakMins}m break started`
      );
    } else {
      setPomodoroStatusBanner(
        `Logged ${sessionPayload.durationMinutes}m in ${sessionPayload.subject}`
      );
    }
  };

  const handleSkipPomodoroPrompt = (
    startBreakPhase?: 'shortBreak' | 'longBreak'
  ) => {
    setPendingPomodoroPrompt(null);
    if (startBreakPhase) {
      const breakMins = getPhaseMinutes(startBreakPhase, pomodoroSettings);
      setPomodoroPhase(startBreakPhase);
      setPomodoroSecondsLeft(breakMins * 60);
      const shouldStart = pomodoroSettings.autoStartBreaks;
      setPomodoroRunning(shouldStart);
      setPomodoroStatusBanner(
        `${startBreakPhase === 'longBreak' ? 'Long' : 'Short'} break (${breakMins}m) ${
          shouldStart ? 'started' : 'ready'
        }`
      );
    }
  };

  const activeSubLabel = useMemo(() => {
    if (activePage === 'study') return STUDY_TAB_LABELS[studyTab];
    if (activePage === 'study-planner') return PLANNER_TAB_LABELS[plannerTab];
    if (activePage === 'progress-insights')
      return PROGRESS_TAB_LABELS[progressTab];
    if (activePage === 'personal-development')
      return PERSONAL_TAB_LABELS[personalDevTab];
    return undefined;
  }, [activePage, studyTab, plannerTab, progressTab, personalDevTab]);

  return (
    <div
      className="relative min-h-screen text-slate-900 flex overflow-x-clip"
      style={{
        background:
          'linear-gradient(135deg, #DCEAFE 0%, #E7F4FC 32%, #DEF7F2 66%, #FBF0E4 100%)',
      }}
    >
      {/* Subtle Light Ambient Gradient Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(920px 640px at 8% 8%, rgba(125, 185, 255, 0.34), transparent 60%), radial-gradient(880px 600px at 90% 10%, rgba(110, 225, 210, 0.26), transparent 58%), radial-gradient(900px 620px at 80% 88%, rgba(253, 206, 168, 0.28), transparent 60%), radial-gradient(840px 580px at 14% 88%, rgba(147, 197, 253, 0.28), transparent 60%)',
          }}
        />
      </div>

      {/* Left Sidebar Navigation (7 main items, collapsible desktop & drawer mobile) */}
      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        alertCount={activeAlertCount}
        weeklyCompletedHours={weeklyCompletedHours}
        weeklyGoalHours={weeklyGoalHours}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onResetDemoData={handleResetDemoData}
      />

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <TopHeader
          activePage={activePage}
          activeSubLabel={activeSubLabel}
          studentProfile={studentProfile}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigateTo}
        />

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activePage === 'dashboard' && (
            <DashboardView
              sessions={sessions}
              weeklyActivity={weeklyActivity}
              subjectSummaries={subjectSummaries}
              weeklyCompletedMinutes={weeklyCompletedMinutes}
              weeklyCompletedHours={weeklyCompletedHours}
              weeklyGoalHours={weeklyGoalHours}
              streak={streak}
              studentProfile={studentProfile}
              exams={exams}
              revisions={revisions}
              pomodoro={pomodoroController}
              onSkipProfile={handleSkipStudentProfile}
              onQuickLogSession={(subj, topic) =>
                handleQuickLogSession(subj, topic)
              }
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'study' && (
            <StudyWorkspaceView
              activeTab={studyTab}
              onTabChange={setStudyTab}
              sessions={sessions}
              studentProfile={studentProfile}
              prefillSubject={trackerPrefill.subject}
              prefillTopic={trackerPrefill.topic}
              onAddSession={handleAddSession}
              onUpdateSession={handleUpdateSession}
              onDeleteSession={handleDeleteSession}
              onResetDemoData={handleResetDemoData}
              onClearAllSessions={handleClearAllSessions}
              onNavigate={navigateTo}
              pomodoro={pomodoroController}
            />
          )}

          {activePage === 'study-planner' && (
            <StudyPlannerWorkspaceView
              activeTab={plannerTab}
              onTabChange={setPlannerTab}
              weeklyGoalHours={weeklyGoalHours}
              onChangeWeeklyGoal={handleChangeWeeklyGoal}
              weeklyCompletedMinutes={weeklyCompletedMinutes}
              weeklyCompletedHours={weeklyCompletedHours}
              weeklyActivity={weeklyActivity}
              examName={preferences.examName}
              examDate={preferences.examDate}
              onUpdateLegacyExam={(examName, examDate) =>
                setPreferences((prev) => ({
                  ...prev,
                  examName,
                  examDate,
                }))
              }
              personalGoals={personalGoals}
              onAddPersonalGoal={handleAddPersonalGoal}
              onTogglePersonalGoal={handleTogglePersonalGoal}
              onDeletePersonalGoal={handleDeletePersonalGoal}
              weeklyPlan={weeklyPlan}
              sessions={sessions}
              subjectSummaries={subjectSummaries}
              onAddPlanItem={handleAddPlanItem}
              onTogglePlanItem={handleTogglePlanItem}
              onDeletePlanItem={handleDeletePlanItem}
              onClearCompletedPlanItems={handleClearCompletedPlanItems}
              exams={exams}
              onAddExam={handleAddExam}
              onUpdateExam={handleUpdateExam}
              onDeleteExam={handleDeleteExam}
              revisions={revisions}
              onAddRevision={handleAddRevision}
              onUpdateRevision={handleUpdateRevision}
              onDeleteRevision={handleDeleteRevision}
              studentProfile={studentProfile}
              onQuickLogSession={(subj, topic) =>
                handleQuickLogSession(subj, topic)
              }
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'progress-insights' && (
            <ProgressInsightsView
              activeTab={progressTab}
              onTabChange={setProgressTab}
              sessions={sessions}
              weeklyGoalHours={weeklyGoalHours}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'alerts' && (
            <SmartAlertsView
              alerts={smartAlerts}
              dismissedIds={dismissedAlertIds}
              readIds={readAlertIds}
              onDismissAlert={handleDismissAlert}
              onRestoreAllAlerts={handleRestoreAllAlerts}
              onToggleReadAlert={handleToggleReadAlert}
              onMarkAllRead={handleMarkAllAlertsRead}
              onActOnAlert={handleActOnAlert}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'personal-development' && (
            <PersonalDevelopmentView
              activeTab={personalDevTab}
              onTabChange={setPersonalDevTab}
              studentProfile={studentProfile}
              skillsProgress={skillsProgress}
              onUpsertSkillProgress={handleUpsertSkillProgress}
              onDeleteCustomSkill={handleDeleteCustomSkill}
              waterSleepLogs={waterSleepLogs}
              onSaveWaterSleepLog={handleSaveWaterSleepLog}
              onDeleteWaterSleepLog={handleDeleteWaterSleepLog}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'profile' && (
            <StudentProfileView
              profile={studentProfile}
              defaultWeeklyGoalHours={weeklyGoalHours}
              onSaveProfile={handleSaveStudentProfile}
              onSkipProfile={handleSkipStudentProfile}
              onNavigate={navigateTo}
            />
          )}
        </main>
      </div>

      {/* Automatic Pomodoro Focus Completion Study Log Modal */}
      {pendingPomodoroPrompt && (
        <PomodoroLogModal
          prompt={pendingPomodoroPrompt}
          availableSubjects={[
            ...studentProfile.currentSubjects,
            ...subjectSummaries.map((s) => s.subject),
          ]}
          onSaveSession={handleSavePomodoroPrompt}
          onSkip={handleSkipPomodoroPrompt}
        />
      )}
    </div>
  );
}
