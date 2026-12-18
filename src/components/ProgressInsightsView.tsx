import { FileBarChart2, Trophy } from 'lucide-react';
import {
  NavigationTarget,
  ProgressInsightsSubTab,
  StudySession,
} from '../types/study';
import { AchievementsView } from './AchievementsView';
import { StudyReportsView } from './StudyReportsView';
import { WorkspaceSubNav, WorkspaceSubNavItem } from './WorkspaceSubNav';

interface ProgressInsightsViewProps {
  activeTab: ProgressInsightsSubTab;
  onTabChange: (tab: ProgressInsightsSubTab) => void;
  sessions: StudySession[];
  weeklyGoalHours: number;
  onNavigate: (target: NavigationTarget) => void;
}

export function ProgressInsightsView({
  activeTab,
  onTabChange,
  sessions,
  weeklyGoalHours,
  onNavigate,
}: ProgressInsightsViewProps) {
  const navItems: WorkspaceSubNavItem<ProgressInsightsSubTab>[] = [
    {
      id: 'achievements',
      label: 'Achievements',
      description: 'Streaks, calendar & badges',
      icon: Trophy,
    },
    {
      id: 'reports',
      label: 'Study Reports',
      description: 'Weekly/custom analytics & PDF',
      icon: FileBarChart2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Workspace Header & Clear 2-Card Sub-Page Navigation */}
      <section className="rounded-2xl liquid-glass-card p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            Progress &amp; Insights
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Inspect daily consistency streaks, milestone achievements, and
            downloadable study reports.
          </p>
        </div>

        <WorkspaceSubNav
          ariaLabel="Progress and insights sub-pages"
          items={navItems}
          activeId={activeTab}
          onChange={onTabChange}
        />
      </section>

      {activeTab === 'achievements' ? (
        <AchievementsView
          sessions={sessions}
          weeklyGoalHours={weeklyGoalHours}
          onNavigate={onNavigate}
        />
      ) : (
        <StudyReportsView
          sessions={sessions}
          weeklyGoalHours={weeklyGoalHours}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
