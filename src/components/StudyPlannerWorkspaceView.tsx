import { CalendarClock, CalendarDays, RefreshCw, Target } from 'lucide-react';
import {
  DailyActivityPoint,
  ExamItem,
  NavigationTarget,
  PersonalLearningGoal,
  RevisionItem,
  StudentProfile,
  StudyPlannerSubTab,
  StudySession,
  SubjectSummary,
  WeeklyPlanItem,
} from '../types/study';
import { ExamCountdownView } from './ExamCountdownView';
import { GoalsView } from './GoalsView';
import { RevisionPlannerView } from './RevisionPlannerView';
import { WeeklyPlannerView } from './WeeklyPlannerView';

interface StudyPlannerWorkspaceViewProps {
  activeTab: StudyPlannerSubTab;
  onTabChange: (tab: StudyPlannerSubTab) => void;
  // Goals props
  weeklyGoalHours: number;
  onChangeWeeklyGoal: (hours: number) => void;
  weeklyCompletedMinutes: number;
  weeklyCompletedHours: number;
  weeklyActivity: DailyActivityPoint[];
  examName: string;
  examDate: string;
  onUpdateLegacyExam: (examName: string, examDate: string) => void;
  personalGoals: PersonalLearningGoal[];
  onAddPersonalGoal: (goal: {
    title: string;
    subject: string;
    targetDate: string;
  }) => void;
  onTogglePersonalGoal: (id: string) => void;
  onDeletePersonalGoal: (id: string) => void;
  // Weekly Plan props
  weeklyPlan: WeeklyPlanItem[];
  sessions: StudySession[];
  subjectSummaries: SubjectSummary[];
  onAddPlanItem: (
    item: Omit<WeeklyPlanItem, 'id' | 'completed' | 'createdAt'>
  ) => void;
  onTogglePlanItem: (id: string) => void;
  onDeletePlanItem: (id: string) => void;
  onClearCompletedPlanItems: () => void;
  // Exam Countdown props
  exams: ExamItem[];
  onAddExam: (
    payload: Omit<ExamItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => void;
  onUpdateExam: (updated: ExamItem) => void;
  onDeleteExam: (id: string) => void;
  // Revision Planner props
  revisions: RevisionItem[];
  onAddRevision: (
    payload: Omit<RevisionItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => void;
  onUpdateRevision: (updated: RevisionItem) => void;
  onDeleteRevision: (id: string) => void;
  // Shared
  studentProfile: StudentProfile;
  onQuickLogSession: (subject?: string, topic?: string) => void;
  onNavigate: (target: NavigationTarget) => void;
}

export function StudyPlannerWorkspaceView({
  activeTab,
  onTabChange,
  weeklyGoalHours,
  onChangeWeeklyGoal,
  weeklyCompletedMinutes,
  weeklyCompletedHours,
  weeklyActivity,
  examName,
  examDate,
  onUpdateLegacyExam,
  personalGoals,
  onAddPersonalGoal,
  onTogglePersonalGoal,
  onDeletePersonalGoal,
  weeklyPlan,
  sessions,
  subjectSummaries,
  onAddPlanItem,
  onTogglePlanItem,
  onDeletePlanItem,
  onClearCompletedPlanItems,
  exams,
  onAddExam,
  onUpdateExam,
  onDeleteExam,
  revisions,
  onAddRevision,
  onUpdateRevision,
  onDeleteRevision,
  studentProfile,
  onQuickLogSession,
  onNavigate,
}: StudyPlannerWorkspaceViewProps) {
  const pendingRevisionsCount = revisions.filter(
    (r) => r.status === 'Pending'
  ).length;

  const tabs: Array<{
    id: StudyPlannerSubTab;
    label: string;
    icon: typeof Target;
    badge?: number;
  }> = [
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'weekly-plan', label: 'Weekly Plan', icon: CalendarDays },
    { id: 'exams', label: 'Exams', icon: CalendarClock, badge: exams.length },
    {
      id: 'revisions',
      label: 'Revisions',
      icon: RefreshCw,
      badge: pendingRevisionsCount,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Consistent Workspace Header & 4 Tabs */}
      <section className="rounded-2xl liquid-glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            Study Planner
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Set weekly targets, schedule study blocks, track upcoming exams, and
            manage topic revisions.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Study planner sections"
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl liquid-glass-segment self-start xl:self-auto"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="font-mono tabular-nums text-[11px] opacity-75">
                    ({tab.badge})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {activeTab === 'goals' && (
        <GoalsView
          weeklyGoalHours={weeklyGoalHours}
          onChangeWeeklyGoal={onChangeWeeklyGoal}
          weeklyCompletedMinutes={weeklyCompletedMinutes}
          weeklyCompletedHours={weeklyCompletedHours}
          weeklyActivity={weeklyActivity}
          examName={examName}
          examDate={examDate}
          onUpdateExam={onUpdateLegacyExam}
          studentProfile={studentProfile}
          personalGoals={personalGoals}
          onAddPersonalGoal={onAddPersonalGoal}
          onTogglePersonalGoal={onTogglePersonalGoal}
          onDeletePersonalGoal={onDeletePersonalGoal}
          onNavigate={onNavigate}
        />
      )}

      {activeTab === 'weekly-plan' && (
        <WeeklyPlannerView
          weeklyPlan={weeklyPlan}
          weeklyGoalHours={weeklyGoalHours}
          weeklyCompletedHours={weeklyCompletedHours}
          weeklyCompletedMinutes={weeklyCompletedMinutes}
          sessions={sessions}
          weeklyActivity={weeklyActivity}
          subjectSummaries={subjectSummaries}
          studentProfile={studentProfile}
          onAddPlanItem={onAddPlanItem}
          onTogglePlanItem={onTogglePlanItem}
          onDeletePlanItem={onDeletePlanItem}
          onClearCompletedPlanItems={onClearCompletedPlanItems}
          onQuickLogSession={onQuickLogSession}
          onNavigate={onNavigate}
        />
      )}

      {activeTab === 'exams' && (
        <ExamCountdownView
          exams={exams}
          studentProfile={studentProfile}
          legacyExamName={examName}
          legacyExamDate={examDate}
          onAddExam={onAddExam}
          onUpdateExam={onUpdateExam}
          onDeleteExam={onDeleteExam}
          onQuickLogSession={onQuickLogSession}
          onNavigate={onNavigate}
        />
      )}

      {activeTab === 'revisions' && (
        <RevisionPlannerView
          revisions={revisions}
          studentProfile={studentProfile}
          onAddRevision={onAddRevision}
          onUpdateRevision={onUpdateRevision}
          onDeleteRevision={onDeleteRevision}
          onQuickLogSession={onQuickLogSession}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
