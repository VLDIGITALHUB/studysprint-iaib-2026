import {
  AlertTriangle,
  ArrowRight,
  Award,
  BellOff,
  Check,
  CheckCheck,
  Clock,
  Eye,
  EyeOff,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  AlertCategory,
  AlertPriority,
  NavigationTarget,
  SmartAlert,
} from '../types/study';

interface SmartAlertsViewProps {
  alerts: SmartAlert[];
  dismissedIds: string[];
  readIds: string[];
  onDismissAlert: (id: string) => void;
  onRestoreAllAlerts: () => void;
  onToggleReadAlert: (id: string) => void;
  onMarkAllRead: () => void;
  onActOnAlert: (
    subject?: string,
    topic?: string,
    targetRoute?: NavigationTarget
  ) => void;
  onNavigate: (page: NavigationTarget) => void;
}

const CATEGORY_META: Record<
  AlertCategory,
  {
    label: string;
    icon: typeof Clock;
    accentText: string;
  }
> = {
  neglected: {
    label: 'Neglected Subject',
    icon: Clock,
    accentText: 'text-rose-700',
  },
  shortfall: {
    label: 'Weekly Goal Shortfall',
    icon: AlertTriangle,
    accentText: 'text-amber-700',
  },
  revision: {
    label: 'Revision & Exam Schedule',
    icon: RefreshCw,
    accentText: 'text-blue-700',
  },
  achievement: {
    label: 'Positive Achievement',
    icon: Award,
    accentText: 'text-emerald-700',
  },
};

const PRIORITY_META: Record<
  AlertPriority,
  { label: string; textClass: string }
> = {
  high: { label: 'High priority', textClass: 'text-rose-700' },
  medium: { label: 'Attention', textClass: 'text-amber-700' },
  positive: { label: 'Milestone', textClass: 'text-emerald-700' },
};

export function SmartAlertsView({
  alerts,
  dismissedIds,
  readIds,
  onDismissAlert,
  onRestoreAllAlerts,
  onToggleReadAlert,
  onMarkAllRead,
  onActOnAlert,
  onNavigate,
}: SmartAlertsViewProps) {
  const [filter, setFilter] = useState<'all' | AlertCategory>('all');
  const [readFilter, setReadFilter] = useState<'all' | 'unread'>('all');

  const activeAlerts = useMemo(
    () => alerts.filter((alert) => !dismissedIds.includes(alert.id)),
    [alerts, dismissedIds]
  );

  const unreadCount = useMemo(
    () => activeAlerts.filter((a) => !readIds.includes(a.id)).length,
    [activeAlerts, readIds]
  );

  const highPriorityCount = useMemo(
    () => activeAlerts.filter((a) => a.priority === 'high').length,
    [activeAlerts]
  );

  const visibleAlerts = useMemo(
    () =>
      activeAlerts.filter((alert) => {
        if (filter !== 'all' && alert.category !== filter) return false;
        if (readFilter === 'unread' && readIds.includes(alert.id)) return false;
        return true;
      }),
    [activeAlerts, filter, readFilter, readIds]
  );

  const activeCountByCategory = useMemo(
    () => ({
      all: activeAlerts.length,
      neglected: activeAlerts.filter((a) => a.category === 'neglected').length,
      shortfall: activeAlerts.filter((a) => a.category === 'shortfall').length,
      revision: activeAlerts.filter((a) => a.category === 'revision').length,
      achievement: activeAlerts.filter((a) => a.category === 'achievement')
        .length,
    }),
    [activeAlerts]
  );

  const activeDismissedCount = useMemo(
    () => alerts.filter((a) => dismissedIds.includes(a.id)).length,
    [alerts, dismissedIds]
  );

  return (
    <div className="space-y-6">
      {/* Consistent Workspace Header */}
      <section className="rounded-2xl liquid-glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            Smart Alerts
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Date-aware reminders generated strictly from your logged sessions,
            weekly goal, exam dates, and scheduled revisions.
            <span className="mx-2 text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {unreadCount} unread · {highPriorityCount} high priority
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="px-3.5 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <CheckCheck className="w-3.5 h-3.5 text-blue-600" />
              Mark all read
            </button>
          )}
          {activeDismissedCount > 0 && (
            <button
              type="button"
              onClick={onRestoreAllAlerts}
              className="px-3.5 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-medium text-slate-700 hover:text-blue-600 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Restore {activeDismissedCount} dismissed
            </button>
          )}
        </div>
      </section>

      {/* Header Filter Bar */}
      <section className="rounded-2xl liquid-glass-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Alerts' },
              { id: 'neglected', label: 'Neglected' },
              { id: 'shortfall', label: 'Goal Shortfall' },
              { id: 'revision', label: 'Revision & Exams' },
              { id: 'achievement', label: 'Achievements' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            const count = activeCountByCategory[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-white/95 text-slate-900 border border-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.12)] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent hover:bg-white/55'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono tabular-nums text-[11px] opacity-80">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Read / Unread Toggle */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl liquid-glass-segment">
          <button
            type="button"
            onClick={() => setReadFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              readFilter === 'all'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({activeAlerts.length})
          </button>
          <button
            type="button"
            onClick={() => setReadFilter('unread')}
            className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              readFilter === 'unread'
                ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>
      </section>

      {/* Alerts Grid */}
      {visibleAlerts.length === 0 ? (
        <section className="rounded-2xl liquid-glass-card px-6 py-16 text-center">
          <BellOff
            className="w-8 h-8 text-slate-400 mx-auto mb-3"
            aria-hidden="true"
          />
          <h3 className="font-display text-base font-semibold text-slate-900">
            No alerts in this view
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            {readFilter === 'unread' && activeAlerts.length > 0
              ? 'All active alerts have been marked as read.'
              : activeDismissedCount > 0
              ? 'You have resolved or dismissed these notifications. Restore them anytime or log a new study session.'
              : 'Your study cadence looks balanced across every tracked category.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {readFilter === 'unread' && activeAlerts.length > 0 && (
              <button
                type="button"
                onClick={() => setReadFilter('all')}
                className="px-4 py-2 rounded-xl liquid-glass-segment text-sm font-medium text-slate-800 hover:bg-white/80 cursor-pointer"
              >
                Show all alerts
              </button>
            )}
            {activeDismissedCount > 0 && (
              <button
                type="button"
                onClick={onRestoreAllAlerts}
                className="px-4 py-2 rounded-xl liquid-glass-segment text-sm font-medium text-slate-800 hover:bg-white/80 cursor-pointer"
              >
                Restore dismissed alerts
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold cursor-pointer"
            >
              Log Study Session
            </button>
          </div>
        </section>
      ) : (
        <section
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
          aria-label="Smart alerts list"
        >
          {visibleAlerts.map((alert) => {
            const meta = CATEGORY_META[alert.category];
            const Icon = meta.icon;
            const isRead = readIds.includes(alert.id);
            const priorityInfo = alert.priority
              ? PRIORITY_META[alert.priority]
              : null;

            return (
              <article
                key={alert.id}
                className={`rounded-2xl liquid-glass-card liquid-glass-card-3d p-6 flex flex-col justify-between gap-5 transition-opacity ${
                  isRead ? 'opacity-80' : ''
                }`}
              >
                <div className="space-y-3">
                  {/* Top unboxed metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 text-xs font-semibold ${meta.accentText}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {meta.label}
                      {priorityInfo && (
                        <>
                          <span className="text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span className={priorityInfo.textClass}>
                            {priorityInfo.label}
                          </span>
                        </>
                      )}
                    </span>
                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600">
                      {!isRead && (
                        <span className="font-sans font-semibold text-blue-700">
                          Unread ·
                        </span>
                      )}
                      <span>{alert.metricLabel}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900">
                      {alert.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                      {alert.description}
                    </p>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-4 border-t border-slate-900/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-600">
                    {alert.timestampLabel}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleReadAlert(alert.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-white/60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isRead ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          Mark unread
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          Mark read
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDismissAlert(alert.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-white/60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Dismiss
                    </button>

                    {alert.actionLabel && (
                      <button
                        type="button"
                        onClick={() =>
                          onActOnAlert(
                            alert.subject,
                            alert.topic,
                            alert.targetRoute
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/80 border border-white hover:bg-white text-xs font-semibold text-slate-900 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.10)] transition-all cursor-pointer whitespace-nowrap"
                      >
                        {alert.actionLabel}
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
