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
import { WorkspaceSubNav, WorkspaceSubNavItem } from './WorkspaceSubNav';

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
  const navItems: WorkspaceSubNavItem<PersonalDevSubTab>[] = [
    {
      id: 'skills',
      label: 'Skills Development',
      description: 'Skill status & notes',
      icon: Compass,
    },
    {
      id: 'daily-routine',
      label: 'Daily Routine',
      description: 'Water & sleep check-ins',
      icon: Droplets,
      count: waterSleepLogs.length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Workspace Header & Clear 2-Card Sub-Page Navigation */}
      <section className="rounded-2xl liquid-glass-card p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            Personal Development
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Track skill-building goals and daily sleep/hydration check-ins
            independently from academic study scores.
          </p>
        </div>

        <WorkspaceSubNav
          ariaLabel="Personal development sub-pages"
          items={navItems}
          activeId={activeTab}
          onChange={onTabChange}
        />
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
