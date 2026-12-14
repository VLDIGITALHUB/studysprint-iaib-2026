import {
  AlertTriangle,
  ArrowRight,
  Award,
  BellOff,
  Check,
  Clock,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AlertCategory, NavPage, SmartAlert } from '../types/study';

interface SmartAlertsViewProps {
  alerts: SmartAlert[];
  dismissedIds: string[];
  onDismissAlert: (id: string) => void;
  onRestoreAllAlerts: () => void;
  onActOnAlert: (subject?: string, topic?: string) => void;
  onNavigate: (page: NavPage) => void;
}

const CATEGORY_META: Record<
  AlertCategory,
  {
    label: string;
    icon: typeof Clock;
    accentText: string;
    borderStyle: string;
    surfaceTint: string;
  }
> = {
  neglected: {
    label: 'Neglected Subject',
    icon: Clock,
    accentText: 'text-rose-400',
    borderStyle: 'border-rose-500/25 hover:border-rose-500/45',
    surfaceTint: 'bg-gradient-to-br from-rose-500/[0.06] via-[#0D1424] to-[#0D1424]',
  },
  shortfall: {
    label: 'Weekly Goal Shortfall',
    icon: AlertTriangle,
    accentText: 'text-amber-400',
    borderStyle: 'border-amber-500/25 hover:border-amber-500/45',
    surfaceTint: 'bg-gradient-to-br from-amber-500/[0.06] via-[#0D1424] to-[#0D1424]',
  },
  revision: {
    label: 'Revision Reminder',
    icon: RefreshCw,
    accentText: 'text-cyan-400',
    borderStyle: 'border-cyan-500/25 hover:border-cyan-500/45',
    surfaceTint: 'bg-gradient-to-br from-cyan-500/[0.06] via-[#0D1424] to-[#0D1424]',
  },
  achievement: {
    label: 'Positive Achievement',
    icon: Award,
    accentText: 'text-emerald-400',
    borderStyle: 'border-emerald-500/25 hover:border-emerald-500/45',
    surfaceTint: 'bg-gradient-to-br from-emerald-500/[0.06] via-[#0D1424] to-[#0D1424]',
  },
};

export function SmartAlertsView({
  alerts,
  dismissedIds,
  onDismissAlert,
  onRestoreAllAlerts,
  onActOnAlert,
  onNavigate,
}: SmartAlertsViewProps) {
  const [filter, setFilter] = useState<'all' | AlertCategory>('all');

  const visibleAlerts = useMemo(
    () =>
      alerts.filter(
        (alert) =>
          !dismissedIds.includes(alert.id) &&
          (filter === 'all' || alert.category === filter)
      ),
    [alerts, dismissedIds, filter]
  );

  const activeCountByCategory = useMemo(() => {
    const active = alerts.filter((a) => !dismissedIds.includes(a.id));
    return {
      all: active.length,
      neglected: active.filter((a) => a.category === 'neglected').length,
      shortfall: active.filter((a) => a.category === 'shortfall').length,
      revision: active.filter((a) => a.category === 'revision').length,
      achievement: active.filter((a) => a.category === 'achievement').length,
    };
  }, [alerts, dismissedIds]);

  const activeDismissedCount = useMemo(
    () => alerts.filter((a) => dismissedIds.includes(a.id)).length,
    [alerts, dismissedIds]
  );

  return (
    <div className="space-y-6">
      {/* Header Filter Bar */}
      <section className="rounded-xl bg-[#0D1424] border border-slate-800/80 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Alerts' },
              { id: 'neglected', label: 'Neglected' },
              { id: 'shortfall', label: 'Goal Shortfall' },
              { id: 'revision', label: 'Revision' },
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
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-blue-600/20 text-cyan-300 border border-blue-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-slate-800/50'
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

        {activeDismissedCount > 0 && (
          <button
            type="button"
            onClick={onRestoreAllAlerts}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restore {activeDismissedCount} dismissed
          </button>
        )}
      </section>

      {/* Alerts Grid */}
      {visibleAlerts.length === 0 ? (
        <section className="rounded-xl bg-[#0D1424] border border-slate-800/80 px-6 py-16 text-center">
          <BellOff
            className="w-8 h-8 text-slate-500 mx-auto mb-3"
            aria-hidden="true"
          />
          <h3 className="font-display text-base font-semibold text-slate-100">
            No alerts in this view
          </h3>
          <p className="mt-1.5 text-sm text-slate-400 max-w-md mx-auto">
            {activeDismissedCount > 0
              ? 'You have resolved or dismissed these notifications. Restore them anytime or log a new study session.'
              : 'Your study cadence looks balanced across every tracked category.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {activeDismissedCount > 0 && (
              <button
                type="button"
                onClick={onRestoreAllAlerts}
                className="px-4 py-2 rounded-lg border border-slate-700 text-sm font-medium text-slate-200 hover:border-blue-500/50 cursor-pointer"
              >
                Restore dismissed alerts
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
            >
              Log Study Session
            </button>
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label="Smart alerts list">
          {visibleAlerts.map((alert) => {
            const meta = CATEGORY_META[alert.category];
            const Icon = meta.icon;

            return (
              <article
                key={alert.id}
                className={`rounded-xl border p-6 flex flex-col justify-between gap-5 transition-colors ${meta.surfaceTint} ${meta.borderStyle}`}
              >
                <div className="space-y-3">
                  {/* Top unboxed metadata row */}
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-2 text-xs font-semibold ${meta.accentText}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {meta.label}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-400">
                      {alert.metricLabel}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-slate-50">
                      {alert.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                      {alert.description}
                    </p>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-4 border-t border-slate-800/70 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {alert.timestampLabel}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onDismissAlert(alert.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Dismiss
                    </button>

                    {alert.actionLabel && (
                      <button
                        type="button"
                        onClick={() => onActOnAlert(alert.subject, alert.topic)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-blue-600/20 border border-blue-500/40 hover:bg-blue-600/30 text-xs font-semibold text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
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
