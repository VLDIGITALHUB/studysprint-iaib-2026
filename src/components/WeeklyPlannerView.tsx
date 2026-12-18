import {
  ArrowRight,
  CalendarDays,
  Check,
  Plus,
  Trash2,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  getSubjectColor,
  SUBJECT_OPTIONS,
  WEEKDAY_OPTIONS,
} from '../data/sampleStudyData';
import {
  DailyActivityPoint,
  NavigationTarget,
  StudentProfile,
  StudySession,
  SubjectSummary,
  WeekdayKey,
  WeeklyPlanItem,
} from '../types/study';
import { validatePlanItemInput } from '../utils/storage';
import { WeeklyStudyInsightsView } from './WeeklyStudyInsightsView';

interface WeeklyPlannerViewProps {
  weeklyPlan: WeeklyPlanItem[];
  weeklyGoalHours: number;
  weeklyCompletedHours: number;
  weeklyCompletedMinutes: number;
  sessions: StudySession[];
  weeklyActivity: DailyActivityPoint[];
  subjectSummaries: SubjectSummary[];
  studentProfile: StudentProfile;
  onAddPlanItem: (
    item: Omit<WeeklyPlanItem, 'id' | 'completed' | 'createdAt'>
  ) => void;
  onTogglePlanItem: (id: string) => void;
  onDeletePlanItem: (id: string) => void;
  onClearCompletedPlanItems: () => void;
  onQuickLogSession: (subject?: string, topic?: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

const CUSTOM_SUBJECT_VALUE = '__custom__';

const WEEKDAY_ORDER: Record<WeekdayKey, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

export function WeeklyPlannerView({
  weeklyPlan,
  weeklyGoalHours,
  weeklyCompletedHours,
  weeklyCompletedMinutes,
  sessions,
  weeklyActivity,
  subjectSummaries,
  studentProfile,
  onAddPlanItem,
  onTogglePlanItem,
  onDeletePlanItem,
  onClearCompletedPlanItems,
  onQuickLogSession,
  onNavigate,
}: WeeklyPlannerViewProps) {
  const [planDay, setPlanDay] = useState<WeekdayKey>('Mon');
  const [planSubjectChoice, setPlanSubjectChoice] = useState<string>(
    SUBJECT_OPTIONS[0]
  );
  const [planCustomSubject, setPlanCustomSubject] = useState<string>('');
  const [planTopic, setPlanTopic] = useState<string>('');
  const [planMinutes, setPlanMinutes] = useState<string>('45');
  const [planDayFilter, setPlanDayFilter] = useState<'all' | WeekdayKey>('all');
  const [planError, setPlanError] = useState<string>('');

  const handlePlanSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPlanError('');
    const effectiveSubject =
      planSubjectChoice === CUSTOM_SUBJECT_VALUE
        ? planCustomSubject
        : planSubjectChoice;

    const validation = validatePlanItemInput({
      day: planDay,
      subject: effectiveSubject,
      topic: planTopic,
      plannedMinutes: planMinutes,
    });

    if (!validation.valid || !validation.normalized) {
      setPlanError(
        validation.error ?? 'Please check your planned study block.'
      );
      return;
    }

    onAddPlanItem(validation.normalized);
    setPlanTopic('');
  };

  const sortedPlanItems = [...weeklyPlan]
    .filter((item) => planDayFilter === 'all' || item.day === planDayFilter)
    .sort((a, b) => {
      if (WEEKDAY_ORDER[a.day] !== WEEKDAY_ORDER[b.day]) {
        return WEEKDAY_ORDER[a.day] - WEEKDAY_ORDER[b.day];
      }
      return a.createdAt - b.createdAt;
    });

  const plannedTotalHours = Number(
    (
      weeklyPlan.reduce((acc, item) => acc + item.plannedMinutes, 0) / 60
    ).toFixed(1)
  );
  const completedPlanCount = weeklyPlan.filter((item) => item.completed).length;

  return (
    <div className="space-y-8">
      {/* Weekly Study Planner Card */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-900/[0.08]">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-blue-600" aria-hidden="true" />
              Weekly Study Planner
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Schedule focused study blocks across Monday–Sunday and launch them straight into your tracker.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-600">
            <span>
              <strong className="text-slate-900">{completedPlanCount}</strong> /{' '}
              {weeklyPlan.length} done
            </span>
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>
            <span>
              <strong className="text-slate-900">
                {plannedTotalHours.toFixed(1)}h
              </strong>{' '}
              planned
            </span>
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="font-sans font-medium text-slate-800 hover:text-blue-600 transition-colors cursor-pointer"
            >
              {weeklyCompletedHours.toFixed(1)}/{weeklyGoalHours}h goal
            </button>
            {completedPlanCount > 0 && (
              <>
                <span className="text-slate-400" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onClearCompletedPlanItems}
                  className="font-sans font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
                >
                  Clear completed
                </button>
              </>
            )}
          </div>
        </div>

        {/* Add Planned Block Form */}
        <form onSubmit={handlePlanSubmit} className="space-y-3" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-2">
              <label
                htmlFor="planner-day"
                className="block text-[10px] font-medium text-slate-600 mb-1"
              >
                Day
              </label>
              <select
                id="planner-day"
                value={planDay}
                onChange={(e) => {
                  setPlanDay(e.target.value as WeekdayKey);
                  setPlanError('');
                }}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              >
                {WEEKDAY_OPTIONS.map((d) => (
                  <option key={d.key} value={d.key} className="bg-white text-slate-900">
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="planner-subject"
                className="block text-[10px] font-medium text-slate-600 mb-1"
              >
                Subject
              </label>
              <select
                id="planner-subject"
                value={planSubjectChoice}
                onChange={(e) => {
                  setPlanSubjectChoice(e.target.value);
                  setPlanError('');
                }}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              >
                {SUBJECT_OPTIONS.map((subj) => (
                  <option key={subj} value={subj} className="bg-white text-slate-900">
                    {subj}
                  </option>
                ))}
                <option
                  value={CUSTOM_SUBJECT_VALUE}
                  className="bg-white text-slate-800"
                >
                  Other (Custom subject)
                </option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label
                htmlFor="planner-topic"
                className="block text-[10px] font-medium text-slate-600 mb-1"
              >
                Planned Topic / Task
              </label>
              <input
                id="planner-topic"
                type="text"
                value={planTopic}
                onChange={(e) => {
                  setPlanTopic(e.target.value);
                  setPlanError('');
                }}
                placeholder="e.g., Practice dynamic programming set"
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>

            <div className="lg:col-span-1">
              <label
                htmlFor="planner-minutes"
                className="block text-[10px] font-medium text-slate-600 mb-1"
              >
                Minutes
              </label>
              <input
                id="planner-minutes"
                type="number"
                min={1}
                max={1440}
                step={1}
                value={planMinutes}
                onChange={(e) => {
                  setPlanMinutes(e.target.value);
                  setPlanError('');
                }}
                className="w-full h-10 px-2.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>

            <div className="lg:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Block
              </button>
            </div>
          </div>

          {planSubjectChoice === CUSTOM_SUBJECT_VALUE && (
            <div className="max-w-sm">
              <label htmlFor="planner-custom-subject" className="sr-only">
                Custom subject name
              </label>
              <input
                id="planner-custom-subject"
                type="text"
                value={planCustomSubject}
                onChange={(e) => {
                  setPlanCustomSubject(e.target.value);
                  setPlanError('');
                }}
                placeholder="Enter custom subject name..."
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>
          )}

          {planError && (
            <p role="alert" className="text-xs text-rose-600 font-medium">
              {planError}
            </p>
          )}
        </form>

        {/* Day Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl liquid-glass-segment w-fit">
          <button
            type="button"
            onClick={() => setPlanDayFilter('all')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              planDayFilter === 'all'
                ? 'bg-white/95 text-slate-900 border border-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.12)] font-semibold'
                : 'text-slate-600 hover:text-slate-900 border border-transparent hover:bg-white/50'
            }`}
          >
            All Days
          </button>
          {WEEKDAY_OPTIONS.map((d) => {
            const active = planDayFilter === d.key;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => setPlanDayFilter(d.key)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white/95 text-slate-900 border border-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.12)] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent hover:bg-white/50'
                }`}
              >
                {d.key}
              </button>
            );
          })}
        </div>

        {/* Planned Blocks List */}
        {sortedPlanItems.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-900/15 bg-white/35 rounded-xl">
            <p className="text-sm font-medium text-slate-800">
              {weeklyPlan.length === 0
                ? 'No study blocks planned for this week yet'
                : `No blocks scheduled for ${planDayFilter}`}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Use the form above to schedule targeted blocks across Monday–Sunday.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-900/[0.08] border border-white/90 rounded-xl overflow-hidden bg-white/45 backdrop-blur-md">
            {sortedPlanItems.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/60 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onTogglePlanItem(item.id)}
                    aria-label={
                      item.completed
                        ? `Mark ${item.topic} incomplete`
                        : `Mark ${item.topic} completed`
                    }
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      item.completed
                        ? 'bg-emerald-500/15 border-emerald-600/50 text-emerald-700'
                        : 'border-slate-400/70 hover:border-slate-700 text-transparent bg-white/60'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-mono font-semibold text-slate-900">
                        {item.day}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{
                            backgroundColor: getSubjectColor(item.subject),
                          }}
                          aria-hidden="true"
                        />
                        {item.subject}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-slate-600">
                        {item.plannedMinutes} min
                      </span>
                      {item.isSample && (
                        <>
                          <span className="text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[11px] font-semibold text-amber-700">
                            Demo Data
                          </span>
                        </>
                      )}
                    </div>

                    <p
                      className={`mt-1 text-sm ${
                        item.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-900 font-medium'
                      }`}
                    >
                      {item.topic}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => onQuickLogSession(item.subject, item.topic)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/90 bg-white/65 hover:bg-white text-xs font-medium text-slate-800 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    Log session
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePlanItem(item.id)}
                    aria-label={`Remove planned block ${item.topic}`}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Weekly Study Insights Section (Direct Single-Page View) */}
      <WeeklyStudyInsightsView
        sessions={sessions}
        weeklyActivity={weeklyActivity}
        subjectSummaries={subjectSummaries}
        weeklyCompletedMinutes={weeklyCompletedMinutes}
        weeklyGoalHours={weeklyGoalHours}
        studentProfile={studentProfile}
        onQuickLogSession={onQuickLogSession}
        onNavigate={onNavigate}
      />
    </div>
  );
}
