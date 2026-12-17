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
    surfaceTint: string;
  }
> = {
  neglected: {
    label: 'Neglected Subject',
    icon: Clock,
    accentText: 'text-rose-700',
    surfaceTint: 'liquid-glass-card liquid-glass-card-3d',
  },
  shortfall: {
    label: 'Weekly Goal Shortfall',
    icon: AlertTriangle,
    accentText: 'text-amber-700',
    surfaceTint: 'liquid-glass-card liquid-glass-card-3d',
  },
  revision: {
    label: 'Revision Reminder',
    icon: RefreshCw,
    accentText: 'text-blue-700',
    surfaceTint: 'liquid-glass-card liquid-glass-card-3d',
  },
  achievement: {
    label: 'Positive Achievement',
    icon: Award,
    accentText: 'text-emerald-700',
    surfaceTint: 'liquid-glass-card liquid-glass-card-3d',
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
      <section className="rounded-2xl liquid-glass-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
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

        {activeDismissedCount > 0 && (
          <button
            type="button"
            onClick={onRestoreAllAlerts}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-blue-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restore {activeDismissedCount} dismissed
          </button>
        )}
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
            {activeDismissedCount > 0
              ? 'You have resolved or dismissed these notifications. Restore them anytime or log a new study session.'
              : 'Your study cadence looks balanced across every tracked category.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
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
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label="Smart alerts list">
          {visibleAlerts.map((alert) => {
            const meta = CATEGORY_META[alert.category];
            const Icon = meta.icon;

            return (
              <article
                key={alert.id}
                className={`rounded-2xl p-6 flex flex-col justify-between gap-5 ${meta.surfaceTint}`}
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
                    <span className="text-xs font-mono tabular-nums text-slate-600">
                      {alert.metricLabel}
                    </span>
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
                <div className="pt-4 border-t border-slate-900/[0.08] flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-600">
                    {alert.timestampLabel}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onDismissAlert(alert.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-white/60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Dismiss
                    </button>

                    {alert.actionLabel && (
                      <button
                        type="button"
                        onClick={() => onActOnAlert(alert.subject, alert.topic)}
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
