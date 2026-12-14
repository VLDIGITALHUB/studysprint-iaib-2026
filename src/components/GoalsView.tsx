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
import { formatLocalDateISO, parseISODateLocal } from '../data/sampleStudyData';
import { DailyActivityPoint, NavPage } from '../types/study';

interface GoalsViewProps {
  weeklyGoalHours: number;
  onChangeWeeklyGoal: (hours: number) => void;
  weeklyCompletedHours: number;
  weeklyActivity: DailyActivityPoint[];
  examName: string;
  examDate: string;
  onUpdateExam: (examName: string, examDate: string) => void;
  onNavigate: (page: NavPage) => void;
}

const GOAL_PRESETS = [15, 20, 25, 30, 35];

export function GoalsView({
  weeklyGoalHours,
  onChangeWeeklyGoal,
  weeklyCompletedHours,
  weeklyActivity,
  examName,
  examDate,
  onUpdateExam,
  onNavigate,
}: GoalsViewProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const completed = Number(weeklyCompletedHours.toFixed(1));
  const remaining = Math.max(0, Number((weeklyGoalHours - completed).toFixed(1)));
  const rawPct = (completed / Math.max(1, weeklyGoalHours)) * 100;
  const clampedPct = Math.min(100, Math.round(rawPct));

  // Circular SVG Ring Math
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  // Dynamic motivational message
  const motivationalCopy = (() => {
    if (completed >= weeklyGoalHours) {
      const surplus = Number((completed - weeklyGoalHours).toFixed(1));
      return {
        headline: 'Weekly sprint target achieved',
        message:
          surplus > 0
            ? `You surpassed your ${weeklyGoalHours}-hour goal by ${surplus} hours. Great consistency — use extra sessions for light spaced repetition.`
            : `You hit your exact ${weeklyGoalHours}-hour weekly target. Lock in your gains with a calm review block.`,
        tone: 'text-emerald-400',
      };
    }
    if (clampedPct >= 75) {
      return {
        headline: 'Final stretch — finish strong',
        message: `Only ${remaining} hours remain to complete your ${weeklyGoalHours}-hour target. Two focused 60-minute sprints will get you across the line.`,
        tone: 'text-cyan-400',
      };
    }
    if (clampedPct >= 40) {
      return {
        headline: 'Steady momentum this week',
        message: `You are ${clampedPct}% through your sprint with ${completed} hours logged. Stay disciplined with daily 90-minute blocks to hit ${weeklyGoalHours} hours.`,
        tone: 'text-blue-400',
      };
    }
    return {
      headline: 'Every focused block counts',
      message: `Start with one 45-minute session today to build rhythm toward your ${weeklyGoalHours}-hour weekly goal.`,
      tone: 'text-violet-400',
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
        <div className="lg:col-span-5 rounded-xl bg-[#0D1424] border border-slate-800/80 p-6 sm:p-8 flex flex-col items-center justify-center text-center">
          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
              <defs>
                <linearGradient id="goalRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="55%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="#1E293B"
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
              <span className="font-display text-4xl font-bold text-slate-50 tabular-nums">
                {clampedPct}%
              </span>
              <span className="mt-1 text-xs font-mono tabular-nums text-slate-400">
                {completed.toFixed(1)} / {weeklyGoalHours} hrs
              </span>
            </div>
          </div>

          <div className="mt-6 w-full pt-5 border-t border-slate-800/70 grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-xs text-slate-400">Target</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
                {weeklyGoalHours}h
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Completed</div>
              <div className="mt-1 font-mono text-base font-semibold text-cyan-300 tabular-nums">
                {completed.toFixed(1)}h
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Remaining</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
                {remaining.toFixed(1)}h
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Target Configuration + Motivational Progress Message */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          {/* Weekly Target Controller */}
          <div className="rounded-xl bg-[#0D1424] border border-slate-800/80 p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-100 inline-flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-400" aria-hidden="true" />
                  Weekly Target in Hours
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Calibrate your weekly study sprint commitment to match exam load.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 bg-[#070B14] border border-slate-800 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => onChangeWeeklyGoal(Math.max(5, weeklyGoalHours - 1))}
                  aria-label="Decrease weekly goal by 1 hour"
                  className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 font-mono text-lg font-semibold text-slate-50 tabular-nums min-w-[68px] text-center">
                  {weeklyGoalHours} hrs
                </span>
                <button
                  type="button"
                  onClick={() => onChangeWeeklyGoal(Math.min(60, weeklyGoalHours + 1))}
                  aria-label="Increase weekly goal by 1 hour"
                  className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Range Slider */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <label htmlFor="weekly-goal-slider">Adjust target hours</label>
                <span className="font-mono tabular-nums text-slate-300">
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
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-mono tabular-nums text-slate-500">
                <span>5h</span>
                <span>20h</span>
                <span>40h</span>
                <span>60h</span>
              </div>
            </div>

            {/* Preset Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/70">
              <span className="text-xs text-slate-400 mr-1">Quick presets:</span>
              {GOAL_PRESETS.map((preset) => {
                const active = weeklyGoalHours === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeWeeklyGoal(preset)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600/20 border border-blue-500/50 text-cyan-300'
                        : 'bg-[#070B14] border border-slate-800 text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {preset} hrs
                  </button>
                );
              })}
            </div>
          </div>

          {/* Motivational Progress Message Card */}
          <div className="rounded-xl bg-[#0D1424] border border-slate-800/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className={`inline-flex items-center gap-2 text-xs font-semibold ${motivationalCopy.tone}`}>
                {completed >= weeklyGoalHours ? (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                )}
                {motivationalCopy.headline}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {motivationalCopy.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Log Session
            </button>
          </div>
        </div>
      </section>

      {/* Weekly Cumulative Progress Chart */}
      <section className="rounded-xl bg-[#0D1424] border border-slate-800/80 p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-100 inline-flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              Weekly Progress Trajectory
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Cumulative study hours completed vs ideal daily pace line ({weeklyGoalHours}h target)
            </p>
          </div>

          <div className="flex items-center gap-5 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-cyan-400 inline-block" aria-hidden="true" />
              Actual cumulative
            </span>
            <span className="inline-flex items-center gap-2 text-slate-400">
              <span
                className="w-3 border-t border-dashed border-violet-400 inline-block"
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
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="60%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#22D3EE" />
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
                    stroke="#1E293B"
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
              stroke="#8B5CF6"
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
                    fill={pt.isToday ? '#22D3EE' : '#3B82F6'}
                    stroke="#070B14"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={chartH - 8}
                    textAnchor="middle"
                    fill={pt.isToday ? '#22D3EE' : '#94A3B8'}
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
        <div className="mt-3 pt-3 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono tabular-nums">
          {hoveredIdx !== null ? (
            <>
              <span>
                {cumulativePoints[hoveredIdx].dayFull}:{' '}
                <strong className="text-slate-100">
                  +{cumulativePoints[hoveredIdx].hours.toFixed(1)}h
                </strong>{' '}
                logged that day
              </span>
              <span>
                Cumulative:{' '}
                <strong className="text-cyan-300">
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
                <strong className="text-slate-100">{completed.toFixed(1)} hrs</strong>
              </span>
            </>
          )}
        </div>
      </section>

      {/* Exam Countdown (Persisted User Preference) */}
      <section className="rounded-xl bg-[#0D1424] border border-slate-800/80 p-6 sm:p-7">
        {(() => {
          const today = new Date();
          const todayMidnight = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
          ).getTime();
          const daysUntilExam = examDate
            ? Math.round(
                (parseISODateLocal(examDate).getTime() - todayMidnight) /
                  (1000 * 60 * 60 * 24)
              )
            : null;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-1.5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-violet-400">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  Exam Countdown
                </span>
                <h3 className="font-display text-lg font-semibold text-slate-100">
                  {examName.trim() || 'Upcoming Exam Target'}
                </h3>
                <p className="text-sm text-slate-400">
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
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Exam Name
                  </label>
                  <input
                    id="exam-title-input"
                    type="text"
                    value={examName}
                    onChange={(e) => onUpdateExam(e.target.value, examDate)}
                    placeholder="e.g., Operating Systems Final"
                    className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="exam-date-input"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Exam Date
                  </label>
                  <input
                    id="exam-date-input"
                    type="date"
                    min={formatLocalDateISO(new Date(today.getFullYear() - 1, 0, 1))}
                    value={examDate}
                    onChange={(e) => onUpdateExam(examName, e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-slate-100 font-mono tabular-nums focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="lg:col-span-2 lg:text-right">
                <div className="text-xs text-slate-400">Countdown</div>
                <div className="mt-1 font-display text-3xl font-bold text-cyan-300 tabular-nums">
                  {daysUntilExam === null
                    ? '—'
                    : daysUntilExam >= 0
                    ? `${daysUntilExam}d`
                    : 'Done'}
                </div>
              </div>
            </div>
          );
        })()}
      </section>
    </div>
  );
}
