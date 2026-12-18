import {
  AlertCircle,
  BarChart3,
  CalendarRange,
  CheckCircle2,
  Download,
  FileText,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  addDaysISO,
  buildStudyReportData,
  formatDisplayDate,
  formatLocalDateISO,
} from '../data/sampleStudyData';
import { NavigationTarget, ReportRangeMode, StudySession } from '../types/study';
import { downloadStudyReportPdf } from '../utils/pdfReport';
import { StarRating } from './StarRating';

interface StudyReportsViewProps {
  sessions: StudySession[];
  weeklyGoalHours: number;
  onNavigate: (page: NavigationTarget) => void;
}

export function StudyReportsView({
  sessions,
  weeklyGoalHours,
  onNavigate,
}: StudyReportsViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatLocalDateISO(today), [today]);
  const thirtyDaysAgoISO = useMemo(() => addDaysISO(today, -29), [today]);

  const [mode, setMode] = useState<ReportRangeMode>('weekly');
  const [customStart, setCustomStart] = useState(thirtyDaysAgoISO);
  const [customEnd, setCustomEnd] = useState(todayISO);
  const [downloadStatus, setDownloadStatus] = useState<string>('');
  const [downloadError, setDownloadError] = useState<string>('');

  const isInvalidCustomRange =
    mode === 'custom' &&
    Boolean(customStart && customEnd && customStart > customEnd);

  const report = useMemo(
    () =>
      buildStudyReportData(
        sessions,
        weeklyGoalHours,
        mode,
        customStart,
        customEnd,
        today
      ),
    [sessions, weeklyGoalHours, mode, customStart, customEnd, today]
  );

  const handleDownloadPdf = () => {
    setDownloadStatus('');
    setDownloadError('');
    if (isInvalidCustomRange) {
      setDownloadError(
        'Please make sure the start date is on or before the end date before exporting.'
      );
      return;
    }
    try {
      const filename = downloadStudyReportPdf(report);
      setDownloadStatus(`Downloaded ${filename}`);
    } catch {
      setDownloadError(
        'Could not generate the PDF download in this browser context.'
      );
    }
  };

  const mostStudiedLabel =
    report.mostStudiedSubjects.length === 0
      ? 'No records'
      : report.mostStudiedSubjects.length === 1
      ? report.mostStudiedSubjects[0]
      : `${report.mostStudiedSubjects.join(' & ')} (Tie)`;

  return (
    <div className="space-y-8">
      {/* Report Configuration & Export Header */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
              <FileText className="w-4 h-4" aria-hidden="true" />
              Study Analytics & PDF Export
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              {report.periodLabel}
            </h2>
            <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
              Period: {formatDisplayDate(report.startDate)} –{' '}
              {formatDisplayDate(report.endDate)} · Generated:{' '}
              {report.generatedDisplay}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isInvalidCustomRange}
            className="px-5 py-3 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download PDF Report
          </button>
        </div>

        {/* Report Type Selector + Custom Date Inputs */}
        <div className="pt-4 border-t border-slate-900/[0.08] flex flex-wrap items-end justify-between gap-4">
          <div className="inline-flex items-center gap-1 liquid-glass-segment rounded-xl p-1">
            {(
              [
                { id: 'weekly', label: 'Weekly Report (7 Days)' },
                { id: 'monthly', label: 'Monthly Report' },
                { id: 'custom', label: 'Custom Date Range' },
              ] as const
            ).map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setMode(opt.id);
                    setDownloadStatus('');
                    setDownloadError('');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {mode === 'custom' && (
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label
                  htmlFor="report-from-date"
                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                >
                  From Date
                </label>
                <input
                  id="report-from-date"
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="h-9 px-3 rounded-xl liquid-glass-input text-xs text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                />
              </div>
              <div>
                <label
                  htmlFor="report-to-date"
                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                >
                  To Date
                </label>
                <input
                  id="report-to-date"
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="h-9 px-3 rounded-xl liquid-glass-input text-xs text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                />
              </div>
            </div>
          )}
        </div>

        {isInvalidCustomRange && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50/90 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Start date cannot be after end date. Adjust the custom range to
              generate your report.
            </span>
          </div>
        )}

        {downloadError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50/90 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{downloadError}</span>
          </div>
        )}

        {downloadStatus && (
          <div
            role="status"
            className="rounded-xl bg-emerald-50/90 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{downloadStatus}</span>
          </div>
        )}
      </section>

      {/* Report Summary Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-slate-600">
            Total Study Time
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {report.totalHours.toFixed(1)} hrs
          </div>
          <div className="mt-1 text-xs font-mono text-slate-600 tabular-nums">
            {report.totalMinutes} minutes
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-slate-600">
            Study Sessions
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {report.sessionCount}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Across {report.activeDaysCount}{' '}
            {report.activeDaysCount === 1 ? 'active day' : 'active days'}
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-slate-600">
            Avg Session Length
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {report.sessionCount > 0
              ? `${report.averageSessionMinutes} min`
              : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Mean duration per log
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-blue-700">
            {report.mode === 'weekly'
              ? 'Weekly Goal Completion'
              : 'Weekly Target Reference'}
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {report.weeklyGoalCompletionPct !== null
              ? `${report.weeklyGoalCompletionPct}%`
              : `${report.weeklyGoalHours}h / wk`}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            {report.weeklyGoalCompletionPct !== null
              ? `Target: ${report.weeklyGoalHours} hrs`
              : '7-day pace target'}
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-emerald-700">
            Most Studied Subject
          </div>
          <div
            className="mt-2 font-display text-lg font-bold text-slate-900 truncate"
            title={mostStudiedLabel}
          >
            {mostStudiedLabel}
          </div>
          <div className="mt-1 text-xs font-mono text-slate-600 tabular-nums">
            {report.mostStudiedMinutes > 0
              ? `${(report.mostStudiedMinutes / 60).toFixed(1)} hrs (${
                  report.mostStudiedMinutes
                } min)`
              : 'No data in range'}
          </div>
        </div>
      </section>

      {/* Subject-Wise Study Time & Confidence Report Body */}
      {report.sessionCount === 0 ? (
        <section className="rounded-2xl liquid-glass-card p-8 sm:p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-white/85 border border-white mx-auto flex items-center justify-center shadow-xs">
            <CalendarRange
              className="w-6 h-6 text-blue-600"
              aria-hidden="true"
            />
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            No saved sessions in this date range
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try switching to Monthly or expanding your custom date range, or log
            a study session to generate subject analytics.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold cursor-pointer"
          >
            Open Study Tracker
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Visual Subject Time Bar Distribution */}
          <section className="lg:col-span-5 rounded-2xl liquid-glass-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900 inline-flex items-center gap-2">
                <BarChart3
                  className="w-4 h-4 text-blue-600"
                  aria-hidden="true"
                />
                Subject Time Distribution
              </h3>
              <span className="text-xs font-mono text-slate-600 tabular-nums">
                {report.subjectRows.length}{' '}
                {report.subjectRows.length === 1 ? 'subject' : 'subjects'}
              </span>
            </div>

            <div className="space-y-3.5">
              {report.subjectRows.map((row) => (
                <div key={row.subject} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800 truncate">
                      {row.subject}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700 shrink-0">
                      {row.totalHours.toFixed(1)}h · {row.sharePct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, row.sharePct)}%`,
                        backgroundColor: row.colorHex,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Subject Breakdown & Confidence Table */}
          <section className="lg:col-span-7 rounded-2xl liquid-glass-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Subject-Wise Time & Confidence Summary
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Mean confidence calculated strictly from recorded ratings in
                  this period.
                </p>
              </div>
              {report.overallAvgConfidence !== null && (
                <span className="px-3 py-1 rounded-lg liquid-glass-segment text-xs font-mono font-semibold text-slate-900 tabular-nums">
                  Overall: {report.overallAvgConfidence.toFixed(1)} / 5
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-900/[0.1] text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    <th className="py-2.5 pr-3">Subject</th>
                    <th className="py-2.5 px-3 text-right">Time</th>
                    <th className="py-2.5 px-3 text-right">Sessions</th>
                    <th className="py-2.5 pl-3 text-right">Avg Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.07] text-xs">
                  {report.subjectRows.map((row) => (
                    <tr key={row.subject}>
                      <td className="py-3 pr-3 font-medium text-slate-900">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: row.colorHex }}
                            aria-hidden="true"
                          />
                          {row.subject}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800">
                        {row.totalHours.toFixed(1)}h{' '}
                        <span className="text-slate-500">
                          ({row.totalMinutes}m)
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.sessionCount}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        {row.avgConfidence !== null ? (
                          <span className="inline-flex items-center justify-end gap-2">
                            <StarRating
                              value={Math.round(row.avgConfidence)}
                              readOnly
                              size="sm"
                            />
                            <span className="font-mono tabular-nums text-slate-800">
                              {row.avgConfidence.toFixed(1)}/5
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
