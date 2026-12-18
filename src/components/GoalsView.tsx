import {
  Calendar,
  CheckCircle2,
  Minus,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
  calculateWeeklyGoalStats,
  formatLocalDateISO,
  isValidLocalISODate,
  parseISODateLocal,
} from '../data/sampleStudyData';
import {
  DailyActivityPoint,
  NavigationTarget,
  PersonalLearningGoal,
  StudentProfile,
} from '../types/study';
import { MyLearningGoalsView } from './MyLearningGoalsView';

interface GoalsViewProps {
  weeklyGoalHours: number;
  onChangeWeeklyGoal: (hours: number) => void;
  weeklyCompletedMinutes: number;
  weeklyCompletedHours: number;
  weeklyActivity: DailyActivityPoint[];
  examName: string;
  examDate: string;
  onUpdateExam: (examName: string, examDate: string) => void;
  studentProfile: StudentProfile;
  personalGoals: PersonalLearningGoal[];
  onAddPersonalGoal: (goal: {
    title: string;
    subject: string;
    targetDate: string;
  }) => void;
  onTogglePersonalGoal: (id: string) => void;
  onDeletePersonalGoal: (id: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

const GOAL_PRESETS = [15, 20, 25, 30, 35];

export function GoalsView({
  weeklyGoalHours,
  onChangeWeeklyGoal,
  weeklyCompletedMinutes,
  weeklyActivity,
  examName,
  examDate,
  onUpdateExam,
  studentProfile,
  personalGoals,
  onAddPersonalGoal,
  onTogglePersonalGoal,
  onDeletePersonalGoal,
  onNavigate,
}: GoalsViewProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const goalStats = calculateWeeklyGoalStats(
    weeklyCompletedMinutes,
    weeklyGoalHours
  );
  const completed = goalStats.completedHours;
  const remaining = goalStats.remainingHours;
  const clampedPct = goalStats.progressPct;

  // Circular SVG Ring Math
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  // Dynamic motivational message
  const motivationalCopy = (() => {
    if (goalStats.isGoalMet) {
      const surplus = goalStats.surplusHours;
      return {
        headline: 'Weekly sprint target achieved',
        message:
          surplus > 0
            ? `You surpassed your ${weeklyGoalHours}-hour goal by ${surplus} hrs (${goalStats.surplusMinutes} min). Great consistency — use extra sessions for light spaced repetition.`
            : `You hit your exact ${weeklyGoalHours}-hour (${goalStats.goalTargetMinutes} min) weekly target. Lock in your gains with a calm review block.`,
        tone: 'text-emerald-700',
      };
    }
    if (clampedPct >= 75) {
      return {
        headline: 'Final stretch — finish strong',
        message: `Only ${remaining} hours remain to complete your ${weeklyGoalHours}-hour target. Two focused 60-minute sprints will get you across the line.`,
        tone: 'text-slate-900',
      };
    }
    if (clampedPct >= 40) {
      return {
        headline: 'Steady momentum this week',
        message: `You are ${clampedPct}% through your sprint with ${completed} hours logged. Stay disciplined with daily 90-minute blocks to hit ${weeklyGoalHours} hours.`,
        tone: 'text-slate-800',
      };
    }
    return {
      headline: 'Every focused block counts',
      message: `Start with one 45-minute session today to build rhythm toward your ${weeklyGoalHours}-hour weekly goal.`,
      tone: 'text-slate-800',
    };
  })();

  // Cumulative weekly trajectory data
  let runningTotal = 0;
  const cumulativePoints = weeklyActivity.map((day, idx) => {
    runningTotal = Number((runningTotal + day.hours).toFixed(2));
    const targetPace = Number((((idx + 1) / 7) * weeklyGoalHours).toFixed(2));
    return {
      ...day,
      cumulativeHours: runningTotal,
      targetPace,
    };
  });

  const maxChartY = Math.max(weeklyGoalHours, runningTotal, 10);

  // SVG line chart dimensions (viewBox 640 x 240)
  const chartW = 640;
  const chartH = 220;
  const padL = 44;
  const padR = 20;
  const padT = 16;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const getX = (idx: number) => padL + (idx / 6) * plotW;
  const getY = (val: number) => padT + plotH - (val / maxChartY) * plotH;

  const actualPathD = cumulativePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.cumulativeHours).toFixed(1)}`)
    .join(' ');

  const targetPathD = cumulativePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.targetPace).toFixed(1)}`)
    .join(' ');

  const actualAreaD = `${actualPathD} L ${getX(6).toFixed(1)} ${(padT + plotH).toFixed(
    1
  )} L ${getX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  return (
    <div className="space-y-8">
      {/* Top Split: Circular Progress Ring + Goal Target Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Circular Progress Indicator Card */}
        <div className="lg:col-span-5 rounded-2xl liquid-glass-card p-6 sm:p-8 flex flex-col items-center justify-center text-center">
          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
              <defs>
                <linearGradient id="goalRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#0EA5E9" />
                </linearGradient>
              </defs>
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="rgba(15, 23, 42, 0.08)"
                strokeWidth="14"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="url(#goalRingGrad)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-4xl font-bold text-slate-900 tabular-nums">
                {clampedPct}%
              </span>
              <span className="mt-1 text-xs font-mono tabular-nums text-slate-600">
                {completed.toFixed(1)} / {weeklyGoalHours} hrs
              </span>
            </div>
          </div>

          <div className="mt-6 w-full pt-5 border-t border-slate-900/[0.08] grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-xs text-slate-600">Target</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                {weeklyGoalHours}h
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                {goalStats.goalTargetMinutes} min
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-600">Completed</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                {completed.toFixed(1)}h
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                {goalStats.completedMinutes} min
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-600">Remaining</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                {remaining.toFixed(1)}h
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                {goalStats.remainingMinutes} min
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Target Configuration + Motivational Progress Message */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          {/* Weekly Target Controller */}
          <div className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600" aria-hidden="true" />
                  Weekly Target in Hours
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Calibrate your weekly study sprint commitment to match exam load.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 liquid-glass-segment rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => onChangeWeeklyGoal(Math.max(5, weeklyGoalHours - 1))}
                  aria-label="Decrease weekly goal by 1 hour"
                  className="p-2 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-white/80 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 font-mono text-lg font-semibold text-slate-900 tabular-nums min-w-[68px] text-center">
                  {weeklyGoalHours} hrs
                </span>
                <button
                  type="button"
                  onClick={() => onChangeWeeklyGoal(Math.min(60, weeklyGoalHours + 1))}
                  aria-label="Increase weekly goal by 1 hour"
                  className="p-2 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-white/80 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Range Slider */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                <label htmlFor="weekly-goal-slider">Adjust target hours</label>
                <span className="font-mono tabular-nums text-slate-800 font-medium">
                  {(weeklyGoalHours / 7).toFixed(1)} hrs / day average
                </span>
              </div>
              <input
                id="weekly-goal-slider"
                type="range"
                min={5}
                max={60}
                step={1}
                value={weeklyGoalHours}
                onChange={(e) => onChangeWeeklyGoal(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-mono tabular-nums text-slate-500">
                <span>5h</span>
                <span>20h</span>
                <span>40h</span>
                <span>60h</span>
              </div>
            </div>

            {/* Preset Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-900/[0.08]">
              <span className="text-xs text-slate-600 mr-1">Quick presets:</span>
              {GOAL_PRESETS.map((preset) => {
                const active = weeklyGoalHours === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeWeeklyGoal(preset)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-white/95 border border-white text-slate-900 font-semibold shadow-[0_2px_8px_-2px_rgba(15,23,42,0.12)]'
                        : 'liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    {preset} hrs
                  </button>
                );
              })}
            </div>
          </div>

          {/* Motivational Progress Message Card */}
          <div className="rounded-2xl liquid-glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className={`inline-flex items-center gap-2 text-xs font-semibold ${motivationalCopy.tone}`}>
                {goalStats.isGoalMet ? (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4 text-blue-600" aria-hidden="true" />
                )}
                {motivationalCopy.headline}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {motivationalCopy.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="px-4 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Log Session
            </button>
          </div>
        </div>
      </section>

      {/* Weekly Cumulative Progress Chart */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 inline-flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" aria-hidden="true" />
              Weekly Progress Trajectory
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Cumulative study hours over the last 7 days vs ideal daily pace line ({weeklyGoalHours}h target)
            </p>
          </div>

          <div className="flex items-center gap-5 text-xs text-slate-700">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-blue-600 inline-block" aria-hidden="true" />
              Actual cumulative
            </span>
            <span className="inline-flex items-center gap-2 text-slate-600">
              <span
                className="w-3 border-t border-dashed border-slate-500 inline-block"
                aria-hidden="true"
              />
              Target pace
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full min-w-[500px] h-56 overflow-visible"
            role="img"
            aria-label="Weekly cumulative study progress chart"
          >
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#0EA5E9" />
              </linearGradient>
            </defs>

            {/* Y-axis horizontal gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const val = Number((maxChartY * frac).toFixed(0));
              const y = getY(maxChartY * frac);
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={y}
                    y2={y}
                    stroke="rgba(15, 23, 42, 0.08)"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#64748B"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {val}h
                  </text>
                </g>
              );
            })}

            {/* Target Pace Dashed Line */}
            <path
              d={targetPathD}
              fill="none"
              stroke="#64748B"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="5 5"
            />

            {/* Actual Area Fill */}
            <path d={actualAreaD} fill="url(#areaGrad)" />

            {/* Actual Cumulative Line */}
            <path
              d={actualPathD}
              fill="none"
              stroke="url(#lineGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data Points & X-axis labels */}
            {cumulativePoints.map((pt, idx) => {
              const cx = getX(idx);
              const cy = getY(pt.cumulativeHours);
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={pt.date}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 6 : 4}
                    fill={pt.isToday ? '#0EA5E9' : '#2563EB'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={chartH - 8}
                    textAnchor="middle"
                    fill={pt.isToday ? '#0F172A' : '#64748B'}
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={pt.isToday ? 600 : 400}
                  >
                    {pt.dayShort}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive Point Readout Footer */}
        <div className="mt-3 pt-3 border-t border-slate-900/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-mono tabular-nums">
          {hoveredIdx !== null ? (
            <>
              <span>
                {cumulativePoints[hoveredIdx].dayFull}:{' '}
                <strong className="text-slate-900">
                  +{cumulativePoints[hoveredIdx].hours.toFixed(1)}h
                </strong>{' '}
                logged that day
              </span>
              <span>
                Cumulative:{' '}
                <strong className="text-slate-950">
                  {cumulativePoints[hoveredIdx].cumulativeHours.toFixed(1)}h
                </strong>{' '}
                vs {cumulativePoints[hoveredIdx].targetPace.toFixed(1)}h target pace
              </span>
            </>
          ) : (
            <>
              <span>Hover any day marker to inspect cumulative sprint pace</span>
              <span>
                Current week total:{' '}
                <strong className="text-slate-900">{completed.toFixed(1)} hrs</strong>
              </span>
            </>
          )}
        </div>
      </section>

      {/* Exam Countdown (Persisted User Preference) */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7">
        {(() => {
          const today = new Date();
          const todayMidnight = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
          ).getTime();
          const daysUntilExam =
            examDate && isValidLocalISODate(examDate)
              ? Math.round(
                  (parseISODateLocal(examDate).getTime() - todayMidnight) /
                    (1000 * 60 * 60 * 24)
                )
              : null;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-1.5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Calendar className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  Exam Countdown
                </span>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {examName.trim() || 'Upcoming Exam Target'}
                </h3>
                <p className="text-sm text-slate-600">
                  {daysUntilExam === null
                    ? 'Set an exam date to track remaining preparation days.'
                    : daysUntilExam > 0
                    ? `${daysUntilExam} ${
                        daysUntilExam === 1 ? 'day' : 'days'
                      } remaining — keep steady weekly sprints.`
                    : daysUntilExam === 0
                    ? 'Exam day is today. Stay calm and trust your preparation.'
                    : `Exam date passed ${Math.abs(daysUntilExam)} ${
                        Math.abs(daysUntilExam) === 1 ? 'day' : 'days'
                      } ago. Update your next milestone.`}
                </p>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="exam-title-input"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Exam Name
                  </label>
                  <input
                    id="exam-title-input"
                    type="text"
                    value={examName}
                    onChange={(e) => onUpdateExam(e.target.value, examDate)}
                    placeholder="e.g., Operating Systems Final"
                    className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="exam-date-input"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Exam Date
                  </label>
                  <input
                    id="exam-date-input"
                    type="date"
                    min={formatLocalDateISO(new Date(today.getFullYear() - 1, 0, 1))}
                    value={examDate}
                    onChange={(e) => onUpdateExam(examName, e.target.value)}
                    className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                  />
                </div>
              </div>

              <div className="lg:col-span-2 lg:text-right flex flex-col lg:items-end gap-1.5">
                <div className="text-xs text-slate-600">Countdown</div>
                <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                  {daysUntilExam === null
                    ? '—'
                    : daysUntilExam >= 0
                    ? `${daysUntilExam}d`
                    : 'Done'}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('exams')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                >
                  All exams &rarr;
                </button>
              </div>
            </div>
          );
        })()}
      </section>

      {/* My Learning Goals Section (Direct Single-Page View) */}
      <MyLearningGoalsView
        studentProfile={studentProfile}
        weeklyGoalHours={weeklyGoalHours}
        weeklyCompletedMinutes={weeklyCompletedMinutes}
        personalGoals={personalGoals}
        onAddPersonalGoal={onAddPersonalGoal}
        onTogglePersonalGoal={onTogglePersonalGoal}
        onDeletePersonalGoal={onDeletePersonalGoal}
        onNavigate={onNavigate}
        onSwitchToWeeklyGoals={() =>
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      />
    </div>
  );
}
