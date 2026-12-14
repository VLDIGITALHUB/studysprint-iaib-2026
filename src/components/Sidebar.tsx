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
      <div className="w-9 h-9 rounded-lg bg-[#111A2E] border border-blue-500/30 flex items-center justify-center shrink-0">
        <svg
          viewBox="0 0 28 28"
          className="w-5 h-5"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sprintGrad" x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#22D3EE" />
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
            stroke="#22D3EE"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5 23H23"
            stroke="#334155"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <div className="font-display text-lg font-bold tracking-tight text-slate-50 leading-none">
          StudySprint
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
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
    <div className="flex flex-col h-full bg-[#090E1A] border-r border-slate-800/80 select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-5 border-b border-slate-800/70 flex items-start justify-between gap-3">
        <StudySprintLogo />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 -mr-2 -mt-1 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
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
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isActive
                  ? 'bg-blue-600/15 text-slate-50 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                    isActive ? 'text-cyan-400' : 'text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.id === 'alerts' && alertCount > 0 && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-cyan-300' : 'text-slate-400'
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
      <div className="p-5 border-t border-slate-800/70">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-400 font-medium">Weekly sprint</span>
          <span className="font-mono tabular-nums text-slate-200">
            {weeklyCompletedHours.toFixed(1)} / {weeklyGoalHours}h
          </span>
        </div>
        <div
          className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden"
          role="progressbar"
          aria-valuenow={goalPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Weekly sprint goal progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>{goalPct}% completed</span>
          <button
            type="button"
            onClick={() => handleSelect('goals')}
            className="text-blue-400 hover:text-cyan-300 font-medium transition-colors cursor-pointer"
          >
            Adjust goal
          </button>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
          <span>Local browser save</span>
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              onCloseMobile();
            }}
            className="text-slate-400 hover:text-cyan-300 font-medium transition-colors cursor-pointer"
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
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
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
