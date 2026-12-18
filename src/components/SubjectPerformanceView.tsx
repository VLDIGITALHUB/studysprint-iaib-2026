import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Clock3,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useMemo } from 'react';
import {
  formatDisplayDate,
  getSubjectColor,
} from '../data/sampleStudyData';
import { NavigationTarget, StudentProfile, StudySession } from '../types/study';
import { dedupeStringList } from '../utils/storage';

interface SubjectPerformanceViewProps {
  studentProfile: StudentProfile;
  sessions: StudySession[];
  onQuickLogSession: (subject?: string, topic?: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

interface ConfidenceTrendResult {
  status: 'improving' | 'steady' | 'declining' | 'insufficient';
  label: string;
  detail: string;
}

function computeConfidenceTrend(
  chronologicalSessions: StudySession[]
): ConfidenceTrendResult {
  if (chronologicalSessions.length < 2) {
    return {
      status: 'insufficient',
      label: 'Insufficient data',
      detail: 'Need at least 2 logged sessions to observe a trend.',
    };
  }

  const splitIndex = Math.floor(chronologicalSessions.length / 2);
  const earlier = chronologicalSessions.slice(0, splitIndex);
  const recent = chronologicalSessions.slice(splitIndex);

  const earlierAvg =
    earlier.reduce((sum, item) => sum + item.confidence, 0) / earlier.length;
  const recentAvg =
    recent.reduce((sum, item) => sum + item.confidence, 0) / recent.length;
  const delta = Number((recentAvg - earlierAvg).toFixed(1));

  if (delta >= 0.3) {
    return {
      status: 'improving',
      label: `Improving (+${delta.toFixed(1)})`,
      detail: `Earlier avg ${earlierAvg.toFixed(1)}/5 → recent avg ${recentAvg.toFixed(1)}/5`,
    };
  }

  if (delta <= -0.3) {
    return {
      status: 'declining',
      label: `Declining (${delta.toFixed(1)})`,
      detail: `Earlier avg ${earlierAvg.toFixed(1)}/5 → recent avg ${recentAvg.toFixed(1)}/5`,
    };
  }

  return {
    status: 'steady',
    label: 'Steady',
    detail: `Earlier avg ${earlierAvg.toFixed(1)}/5 → recent avg ${recentAvg.toFixed(1)}/5`,
  };
}

interface SubjectMetricRow {
  subject: string;
  totalMinutes: number;
  totalHours: number;
  sessionCount: number;
  avgConfidence: number | null;
  lastStudiedDate: string | null;
  isStrong: boolean;
  isImprove: boolean;
  trend: ConfidenceTrendResult;
  colorHex: string;
}

export function SubjectPerformanceView({
  studentProfile,
  sessions,
  onQuickLogSession,
  onNavigate,
}: SubjectPerformanceViewProps) {
  const strongSet = useMemo(
    () => new Set(studentProfile.strongSubjects.map((s) => s.toLowerCase())),
    [studentProfile.strongSubjects]
  );

  const improveSet = useMemo(
    () => new Set(studentProfile.improveSubjects.map((s) => s.toLowerCase())),
    [studentProfile.improveSubjects]
  );

  const sessionsBySubject = useMemo(() => {
    const map = new Map<string, StudySession[]>();
    for (const session of sessions) {
      const key = session.subject.trim().toLowerCase();
      const existing = map.get(key) ?? [];
      existing.push(session);
      map.set(key, existing);
    }
    for (const [key, list] of map.entries()) {
      list.sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        return a.createdAt - b.createdAt;
      });
      map.set(key, list);
    }
    return map;
  }, [sessions]);

  const buildRow = (subject: string): SubjectMetricRow => {
    const matched = sessionsBySubject.get(subject.trim().toLowerCase()) ?? [];
    const totalMinutes = matched.reduce((acc, s) => acc + s.durationMinutes, 0);
    const totalHours = Number((totalMinutes / 60).toFixed(1));
    const avgConfidence =
      matched.length > 0
        ? Number(
            (
              matched.reduce((acc, s) => acc + s.confidence, 0) /
              matched.length
            ).toFixed(1)
          )
        : null;
    const lastStudiedDate =
      matched.length > 0 ? matched[matched.length - 1].date : null;

    return {
      subject,
      totalMinutes,
      totalHours,
      sessionCount: matched.length,
      avgConfidence,
      lastStudiedDate,
      isStrong: strongSet.has(subject.trim().toLowerCase()),
      isImprove: improveSet.has(subject.trim().toLowerCase()),
      trend: computeConfidenceTrend(matched),
      colorHex: getSubjectColor(subject),
    };
  };

  const profileSubjectList = useMemo(
    () =>
      dedupeStringList([
        ...studentProfile.currentSubjects,
        ...studentProfile.strongSubjects,
        ...studentProfile.improveSubjects,
      ]),
    [
      studentProfile.currentSubjects,
      studentProfile.strongSubjects,
      studentProfile.improveSubjects,
    ]
  );

  const profileRows = useMemo(
    () =>
      profileSubjectList
        .map(buildRow)
        .sort((a, b) => b.totalMinutes - a.totalMinutes),
    [profileSubjectList, sessionsBySubject, strongSet, improveSet]
  );

  const strongRows = useMemo(
    () => studentProfile.strongSubjects.map(buildRow),
    [studentProfile.strongSubjects, sessionsBySubject, strongSet, improveSet]
  );

  const improveRows = useMemo(
    () => studentProfile.improveSubjects.map(buildRow),
    [studentProfile.improveSubjects, sessionsBySubject, strongSet, improveSet]
  );

  // Also detect any logged subjects outside the Student Profile list so no real session data is hidden
  const additionalLoggedRows = useMemo(() => {
    const profileKeySet = new Set(profileSubjectList.map((s) => s.toLowerCase()));
    const extraNames: string[] = [];
    const seen = new Set<string>();
    for (const s of sessions) {
      const trimmed = s.subject.trim();
      const key = trimmed.toLowerCase();
      if (!profileKeySet.has(key) && !seen.has(key)) {
        seen.add(key);
        extraNames.push(trimmed);
      }
    }
    return extraNames
      .map(buildRow)
      .sort((a, b) => b.totalMinutes - a.totalMinutes);
  }, [profileSubjectList, sessions, sessionsBySubject, strongSet, improveSet]);

  const totalProfileMinutes = profileRows.reduce(
    (acc, r) => acc + r.totalMinutes,
    0
  );

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="rounded-2xl liquid-glass-hero p-6 sm:p-8 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
            <BarChart3 className="w-4 h-4" aria-hidden="true" />
            Real Study Records + Student Profile
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Subject Performance
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {studentProfile.gradeLevel
              ? `${studentProfile.gradeLevel} · `
              : ''}
            Study time and confidence trends are computed exclusively from your saved study sessions. Unlogged subjects show zero hours and no fabricated scores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            Edit Profile Subjects
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onQuickLogSession(profileSubjectList[0])}
            className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
            Log Study Session
          </button>
        </div>
      </section>

      {/* Strong vs Needs Improvement Summary from Student Profile */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl liquid-glass-card p-6 space-y-4">
          <div className="pb-3 border-b border-slate-900/[0.08] flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Strong Subjects
              </h3>
              <p className="text-xs text-slate-600">
                Marked as strong in Student Profile
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-emerald-700 font-semibold">
              {strongRows.length} selected
            </span>
          </div>

          {strongRows.length === 0 ? (
            <p className="text-xs text-slate-600 py-4">
              No strong subjects selected in Student Profile yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-900/[0.08]">
              {strongRows.map((row) => (
                <div
                  key={row.subject}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {row.subject}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 font-mono tabular-nums">
                      {row.totalHours} hrs · {row.sessionCount}{' '}
                      {row.sessionCount === 1 ? 'session' : 'sessions'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono tabular-nums font-semibold text-slate-900">
                      {row.avgConfidence !== null
                        ? `${row.avgConfidence}/5 avg`
                        : '—'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Confidence
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl liquid-glass-card p-6 space-y-4">
          <div className="pb-3 border-b border-slate-900/[0.08] flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Subjects Needing Improvement
              </h3>
              <p className="text-xs text-slate-600">
                Prioritized in Student Profile for extra focus
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-amber-700 font-semibold">
              {improveRows.length} selected
            </span>
          </div>

          {improveRows.length === 0 ? (
            <p className="text-xs text-slate-600 py-4">
              No subjects marked for improvement in Student Profile yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-900/[0.08]">
              {improveRows.map((row) => (
                <div
                  key={row.subject}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {row.subject}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 font-mono tabular-nums">
                      {row.totalHours} hrs · {row.sessionCount}{' '}
                      {row.sessionCount === 1 ? 'session' : 'sessions'}
                      {row.avgConfidence !== null
                        ? ` · ${row.avgConfidence}/5 avg`
                        : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickLogSession(row.subject)}
                    className="px-3 py-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-xs font-medium text-slate-800 shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    Log Focus
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Profile Subjects Performance & Real Confidence Trends */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-5">
        <div className="pb-4 border-b border-slate-900/[0.08] flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Profile Subjects Study Breakdown & Confidence Trends
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Confidence trends compare the earlier half vs recent half of chronological saved sessions (requires at least 2 sessions).
            </p>
          </div>
          {profileRows.length > 0 && (
            <span className="text-xs font-mono tabular-nums text-slate-600">
              {(totalProfileMinutes / 60).toFixed(1)} hrs logged across{' '}
              {profileRows.length}{' '}
              {profileRows.length === 1 ? 'subject' : 'subjects'}
            </span>
          )}
        </div>

        {profileRows.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-900/15 bg-white/35 space-y-3">
            <BookOpen className="w-7 h-7 text-slate-400 mx-auto" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-slate-800">
                No subjects configured in Student Profile yet
              </p>
              <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">
                Choose the subjects you are currently studying in Student Profile to monitor per-subject hours, strong/focus tags, and real confidence trends here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              Open Student Profile
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-900/[0.08] rounded-xl border border-white/90 bg-white/45 backdrop-blur-md overflow-hidden">
            {profileRows.map((row) => (
              <div
                key={row.subject}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-white/60 transition-colors"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: row.colorHex }}
                      aria-hidden="true"
                    />
                    <h4 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                      {row.subject}
                    </h4>
                    {row.isStrong && (
                      <span className="text-[11px] font-semibold text-emerald-700">
                        · Strong subject
                      </span>
                    )}
                    {row.isImprove && (
                      <span className="text-[11px] font-semibold text-amber-700">
                        · Needs improvement
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 pl-5">
                    <span className="font-mono tabular-nums font-medium text-slate-800">
                      {row.totalHours} hrs ({row.totalMinutes} min)
                    </span>
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      {row.sessionCount}{' '}
                      {row.sessionCount === 1 ? 'session' : 'sessions'}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      Avg confidence:{' '}
                      {row.avgConfidence !== null
                        ? `${row.avgConfidence}/5`
                        : '—'}
                    </span>
                    {row.lastStudiedDate && (
                      <>
                        <span className="text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span>
                          Last logged {formatDisplayDate(row.lastStudiedDate)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 pl-5 lg:pl-0 shrink-0">
                  <div className="text-left lg:text-right">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        row.trend.status === 'improving'
                          ? 'text-emerald-700'
                          : row.trend.status === 'declining'
                          ? 'text-rose-700'
                          : row.trend.status === 'steady'
                          ? 'text-blue-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {row.trend.status === 'improving' && (
                        <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {row.trend.status === 'declining' && (
                        <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {row.trend.status === 'steady' && (
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{row.trend.label}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                      {row.trend.detail}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickLogSession(row.subject)}
                    className="px-3 py-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-xs font-medium text-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    Log Session
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Other Logged Subjects Outside Student Profile (Read-Only Reference) */}
      {additionalLoggedRows.length > 0 && (
        <section className="rounded-2xl liquid-glass-card p-6 space-y-4">
          <div className="pb-3 border-b border-slate-900/[0.08]">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Additional Logged Study Subjects
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Subjects present in your saved study history that are not listed in Student Profile.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {additionalLoggedRows.map((row) => (
              <div
                key={row.subject}
                className="rounded-xl bg-white/55 border border-white/90 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: row.colorHex }}
                    aria-hidden="true"
                  />
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {row.subject}
                  </div>
                </div>
                <div className="text-xs text-slate-600 font-mono tabular-nums">
                  {row.totalHours} hrs · {row.sessionCount}{' '}
                  {row.sessionCount === 1 ? 'session' : 'sessions'} ·{' '}
                  {row.avgConfidence !== null
                    ? `${row.avgConfidence}/5`
                    : '—'}
                </div>
                <div className="text-[11px] text-slate-500">
                  Trend: {row.trend.label}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
