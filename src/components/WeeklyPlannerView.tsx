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
  NavPage,
  WeekdayKey,
  WeeklyPlanItem,
} from '../types/study';
import { validatePlanItemInput } from '../utils/storage';

interface WeeklyPlannerViewProps {
  weeklyPlan: WeeklyPlanItem[];
  weeklyGoalHours: number;
  weeklyCompletedHours: number;
  onAddPlanItem: (
    item: Omit<WeeklyPlanItem, 'id' | 'completed' | 'createdAt'>
  ) => void;
  onTogglePlanItem: (id: string) => void;
  onDeletePlanItem: (id: string) => void;
  onClearCompletedPlanItems: () => void;
  onQuickLogSession: (subject?: string, topic?: string) => void;
  onNavigate: (page: NavPage) => void;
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
    <div className="space-y-6">
      {/* Weekly Study Planner Card */}
      <section className="rounded-xl bg-[#0D1424] border border-slate-800/80 p-6 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-800/70">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100 inline-flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-cyan-400" aria-hidden="true" />
              Weekly Study Planner
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Schedule focused study blocks across Monday–Sunday and launch them straight into your tracker.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-400">
            <span>
              <strong className="text-slate-100">{completedPlanCount}</strong> /{' '}
              {weeklyPlan.length} done
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>
              <strong className="text-cyan-300">
                {plannedTotalHours.toFixed(1)}h
              </strong>{' '}
              planned
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="font-sans font-medium text-blue-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              {weeklyCompletedHours.toFixed(1)}/{weeklyGoalHours}h goal
            </button>
            {completedPlanCount > 0 && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onClearCompletedPlanItems}
                  className="font-sans font-medium text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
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
                className="block text-[10px] font-medium text-slate-400 mb-1"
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
                className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {WEEKDAY_OPTIONS.map((d) => (
                  <option key={d.key} value={d.key} className="bg-[#0D1424]">
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="planner-subject"
                className="block text-[10px] font-medium text-slate-400 mb-1"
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
                className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {SUBJECT_OPTIONS.map((subj) => (
                  <option key={subj} value={subj} className="bg-[#0D1424]">
                    {subj}
                  </option>
                ))}
                <option
                  value={CUSTOM_SUBJECT_VALUE}
                  className="bg-[#0D1424] text-cyan-300"
                >
                  Other (Custom subject)
                </option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label
                htmlFor="planner-topic"
                className="block text-[10px] font-medium text-slate-400 mb-1"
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
                className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="lg:col-span-1">
              <label
                htmlFor="planner-minutes"
                className="block text-[10px] font-medium text-slate-400 mb-1"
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
                className="w-full h-10 px-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-slate-100 font-mono tabular-nums focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="lg:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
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
                className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {planError && (
            <p role="alert" className="text-xs text-rose-400 font-medium">
              {planError}
            </p>
          )}
        </form>

        {/* Day Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#070B14] border border-slate-800 w-fit">
          <button
            type="button"
            onClick={() => setPlanDayFilter('all')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              planDayFilter === 'all'
                ? 'bg-blue-600/20 text-cyan-300 border border-blue-500/35'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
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
                className={`px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-blue-600/20 text-cyan-300 border border-blue-500/35'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {d.key}
              </button>
            );
          })}
        </div>

        {/* Planned Blocks List */}
        {sortedPlanItems.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-800 rounded-xl">
            <p className="text-sm font-medium text-slate-200">
              {weeklyPlan.length === 0
                ? 'No study blocks planned for this week yet'
                : `No blocks scheduled for ${planDayFilter}`}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Use the form above to schedule targeted blocks across Monday–Sunday.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70 border border-slate-800/70 rounded-xl overflow-hidden bg-[#070B14]/40">
            {sortedPlanItems.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/25 transition-colors"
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
                        ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-400'
                        : 'border-slate-700 hover:border-cyan-400 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono font-semibold text-cyan-300">
                        {item.day}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{
                            backgroundColor: getSubjectColor(item.subject),
                          }}
                          aria-hidden="true"
                        />
                        {item.subject}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {item.plannedMinutes} min
                      </span>
                    </div>

                    <p
                      className={`mt-1 text-sm ${
                        item.completed
                          ? 'line-through text-slate-500'
                          : 'text-slate-100 font-medium'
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
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-700 hover:border-blue-500/60 text-xs font-medium text-blue-400 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Log session
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePlanItem(item.id)}
                    aria-label={`Remove planned block ${item.topic}`}
                    className="p-1.5 rounded-md text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
