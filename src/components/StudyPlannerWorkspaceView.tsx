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
import { WorkspaceSubNav, WorkspaceSubNavItem } from './WorkspaceSubNav';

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

  const navItems: WorkspaceSubNavItem<StudyPlannerSubTab>[] = [
    {
      id: 'goals',
      label: 'Goals',
      description: 'Weekly hours & milestones',
      icon: Target,
    },
    {
      id: 'weekly-plan',
      label: 'Weekly Plan',
      description: 'Mon–Sun study blocks',
      icon: CalendarDays,
      count: weeklyPlan.length,
    },
    {
      id: 'exams',
      label: 'Exams',
      description: 'Countdowns & prep',
      icon: CalendarClock,
      count: exams.length,
    },
    {
      id: 'revisions',
      label: 'Revisions',
      description: 'Spaced topic reviews',
      icon: RefreshCw,
      count: pendingRevisionsCount,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Workspace Header & Clear 4-Card Sub-Page Navigation */}
      <section className="rounded-2xl liquid-glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
              Study Planner
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Set weekly targets, schedule study blocks, track upcoming exams,
              and manage topic revisions.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums font-medium text-slate-700 shrink-0">
            {weeklyCompletedHours.toFixed(1)} / {weeklyGoalHours}h weekly goal
          </span>
        </div>

        <WorkspaceSubNav
          ariaLabel="Study planner sub-pages"
          items={navItems}
          activeId={activeTab}
          onChange={onTabChange}
        />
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
