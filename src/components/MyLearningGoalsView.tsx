import {
  ArrowRight,
  Check,
  CheckCircle2,
  Plus,
  Target,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  calculateWeeklyGoalStats,
  formatDisplayDate,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import {
  NavigationTarget,
  PersonalLearningGoal,
  StudentProfile,
} from '../types/study';
import { dedupeStringList, validatePersonalGoalInput } from '../utils/storage';

interface MyLearningGoalsViewProps {
  studentProfile: StudentProfile;
  weeklyGoalHours: number;
  weeklyCompletedMinutes: number;
  personalGoals: PersonalLearningGoal[];
  onAddPersonalGoal: (goal: {
    title: string;
    subject: string;
    targetDate: string;
  }) => void;
  onTogglePersonalGoal: (id: string) => void;
  onDeletePersonalGoal: (id: string) => void;
  onNavigate: (page: NavigationTarget) => void;
  onSwitchToWeeklyGoals?: () => void;
}

export function MyLearningGoalsView({
  studentProfile,
  weeklyGoalHours,
  weeklyCompletedMinutes,
  personalGoals,
  onAddPersonalGoal,
  onTogglePersonalGoal,
  onDeletePersonalGoal,
  onNavigate,
  onSwitchToWeeklyGoals,
}: MyLearningGoalsViewProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('General');
  const [targetDate, setTargetDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const hasProfileWeeklyGoal = studentProfile.weeklyStudyGoalHours >= 1;
  const effectiveGoalHours = hasProfileWeeklyGoal
    ? studentProfile.weeklyStudyGoalHours
    : weeklyGoalHours;

  // Uses existing weekly study calculation unchanged
  const goalStats = useMemo(
    () => calculateWeeklyGoalStats(weeklyCompletedMinutes, effectiveGoalHours),
    [weeklyCompletedMinutes, effectiveGoalHours]
  );

  const subjectChoices = useMemo(
    () =>
      dedupeStringList([
        'General',
        ...studentProfile.currentSubjects,
        ...SUBJECT_OPTIONS,
      ]),
    [studentProfile.currentSubjects]
  );

  const completedPersonalCount = personalGoals.filter((g) => g.completed).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedMsg('');

    const validation = validatePersonalGoalInput({
      title,
      subject,
      targetDate,
    });

    if (!validation.valid || !validation.normalized) {
      setErrorMsg(validation.error ?? 'Please review your learning goal.');
      return;
    }

    onAddPersonalGoal(validation.normalized);
    setTitle('');
    setTargetDate('');
    setSavedMsg(`Added personal goal: "${validation.normalized.title}".`);
  };

  return (
    <div className="space-y-8">
      {/* Weekly Study Goal from Student Profile (Read-Only Reuse + Existing Math) */}
      <section className="rounded-2xl liquid-glass-hero p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              {hasProfileWeeklyGoal
                ? 'Synced from Student Profile'
                : 'Workspace Weekly Target'}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              My Learning Goals
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {hasProfileWeeklyGoal
                ? `Your Student Profile weekly target is ${studentProfile.weeklyStudyGoalHours} hours (${goalStats.goalTargetMinutes} minutes), tracked against your last 7 days of saved study sessions.`
                : 'You have not set a weekly study target inside Student Profile yet. Showing your active workspace weekly goal until you configure your profile.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              Edit Profile Goal
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                onSwitchToWeeklyGoals
                  ? onSwitchToWeeklyGoals()
                  : onNavigate('goals')
              }
              className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              {onSwitchToWeeklyGoals ? 'Adjust Weekly Target' : 'Weekly Goals View'}
            </button>
          </div>
        </div>

        {/* Weekly Progress Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="rounded-xl bg-white/60 border border-white/90 p-4">
            <div className="text-xs text-slate-600">Weekly Study Goal</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {goalStats.goalHours} hrs
            </div>
            <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
              {goalStats.goalTargetMinutes} minutes target
            </div>
          </div>

          <div className="rounded-xl bg-white/60 border border-white/90 p-4">
            <div className="text-xs text-slate-600">Completed Hours (7d)</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {goalStats.completedHours.toFixed(1)} hrs
            </div>
            <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
              {goalStats.completedMinutes} minutes logged
            </div>
          </div>

          <div className="rounded-xl bg-white/60 border border-white/90 p-4">
            <div className="text-xs text-slate-600">
              {goalStats.surplusMinutes > 0 ? 'Surplus Hours' : 'Remaining Hours'}
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {goalStats.surplusMinutes > 0
                ? `+${goalStats.surplusHours.toFixed(1)} hrs`
                : `${goalStats.remainingHours.toFixed(1)} hrs`}
            </div>
            <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
              {goalStats.surplusMinutes > 0
                ? `${goalStats.surplusMinutes} min above goal`
                : `${goalStats.remainingMinutes} min remaining`}
            </div>
          </div>

          <div className="rounded-xl bg-white/60 border border-white/90 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Weekly Progress</span>
              <span className="font-mono tabular-nums font-semibold text-blue-700">
                {goalStats.progressPct}%
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${goalStats.progressPct}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-slate-600">
              {goalStats.isGoalMet ? 'Target reached' : 'In progress'}
            </div>
          </div>
        </div>
      </section>

      {/* Optional Personal Learning Goals */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-6">
        <div className="pb-4 border-b border-slate-900/[0.08] flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Personal Learning Goals
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Add optional study milestones such as completing a chapter, mock paper, or project module. Stored independently in browser storage.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {completedPersonalCount} / {personalGoals.length} completed
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <label
                htmlFor="personal-goal-title"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Learning Goal Title
              </label>
              <input
                id="personal-goal-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setErrorMsg('');
                  setSavedMsg('');
                }}
                placeholder="e.g., Finish 20 dynamic programming problems"
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="personal-goal-subject"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Subject / Area
              </label>
              <select
                id="personal-goal-subject"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setErrorMsg('');
                  setSavedMsg('');
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              >
                {subjectChoices.map((opt) => (
                  <option key={opt} value={opt} className="bg-white text-slate-900">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="personal-goal-date"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Target Date <span className="text-slate-400 font-normal">(opt.)</span>
              </label>
              <input
                id="personal-goal-date"
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  setErrorMsg('');
                  setSavedMsg('');
                }}
                className="w-full h-11 px-3 rounded-xl liquid-glass-input text-xs text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="md:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full h-11 px-4 rounded-xl liquid-glass-btn-primary text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Goal
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs sm:text-sm text-rose-600 font-medium">
              {errorMsg}
            </p>
          )}
          {savedMsg && (
            <div
              role="status"
              className="flex items-center gap-2 text-xs sm:text-sm text-emerald-800 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>{savedMsg}</span>
            </div>
          )}
        </form>

        {/* Personal Goals List */}
        {personalGoals.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-900/15 bg-white/35">
            <p className="text-sm font-medium text-slate-800">
              No personal learning goals added yet
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Use the form above to add optional milestones alongside your weekly hour target.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-900/[0.08] rounded-xl border border-white/90 bg-white/45 backdrop-blur-md overflow-hidden">
            {personalGoals.map((goal) => {
              const isConfirming = confirmDeleteId === goal.id;
              return (
                <div
                  key={goal.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/60 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onTogglePersonalGoal(goal.id)}
                      aria-label={
                        goal.completed
                          ? `Mark ${goal.title} as incomplete`
                          : `Mark ${goal.title} as completed`
                      }
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        goal.completed
                          ? 'bg-emerald-500/15 border-emerald-600/50 text-emerald-700'
                          : 'border-slate-400/70 hover:border-slate-700 text-transparent bg-white/70'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          goal.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {goal.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span>{goal.subject}</span>
                        {goal.targetDate && (
                          <>
                            <span className="text-slate-400" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono tabular-nums">
                              Target {formatDisplayDate(goal.targetDate)}
                            </span>
                          </>
                        )}
                        <span className="text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={
                            goal.completed
                              ? 'text-emerald-700 font-medium'
                              : 'text-slate-600'
                          }
                        >
                          {goal.completed ? 'Completed' : 'Active'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDeletePersonalGoal(goal.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg border border-slate-900/10 bg-white/75 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(goal.id)}
                        aria-label={`Delete goal ${goal.title}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
