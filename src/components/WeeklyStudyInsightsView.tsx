import {
  AlertCircle,
  ArrowRight,
  Clock3,
  PieChart,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useMemo } from 'react';
import {
  calculateWeeklyGoalStats,
  formatDisplayDate,
  getLast7DaysRange,
  getSubjectColor,
} from '../data/sampleStudyData';
import {
  DailyActivityPoint,
  NavigationTarget,
  StudentProfile,
  StudySession,
  SubjectSummary,
} from '../types/study';
import { dedupeStringList } from '../utils/storage';

interface WeeklyStudyInsightsViewProps {
  sessions: StudySession[];
  weeklyActivity: DailyActivityPoint[];
  subjectSummaries: SubjectSummary[];
  weeklyCompletedMinutes: number;
  weeklyGoalHours: number;
  studentProfile: StudentProfile;
  onQuickLogSession: (subject?: string, topic?: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

export function WeeklyStudyInsightsView({
  sessions,
  weeklyActivity,
  subjectSummaries,
  weeklyCompletedMinutes,
  weeklyGoalHours,
  studentProfile,
  onQuickLogSession,
  onNavigate,
}: WeeklyStudyInsightsViewProps) {
  const effectiveGoalHours =
    studentProfile.weeklyStudyGoalHours >= 1
      ? studentProfile.weeklyStudyGoalHours
      : weeklyGoalHours;

  const goalStats = useMemo(
    () => calculateWeeklyGoalStats(weeklyCompletedMinutes, effectiveGoalHours),
    [weeklyCompletedMinutes, effectiveGoalHours]
  );

  const last7Range = useMemo(() => getLast7DaysRange(), []);

  const last7Sessions = useMemo(
    () =>
      sessions.filter(
        (s) => s.date >= last7Range.startISO && s.date <= last7Range.endISO
      ),
    [sessions, last7Range]
  );

  const allTimeMinutes = useMemo(
    () => sessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    [sessions]
  );

  // Subject distribution built strictly from actual saved study records
  const weeklySubjectDistribution = useMemo(() => {
    const grouped = new Map<
      string,
      { minutes: number; sessionCount: number; confidenceSum: number }
    >();

    for (const s of last7Sessions) {
      const subject = s.subject.trim();
      const prev = grouped.get(subject) ?? {
        minutes: 0,
        sessionCount: 0,
        confidenceSum: 0,
      };
      grouped.set(subject, {
        minutes: prev.minutes + s.durationMinutes,
        sessionCount: prev.sessionCount + 1,
        confidenceSum: prev.confidenceSum + s.confidence,
      });
    }

    const totalWeekly = Array.from(grouped.values()).reduce(
      (sum, item) => sum + item.minutes,
      0
    );

    return Array.from(grouped.entries())
      .map(([subject, stats]) => ({
        subject,
        minutes: stats.minutes,
        hours: Number((stats.minutes / 60).toFixed(1)),
        sessionCount: stats.sessionCount,
        avgConfidence: Number(
          (stats.confidenceSum / stats.sessionCount).toFixed(1)
        ),
        sharePct:
          totalWeekly > 0 ? Math.round((stats.minutes / totalWeekly) * 100) : 0,
        colorHex: getSubjectColor(subject),
      }))
      .sort((a, b) => b.minutes - a.minutes);
  }, [last7Sessions]);

  // All-time active subjects distribution (used when user views overall breakdown alongside weekly)
  const activeAllTimeSubjects = useMemo(
    () => subjectSummaries.filter((s) => s.sessionCount > 0),
    [subjectSummaries]
  );

  const topWeeklyMinutes = weeklySubjectDistribution[0]?.minutes ?? 0;
  const mostStudiedWeekly = weeklySubjectDistribution.filter(
    (item) => topWeeklyMinutes > 0 && item.minutes === topWeeklyMinutes
  );

  const topAllTimeMinutes = activeAllTimeSubjects[0]?.totalMinutes ?? 0;
  const mostStudiedAllTime = activeAllTimeSubjects.filter(
    (item) => topAllTimeMinutes > 0 && item.totalMinutes === topAllTimeMinutes
  );

  // Attention list built purely from saved sessions + Student Profile subjects
  const attentionItems = useMemo(() => {
    const items: Array<{
      subject: string;
      reason: string;
      detail: string;
    }> = [];
    const seen = new Set<string>();

    const pushItem = (subject: string, reason: string, detail: string) => {
      const key = subject.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      items.push({ subject, reason, detail });
    };

    // 1. Student Profile subjects with zero logged sessions
    const loggedKeys = new Set(
      sessions.map((s) => s.subject.trim().toLowerCase())
    );
    const profileSubjects = dedupeStringList([
      ...studentProfile.currentSubjects,
      ...studentProfile.improveSubjects,
    ]);
    for (const subj of profileSubjects) {
      if (!loggedKeys.has(subj.toLowerCase())) {
        pushItem(
          subj,
          'No sessions logged yet',
          'Listed in your Student Profile with 0 recorded sessions so far.'
        );
      }
    }

    // 2. Studied subjects inactive for 3+ days
    const stale = subjectSummaries
      .filter(
        (s) => s.daysSinceLastStudied !== null && s.daysSinceLastStudied >= 3
      )
      .sort(
        (a, b) => (b.daysSinceLastStudied ?? 0) - (a.daysSinceLastStudied ?? 0)
      );

    for (const s of stale) {
      pushItem(
        s.subject,
        `${s.daysSinceLastStudied} days since last session`,
        `Last studied on ${formatDisplayDate(s.lastStudiedDate!)} (${s.avgConfidence}/5 avg confidence).`
      );
    }

    // 3. Studied subjects with lower average confidence (<= 3.5)
    const lowConf = activeAllTimeSubjects
      .filter((s) => s.avgConfidence <= 3.5)
      .sort((a, b) => a.avgConfidence - b.avgConfidence);

    for (const s of lowConf) {
      pushItem(
        s.subject,
        `${s.avgConfidence}/5 average confidence`,
        `Logged ${s.totalHours} hrs across ${s.sessionCount} ${
          s.sessionCount === 1 ? 'session' : 'sessions'
        }.`
      );
    }

    return items;
  }, [sessions, studentProfile, subjectSummaries, activeAllTimeSubjects]);

  // Helpful, simple factual insights derived solely from real saved data
  const simpleInsights = useMemo(() => {
    if (sessions.length === 0) {
      return [
        'No saved study sessions exist yet. Log your first study session to see weekly totals, distribution, and factual study patterns.',
      ];
    }

    const notes: string[] = [];

    // 1. Weekly goal comparison
    if (goalStats.isGoalMet) {
      notes.push(
        goalStats.surplusMinutes > 0
          ? `You reached ${goalStats.completedHours.toFixed(1)} hrs in the last 7 days, exceeding your ${goalStats.goalHours}-hour goal by ${goalStats.surplusHours.toFixed(1)} hrs (${goalStats.surplusMinutes} min).`
          : `You matched your ${goalStats.goalHours}-hour weekly study goal (${goalStats.completedHours.toFixed(1)} hrs logged in the last 7 days).`
      );
    } else {
      notes.push(
        `You have completed ${goalStats.completedHours.toFixed(1)} of ${goalStats.goalHours} target hours (${goalStats.progressPct}%) in the last 7 days, with ${goalStats.remainingHours.toFixed(1)} hrs (${goalStats.remainingMinutes} min) remaining.`
      );
    }

    // 2. Peak day in last 7 days
    const peakDay = [...weeklyActivity].sort((a, b) => b.minutes - a.minutes)[0];
    if (peakDay && peakDay.minutes > 0) {
      notes.push(
        `Your busiest day over the past 7 days was ${peakDay.dayFull} (${formatDisplayDate(
          peakDay.date
        )}) with ${peakDay.minutes} minutes across ${peakDay.sessions} ${
          peakDay.sessions === 1 ? 'session' : 'sessions'
        }.`
      );
    }

    // 3. Average session duration across real saved records
    const avgMinutes = Math.round(allTimeMinutes / sessions.length);
    notes.push(
      `Across all ${sessions.length} saved study sessions, your average session length is ${avgMinutes} minutes.`
    );

    // 4. Weekly most-studied subject
    if (mostStudiedWeekly.length === 1) {
      const top = mostStudiedWeekly[0];
      notes.push(
        `${top.subject} accounts for ${top.sharePct}% of your study time in the last 7 days (${top.hours} hrs across ${top.sessionCount} ${
          top.sessionCount === 1 ? 'session' : 'sessions'
        }).`
      );
    } else if (mostStudiedWeekly.length > 1) {
      notes.push(
        `${mostStudiedWeekly
          .map((m) => m.subject)
          .join(' and ')} are tied as your most studied subjects in the last 7 days (${mostStudiedWeekly[0].hours} hrs each).`
      );
    }

    return notes;
  }, [
    sessions,
    goalStats,
    weeklyActivity,
    allTimeMinutes,
    mostStudiedWeekly,
  ]);

  return (
    <div className="space-y-8">
      {/* Top Overview + Goal Comparison */}
      <section className="rounded-2xl liquid-glass-hero p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
              <PieChart className="w-4 h-4" aria-hidden="true" />
              Actual Saved Study Records Only
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Weekly Study Insights
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Summary of your rolling 7-day study window ({formatDisplayDate(last7Range.startISO)} – {formatDisplayDate(last7Range.endISO)}) compared against your active {goalStats.goalHours}-hour weekly study goal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              Weekly Goals
            </button>
            <button
              type="button"
              onClick={() => onQuickLogSession()}
              className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
              Log Study Session
            </button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white/60 border border-white/90 p-4">
            <div className="text-xs text-slate-600">Total Study Time (7d)</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {goalStats.completedHours.toFixed(1)} hrs
            </div>
            <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
              {goalStats.completedMinutes} min · {last7Sessions.length}{' '}
              {last7Sessions.length === 1 ? 'session' : 'sessions'}
            </div>
          </div>

          <div className="rounded-xl bg-white/60 border border-white/90 p-4">
            <div className="text-xs text-slate-600">All-Time Logged</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {(allTimeMinutes / 60).toFixed(1)} hrs
            </div>
            <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
              {sessions.length} saved{' '}
              {sessions.length === 1 ? 'session' : 'sessions'} total
            </div>
          </div>

          <div className="rounded-xl bg-white/60 border border-white/90 p-4">
            <div className="text-xs text-slate-600">Most Studied (7d)</div>
            <div className="mt-1 font-display text-lg font-bold text-slate-900 truncate">
              {mostStudiedWeekly.length === 0
                ? 'None logged (7d)'
                : mostStudiedWeekly.length === 1
                ? mostStudiedWeekly[0].subject
                : `${mostStudiedWeekly.length} subjects tied`}
            </div>
            <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
              {mostStudiedWeekly.length > 0
                ? `${mostStudiedWeekly[0].hours} hrs · ${mostStudiedWeekly[0].sharePct}% of 7d`
                : mostStudiedAllTime.length > 0
                ? `All-time top: ${mostStudiedAllTime[0].subject}`
                : 'Log a session to compare'}
            </div>
          </div>

          <div className="rounded-xl bg-white/60 border border-white/90 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Goal Progress ({goalStats.goalHours}h)</span>
              <span className="font-mono tabular-nums font-semibold text-blue-700">
                {goalStats.progressPct}%
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${goalStats.progressPct}%` }}
              />
            </div>
            <div className="mt-2 text-xs font-mono tabular-nums text-slate-600">
              {goalStats.isGoalMet
                ? 'Weekly goal met'
                : `${goalStats.remainingHours.toFixed(1)} hrs remaining`}
            </div>
          </div>
        </div>
      </section>

      {/* Distribution + Attention Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject-wise Distribution (Rolling 7 Days) */}
        <section className="lg:col-span-7 rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-5">
          <div className="pb-4 border-b border-slate-900/[0.08] flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Subject-Wise Study Distribution (Last 7 Days)
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Proportional breakdown of minutes recorded in the last 7 calendar days.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
              {weeklySubjectDistribution.length}{' '}
              {weeklySubjectDistribution.length === 1 ? 'subject' : 'subjects'}
            </span>
          </div>

          {weeklySubjectDistribution.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-900/15 bg-white/35">
              <p className="text-sm font-medium text-slate-800">
                No study sessions recorded in the last 7 days
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Log a session in Study Tracker to populate weekly subject distribution.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {weeklySubjectDistribution.map((item) => (
                <div key={item.subject} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.colorHex }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-slate-900 truncate">
                        {item.subject}
                      </span>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                      {item.hours} hrs ({item.minutes} min) · {item.sharePct}% ·{' '}
                      {item.avgConfidence}/5 avg
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(3, item.sharePct)}%`,
                        backgroundColor: item.colorHex,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Subjects Needing More Attention */}
        <section className="lg:col-span-5 rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-5">
          <div className="pb-4 border-b border-slate-900/[0.08]">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Subjects Needing More Attention
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Based on unlogged profile subjects, 3+ day study gaps, or lower confidence ratings.
            </p>
          </div>

          {attentionItems.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-xl border border-dashed border-slate-900/15 bg-white/35">
              <p className="text-sm font-medium text-slate-800">
                All active subjects look balanced
              </p>
              <p className="mt-1 text-xs text-slate-600">
                No study gaps of 3+ days or low-confidence averages detected right now.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-900/[0.08] rounded-xl border border-white/90 bg-white/45 overflow-hidden">
              {attentionItems.map((item) => (
                <div
                  key={item.subject}
                  className="p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                      <AlertCircle
                        className="w-3.5 h-3.5 text-amber-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.subject}</span>
                    </div>
                    <div className="text-xs font-medium text-amber-700 pl-5">
                      {item.reason}
                    </div>
                    <p className="text-xs text-slate-600 pl-5 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickLogSession(item.subject)}
                    className="px-2.5 py-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-xs font-medium text-slate-800 shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    Study
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Simple Data-Driven Insights */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-4">
        <div className="pb-3 border-b border-slate-900/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Helpful Weekly Insights
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
          >
            View All Study Records
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-2.5">
          {simpleInsights.map((insight, index) => (
            <li
              key={index}
              className="rounded-xl bg-white/55 border border-white/90 px-4 py-3 text-sm text-slate-800 leading-relaxed"
            >
              {insight}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
