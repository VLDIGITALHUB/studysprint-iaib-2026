import {
  BellRing,
  CalendarDays,
  Clock3,
  History,
  LayoutDashboard,
  Target,
  X,
} from 'lucide-react';
import { NavPage } from '../types/study';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  alertCount: number;
  weeklyCompletedHours: number;
  weeklyGoalHours: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onResetDemoData: () => void;
}

const NAV_ITEMS: Array<{
  id: NavPage;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tracker', label: 'Study Tracker', icon: Clock3 },
  { id: 'history', label: 'Study History', icon: History },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'planner', label: 'Weekly Planner', icon: CalendarDays },
  { id: 'alerts', label: 'Smart Alerts', icon: BellRing },
];

function StudySprintLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-white/80 border border-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,1)] flex items-center justify-center shrink-0">
        <svg
          viewBox="0 0 28 28"
          className="w-5 h-5"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sprintGrad" x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>
          <path
            d="M5 19.5L11.5 13L15.5 17L23 8.5"
            stroke="url(#sprintGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 8.5H23V14"
            stroke="#2563EB"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5 23H23"
            stroke="#CBD5E1"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <div className="font-display text-lg font-bold tracking-tight text-slate-900 leading-none">
          StudySprint
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-slate-600">
          Plan Smart. Learn Better. Grow Faster.
        </p>
      </div>
    </div>
  );
}

export function Sidebar({
  activePage,
  onNavigate,
  alertCount,
  weeklyCompletedHours,
  weeklyGoalHours,
  mobileOpen,
  onCloseMobile,
  onResetDemoData,
}: SidebarProps) {
  const goalPct = Math.min(
    100,
    Math.round((weeklyCompletedHours / Math.max(1, weeklyGoalHours)) * 100)
  );

  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full liquid-glass-sidebar select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-5 border-b border-slate-900/[0.08] flex items-start justify-between gap-3">
        <StudySprintLogo />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 -mr-2 -mt-1 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Primary navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                isActive
                  ? 'bg-white/85 text-slate-900 border border-white shadow-[0_4px_14px_-4px_rgba(15,23,42,0.10),inset_0_1px_0_rgba(255,255,255,1)]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                    isActive ? 'text-blue-600' : 'text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.id === 'alerts' && alertCount > 0 && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-slate-900 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {alertCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Sprint Progress Summary */}
      <div className="p-5 border-t border-slate-900/[0.08]">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-600 font-medium">Weekly sprint</span>
          <span className="font-mono tabular-nums text-slate-900 font-semibold">
            {weeklyCompletedHours.toFixed(1)} / {weeklyGoalHours}h
          </span>
        </div>
        <div
          className="h-1.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden"
          role="progressbar"
          aria-valuenow={goalPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Weekly sprint goal progress"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-600 tabular-nums">
          <span>{goalPct}% completed</span>
          <button
            type="button"
            onClick={() => handleSelect('goals')}
            className="text-slate-800 hover:text-blue-600 font-medium transition-colors cursor-pointer"
          >
            Adjust goal
          </button>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-900/[0.08] flex items-center justify-between text-[11px] text-slate-500">
          <span>Local browser save</span>
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              onCloseMobile();
            }}
            className="text-slate-600 hover:text-slate-900 font-medium transition-colors cursor-pointer"
          >
            Reset demo data
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:block lg:w-[264px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-md transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
