import {
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Lock,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildMonthlyActivityCalendar,
  buildStreakSummary,
  evaluateAchievements,
  formatDisplayDate,
  formatLocalDateISO,
} from '../data/sampleStudyData';
import { NavigationTarget, StudySession } from '../types/study';

interface AchievementsViewProps {
  sessions: StudySession[];
  weeklyGoalHours: number;
  onNavigate: (page: NavigationTarget) => void;
}

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function AchievementsView({
  sessions,
  weeklyGoalHours,
  onNavigate,
}: AchievementsViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatLocalDateISO(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateISO, setSelectedDateISO] = useState<string>(todayISO);
  const [achievementFilter, setAchievementFilter] = useState<
    'all' | 'unlocked' | 'locked'
  >('all');

  const streakSummary = useMemo(
    () => buildStreakSummary(sessions, today),
    [sessions, today]
  );

  const achievements = useMemo(
    () => evaluateAchievements(sessions, weeklyGoalHours, today),
    [sessions, weeklyGoalHours, today]
  );

  const calendarCells = useMemo(
    () => buildMonthlyActivityCalendar(sessions, viewYear, viewMonth, today),
    [sessions, viewYear, viewMonth, today]
  );

  const selectedDayInfo = useMemo(
    () => calendarCells.find((cell) => cell.date === selectedDateISO) ?? null,
    [calendarCells, selectedDateISO]
  );

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const filteredAchievements = useMemo(() => {
    if (achievementFilter === 'unlocked') {
      return achievements.filter((a) => a.unlocked);
    }
    if (achievementFilter === 'locked') {
      return achievements.filter((a) => !a.unlocked);
    }
    return achievements;
  }, [achievements, achievementFilter]);

  const activeDaysInViewedMonth = useMemo(
    () =>
      calendarCells.filter((c) => c.inCurrentMonth && c.hasActivity).length,
    [calendarCells]
  );

  const viewedMonthLabel = useMemo(
    () =>
      new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    [viewYear, viewMonth]
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleResetToCurrentMonth = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDateISO(todayISO);
  };

  return (
    <div className="space-y-8">
      {/* Study Streak KPI Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-amber-700">
            <span>Current Streak</span>
            <Flame className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {streakSummary.currentStreak}{' '}
            <span className="text-base font-medium text-slate-600">
              {streakSummary.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Consecutive active study days
          </p>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-blue-700">
            <span>Longest Streak</span>
            <Trophy className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {streakSummary.longestStreak}{' '}
            <span className="text-base font-medium text-slate-600">
              {streakSummary.longestStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Personal consecutive-day record
          </p>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-emerald-700">
            <span>Total Active Days</span>
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {streakSummary.totalActiveDays}
          </div>
          <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
            {(streakSummary.totalValidMinutes / 60).toFixed(1)} hrs across{' '}
            {streakSummary.totalValidSessions} logs
          </p>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700">
            <span>Achievements</span>
            <Award className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {unlockedCount} / {achievements.length}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Earned strictly from saved records
          </p>
        </div>
      </section>

      {/* Monthly Study Activity Calendar */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Monthly Study Activity Calendar
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Each highlighted day reflects at least one valid saved study
              session ({activeDaysInViewedMonth} active{' '}
              {activeDaysInViewedMonth === 1 ? 'day' : 'days'} in{' '}
              {viewedMonthLabel}).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="p-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-slate-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="min-w-[140px] text-center text-sm font-semibold text-slate-900">
              {viewedMonthLabel}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="p-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-slate-700 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {(viewYear !== today.getFullYear() ||
              viewMonth !== today.getMonth()) && (
              <button
                type="button"
                onClick={handleResetToCurrentMonth}
                className="px-3 py-1.5 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-medium text-blue-600 cursor-pointer"
              >
                Today
              </button>
            )}
          </div>
        </div>

        {/* Mon-Sun Grid */}
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-2 text-center">
            {WEEKDAY_HEADERS.map((day) => (
              <div
                key={day}
                className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((cell) => {
              const isSelected = selectedDateISO === cell.date;
              const intensityClass = cell.isFuture
                ? 'bg-slate-100/40 text-slate-400 border-slate-200/40'
                : !cell.hasActivity
                ? cell.inCurrentMonth
                  ? 'bg-white/55 text-slate-700 border-white/80 hover:bg-white/85'
                  : 'bg-white/25 text-slate-400 border-white/40'
                : cell.totalMinutes >= 120
                ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                : cell.totalMinutes >= 60
                ? 'bg-blue-500/85 text-white border-blue-400'
                : 'bg-sky-100/95 text-blue-900 border-sky-300/90';

              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDateISO(cell.date)}
                  aria-label={`${formatDisplayDate(cell.date)}: ${
                    cell.isFuture
                      ? 'Future date'
                      : `${cell.totalMinutes} minutes across ${cell.sessionCount} sessions`
                  }`}
                  className={`relative rounded-xl border p-2 sm:p-2.5 min-h-[54px] flex flex-col justify-between text-left transition-all cursor-pointer ${intensityClass} ${
                    cell.isToday ? 'ring-2 ring-slate-900/60' : ''
                  } ${isSelected ? 'ring-2 ring-blue-600 ring-offset-1' : ''}`}
                >
                  <span className="text-xs font-mono font-semibold tabular-nums">
                    {cell.dayOfMonth}
                  </span>
                  {!cell.isFuture && cell.hasActivity && (
                    <span className="text-[10px] font-mono tabular-nums leading-none opacity-95 truncate">
                      {(cell.totalMinutes / 60).toFixed(1)}h
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Calendar Legend & Selected Day Readout */}
        <div className="pt-4 border-t border-slate-900/[0.08] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="text-slate-700">
            {selectedDayInfo ? (
              selectedDayInfo.isFuture ? (
                <span>
                  <strong className="text-slate-900">
                    {formatDisplayDate(selectedDayInfo.date)}
                  </strong>{' '}
                  — Future dates are excluded from streaks and active counts.
                </span>
              ) : selectedDayInfo.hasActivity ? (
                <span>
                  <strong className="text-slate-900">
                    {formatDisplayDate(selectedDayInfo.date)}:
                  </strong>{' '}
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {(selectedDayInfo.totalMinutes / 60).toFixed(1)} hrs (
                    {selectedDayInfo.totalMinutes} min)
                  </span>{' '}
                  across {selectedDayInfo.sessionCount}{' '}
                  {selectedDayInfo.sessionCount === 1 ? 'session' : 'sessions'}
                </span>
              ) : (
                <span>
                  <strong className="text-slate-900">
                    {formatDisplayDate(selectedDayInfo.date)}:
                  </strong>{' '}
                  No study activity logged.
                </span>
              )
            ) : null}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-xs bg-white/75 border border-slate-300" />
              0m
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-xs bg-sky-100 border border-sky-300" />
              &lt;1h
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-xs bg-blue-500" />
              1–2h
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-xs bg-blue-600" />
              2h+
            </span>
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Milestone Achievements
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Badges unlock automatically when your saved study data satisfies
              each criterion.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 liquid-glass-segment rounded-xl p-1">
            {(
              [
                { id: 'all', label: `All (${achievements.length})` },
                { id: 'unlocked', label: `Unlocked (${unlockedCount})` },
                {
                  id: 'locked',
                  label: `Locked (${achievements.length - unlockedCount})`,
                },
              ] as const
            ).map((tab) => {
              const active = achievementFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAchievementFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAchievements.map((ach) => (
            <article
              key={ach.id}
              className={`rounded-2xl liquid-glass-card p-5 flex flex-col justify-between gap-4 ${
                ach.unlocked
                  ? 'border-emerald-300/90 bg-emerald-50/25'
                  : 'opacity-90'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      ach.unlocked
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-200/80 text-slate-500'
                    }`}
                  >
                    {ach.unlocked ? (
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Lock className="w-4 h-4" aria-hidden="true" />
                    )}
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${
                      ach.unlocked
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {ach.unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {ach.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {ach.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-900/[0.08]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">{ach.criteriaLabel}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {ach.progressText}
                  </span>
                </div>
                <div
                  className="h-1.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={ach.progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${ach.title} progress`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      ach.unlocked ? 'bg-emerald-600' : 'bg-blue-600'
                    }`}
                    style={{ width: `${ach.progressPct}%` }}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        {sessions.length === 0 && (
          <div className="rounded-2xl liquid-glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-700">
              No study sessions recorded yet. Log your first focused session to
              start your streak and unlock your first badge.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Log First Session
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
