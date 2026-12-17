import { useEffect, useMemo, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { GoalsView } from './components/GoalsView';
import { HistoryView } from './components/HistoryView';
import { Sidebar } from './components/Sidebar';
import { SmartAlertsView } from './components/SmartAlertsView';
import { StudyTrackerView } from './components/StudyTrackerView';
import { TopHeader } from './components/TopHeader';
import { WeeklyPlannerView } from './components/WeeklyPlannerView';
import {
  buildSmartAlerts,
  buildSubjectSummaries,
  buildWeeklyActivity,
  calculateStreak,
  createInitialSessions,
  createInitialWeeklyPlan,
} from './data/sampleStudyData';
import {
  NavPage,
  StudySession,
  UserPreferences,
  WeeklyPlanItem,
} from './types/study';
import {
  getDefaultPreferences,
  loadDismissedAlertsFromStorage,
  loadPreferencesFromStorage,
  loadSessionsFromStorage,
  loadWeeklyGoalFromStorage,
  loadWeeklyPlanFromStorage,
  saveDismissedAlertsToStorage,
  savePreferencesToStorage,
  saveSessionsToStorage,
  saveWeeklyGoalToStorage,
  saveWeeklyPlanToStorage,
} from './utils/storage';

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadPreferencesFromStorage()
  );
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlanItem[]>(() =>
    loadWeeklyPlanFromStorage()
  );

  // Optional prefill when jumping from Dashboard or Smart Alerts to Study Tracker
  const [trackerPrefill, setTrackerPrefill] = useState<{
    subject?: string;
    topic?: string;
  }>({});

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
    savePreferencesToStorage(preferences);
  }, [preferences]);

  useEffect(() => {
    saveWeeklyPlanToStorage(weeklyPlan);
  }, [weeklyPlan]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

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
        }
      ),
    [
      sessions,
      subjectSummaries,
      weeklyCompletedMinutes,
      weeklyGoalHours,
      streak,
      preferences.examName,
      preferences.examDate,
    ]
  );

  const activeAlertCount = useMemo(
    () => smartAlerts.filter((a) => !dismissedAlertIds.includes(a.id)).length,
    [smartAlerts, dismissedAlertIds]
  );

  const navigateTo = (page: NavPage) => {
    setActivePage(page);
    if (page !== 'tracker') {
      setTrackerPrefill({});
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickLogSession = (subject?: string, topic?: string) => {
    setTrackerPrefill({ subject, topic });
    setActivePage('tracker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
  };

  const handleDismissAlert = (id: string) => {
    setDismissedAlertIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRestoreAllAlerts = () => {
    setDismissedAlertIds([]);
  };

  return (
    <div
      className="relative min-h-screen text-slate-900 flex overflow-x-clip"
      style={{
        background:
          'linear-gradient(135deg, #DCEAFE 0%, #E7F4FC 32%, #DEF7F2 66%, #FBF0E4 100%)',
      }}
    >
      {/* Noticeable Light Gradient Backdrop for White Transparent Blur */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(920px 640px at 8% 8%, rgba(125, 185, 255, 0.40), transparent 60%), radial-gradient(880px 600px at 90% 10%, rgba(110, 225, 210, 0.30), transparent 58%), radial-gradient(900px 620px at 80% 88%, rgba(253, 206, 168, 0.34), transparent 60%), radial-gradient(840px 580px at 14% 88%, rgba(147, 197, 253, 0.34), transparent 60%)',
          }}
        />
      </div>

      {/* Left Sidebar Navigation (Desktop) & Drawer (Mobile) */}
      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        alertCount={activeAlertCount}
        weeklyCompletedHours={weeklyCompletedHours}
        weeklyGoalHours={weeklyGoalHours}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onResetDemoData={handleResetDemoData}
      />

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <TopHeader
          activePage={activePage}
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
              timerPresetMinutes={preferences.timerPresetMinutes}
              onChangeTimerPreset={(minutes) =>
                setPreferences((prev) => ({
                  ...prev,
                  timerPresetMinutes: minutes,
                }))
              }
              onQuickLogSession={(subj, topic) =>
                handleQuickLogSession(subj, topic)
              }
              onAddQuickSession={handleAddSession}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'tracker' && (
            <StudyTrackerView
              sessions={sessions}
              prefillSubject={trackerPrefill.subject}
              prefillTopic={trackerPrefill.topic}
              onAddSession={handleAddSession}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'history' && (
            <HistoryView
              sessions={sessions}
              onUpdateSession={handleUpdateSession}
              onDeleteSession={handleDeleteSession}
              onResetDemoData={handleResetDemoData}
              onClearAllSessions={handleClearAllSessions}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'goals' && (
            <GoalsView
              weeklyGoalHours={weeklyGoalHours}
              onChangeWeeklyGoal={setWeeklyGoalHours}
              weeklyCompletedMinutes={weeklyCompletedMinutes}
              weeklyCompletedHours={weeklyCompletedHours}
              weeklyActivity={weeklyActivity}
              examName={preferences.examName}
              examDate={preferences.examDate}
              onUpdateExam={(examName, examDate) =>
                setPreferences((prev) => ({
                  ...prev,
                  examName,
                  examDate,
                }))
              }
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'planner' && (
            <WeeklyPlannerView
              weeklyPlan={weeklyPlan}
              weeklyGoalHours={weeklyGoalHours}
              weeklyCompletedHours={weeklyCompletedHours}
              onAddPlanItem={handleAddPlanItem}
              onTogglePlanItem={handleTogglePlanItem}
              onDeletePlanItem={handleDeletePlanItem}
              onClearCompletedPlanItems={handleClearCompletedPlanItems}
              onQuickLogSession={(subj, topic) =>
                handleQuickLogSession(subj, topic)
              }
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'alerts' && (
            <SmartAlertsView
              alerts={smartAlerts}
              dismissedIds={dismissedAlertIds}
              onDismissAlert={handleDismissAlert}
              onRestoreAllAlerts={handleRestoreAllAlerts}
              onActOnAlert={(subject, topic) =>
                handleQuickLogSession(subject, topic)
              }
              onNavigate={navigateTo}
            />
          )}
        </main>
      </div>
    </div>
  );
}
