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

interface StudyWorkspaceViewProps {
  activeTab: StudySubTab;
  onTabChange: (tab: StudySubTab) => void;
  sessions: StudySession[];
  studentProfile: StudentProfile;
  prefillSubject?: string;
  prefillTopic?: string;
  onAddSession: (session: Omit<StudySession, 'id' | 'createdAt'>) => void;
  onUpdateSession: (updated: StudySession) => void;
  onDeleteSession: (id: string) => void;
  onResetDemoData: () => void;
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
  onAddSession,
  onUpdateSession,
  onDeleteSession,
  onResetDemoData,
  onClearAllSessions,
  onNavigate,
  pomodoro,
}: StudyWorkspaceViewProps) {
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Consistent Workspace Header & Tabs */}
      <section className="rounded-2xl liquid-glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            Study Workspace
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Log focused sessions with confidence ratings and manage your saved
            study history.
            <span className="mx-2 text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} ·{' '}
              {totalHours} hrs total
            </span>
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Study workspace sections"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl liquid-glass-segment self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tracker'}
            onClick={() => onTabChange('tracker')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'tracker'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
            Study Tracker
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pomodoro'}
            onClick={() => onTabChange('pomodoro')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'pomodoro'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Timer className="w-3.5 h-3.5" aria-hidden="true" />
            Pomodoro Timer
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'history'}
            onClick={() => onTabChange('history')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'history'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            Study History
          </button>
        </div>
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
          onUpdateSession={onUpdateSession}
          onDeleteSession={onDeleteSession}
          onResetDemoData={onResetDemoData}
          onClearAllSessions={onClearAllSessions}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
