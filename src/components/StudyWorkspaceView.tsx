import { Clock3, History, Timer } from 'lucide-react';
import { SUBJECT_OPTIONS } from '../data/sampleStudyData';
import {
  NavigationTarget,
  StudentProfile,
  StudySession,
  StudySubTab,
} from '../types/study';
import type { PomodoroControlProps } from './DashboardView';
import { HistoryView } from './HistoryView';
import { PomodoroTimerPanel } from './PomodoroTimerPanel';
import { StudyTrackerView } from './StudyTrackerView';
import { WorkspaceSubNav, WorkspaceSubNavItem } from './WorkspaceSubNav';

interface StudyWorkspaceViewProps {
  activeTab: StudySubTab;
  onTabChange: (tab: StudySubTab) => void;
  sessions: StudySession[];
  studentProfile: StudentProfile;
  prefillSubject?: string;
  prefillTopic?: string;
  hasDemoData: boolean;
  demoSessionCount: number;
  demoActionNotice?: string;
  onDismissDemoNotice?: () => void;
  onAddSession: (session: Omit<StudySession, 'id' | 'createdAt'>) => void;
  onUpdateSession: (updated: StudySession) => void;
  onDeleteSession: (id: string) => void;
  onLoadDemoData: () => void;
  onRemoveDemoData: () => void;
  onClearAllSessions: () => void;
  onNavigate: (target: NavigationTarget) => void;
  pomodoro: PomodoroControlProps;
}

export function StudyWorkspaceView({
  activeTab,
  onTabChange,
  sessions,
  studentProfile,
  prefillSubject,
  prefillTopic,
  hasDemoData,
  demoSessionCount,
  demoActionNotice,
  onDismissDemoNotice,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
  onLoadDemoData,
  onRemoveDemoData,
  onClearAllSessions,
  onNavigate,
  pomodoro,
}: StudyWorkspaceViewProps) {
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const navItems: WorkspaceSubNavItem<StudySubTab>[] = [
    {
      id: 'tracker',
      label: 'Study Tracker',
      description: 'Log sessions & confidence',
      icon: Clock3,
    },
    {
      id: 'pomodoro',
      label: 'Pomodoro Timer',
      description: 'Focus sprints & breaks',
      icon: Timer,
    },
    {
      id: 'history',
      label: 'Study History',
      description: 'Search, filter & edit',
      icon: History,
      count: sessions.length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Workspace Header & Clear Sub-Page Navigation */}
      <section className="rounded-2xl liquid-glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
              Study Workspace
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Choose a tool to log focus sessions, run Pomodoro blocks, or
              review your study history.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums font-medium text-slate-700 shrink-0">
            {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} ·{' '}
            {totalHours} hrs total
          </span>
        </div>

        <WorkspaceSubNav
          ariaLabel="Study workspace sub-pages"
          items={navItems}
          activeId={activeTab}
          onChange={onTabChange}
        />
      </section>

      {/* Active Tab View */}
      {activeTab === 'tracker' ? (
        <StudyTrackerView
          sessions={sessions}
          studentProfile={studentProfile}
          profileSubjects={studentProfile.currentSubjects}
          prefillSubject={prefillSubject}
          prefillTopic={prefillTopic}
          onAddSession={onAddSession}
          onNavigate={onNavigate}
        />
      ) : activeTab === 'pomodoro' ? (
        <PomodoroTimerPanel
          variant="full"
          phase={pomodoro.phase}
          secondsLeft={pomodoro.secondsLeft}
          isRunning={pomodoro.isRunning}
          completedFocusCycles={pomodoro.completedFocusCycles}
          settings={pomodoro.settings}
          subject={pomodoro.subject}
          topic={pomodoro.topic}
          availableSubjects={[
            ...studentProfile.currentSubjects,
            ...SUBJECT_OPTIONS,
          ]}
          sessions={sessions}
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
      ) : (
        <HistoryView
          sessions={sessions}
          hasDemoData={hasDemoData}
          demoSessionCount={demoSessionCount}
          demoActionNotice={demoActionNotice}
          onDismissDemoNotice={onDismissDemoNotice}
          onUpdateSession={onUpdateSession}
          onDeleteSession={onDeleteSession}
          onLoadDemoData={onLoadDemoData}
          onRemoveDemoData={onRemoveDemoData}
          onClearAllSessions={onClearAllSessions}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
