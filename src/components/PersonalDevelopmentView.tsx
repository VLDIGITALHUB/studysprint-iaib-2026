import { Compass, Droplets } from 'lucide-react';
import {
  NavigationTarget,
  PersonalDevSubTab,
  SkillLearningStatus,
  SkillProgressItem,
  StudentProfile,
  WaterSleepLogEntry,
} from '../types/study';
import { SkillsDevelopmentView } from './SkillsDevelopmentView';
import { WaterSleepLogView } from './WaterSleepLogView';

interface PersonalDevelopmentViewProps {
  activeTab: PersonalDevSubTab;
  onTabChange: (tab: PersonalDevSubTab) => void;
  studentProfile: StudentProfile;
  skillsProgress: SkillProgressItem[];
  onUpsertSkillProgress: (item: {
    name: string;
    status: SkillLearningStatus;
    notes: string;
    isCustom: boolean;
  }) => void;
  onDeleteCustomSkill: (name: string) => void;
  waterSleepLogs: WaterSleepLogEntry[];
  onSaveWaterSleepLog: (entry: {
    date: string;
    sleepHours: number;
    waterGlasses: number;
    note: string;
  }) => void;
  onDeleteWaterSleepLog: (id: string) => void;
  onNavigate: (target: NavigationTarget) => void;
}

export function PersonalDevelopmentView({
  activeTab,
  onTabChange,
  studentProfile,
  skillsProgress,
  onUpsertSkillProgress,
  onDeleteCustomSkill,
  waterSleepLogs,
  onSaveWaterSleepLog,
  onDeleteWaterSleepLog,
  onNavigate,
}: PersonalDevelopmentViewProps) {
  return (
    <div className="space-y-6">
      {/* Consistent Workspace Header & 2 Tabs */}
      <section className="rounded-2xl liquid-glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            Personal Development
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Track skill-building goals and daily sleep/hydration check-ins
            independently from academic study scores.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Personal development sections"
          className="inline-flex items-center gap-1 p-1 rounded-xl liquid-glass-segment self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'skills'}
            onClick={() => onTabChange('skills')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'skills'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            Skills Development
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'daily-routine'}
            onClick={() => onTabChange('daily-routine')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'daily-routine'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
            Daily Routine
          </button>
        </div>
      </section>

      {activeTab === 'skills' ? (
        <SkillsDevelopmentView
          studentProfile={studentProfile}
          skillsProgress={skillsProgress}
          onUpsertSkillProgress={onUpsertSkillProgress}
          onDeleteCustomSkill={onDeleteCustomSkill}
          onNavigate={onNavigate}
        />
      ) : (
        <WaterSleepLogView
          studentProfile={studentProfile}
          logs={waterSleepLogs}
          onSaveLog={onSaveWaterSleepLog}
          onDeleteLog={onDeleteWaterSleepLog}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
