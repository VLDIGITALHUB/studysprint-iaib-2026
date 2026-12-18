import { FileBarChart2, Trophy } from 'lucide-react';
import {
  NavigationTarget,
  ProgressInsightsSubTab,
  StudySession,
} from '../types/study';
import { AchievementsView } from './AchievementsView';
import { StudyReportsView } from './StudyReportsView';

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
  return (
    <div className="space-y-6">
      {/* Consistent Workspace Header & 2 Tabs */}
      <section className="rounded-2xl liquid-glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            Progress &amp; Insights
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Inspect daily consistency streaks, milestone achievements, and
            downloadable study reports.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Progress and insights sections"
          className="inline-flex items-center gap-1 p-1 rounded-xl liquid-glass-segment self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'achievements'}
            onClick={() => onTabChange('achievements')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'achievements'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
            Achievements
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            onClick={() => onTabChange('reports')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'reports'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileBarChart2 className="w-3.5 h-3.5" aria-hidden="true" />
            Study Reports
          </button>
        </div>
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
