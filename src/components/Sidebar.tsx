import {
  Award,
  BellRing,
  BookOpen,
  CalendarRange,
  Compass,
  Database,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle2,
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
  collapsed: boolean;
  onToggleCollapse: () => void;
  hasDemoData: boolean;
  onLoadDemoData: () => void;
  onRemoveDemoData: () => void;
}

const PRIMARY_NAV_ITEMS: Array<{
  id: NavPage;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'study', label: 'Study', icon: BookOpen },
  { id: 'study-planner', label: 'Study Planner', icon: CalendarRange },
  { id: 'progress-insights', label: 'Progress & Insights', icon: Award },
  { id: 'alerts', label: 'Smart Alerts', icon: BellRing },
  { id: 'personal-development', label: 'Personal Development', icon: Compass },
];

const PROFILE_NAV_ITEM: {
  id: NavPage;
  label: string;
  icon: typeof UserCircle2;
} = {
  id: 'profile',
  label: 'Student Profile',
  icon: UserCircle2,
};

function StudySprintLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-9 h-9 rounded-xl bg-white/85 border border-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,1)] flex items-center justify-center shrink-0">
        <svg
          viewBox="0 0 28 28"
          className="w-5 h-5"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="sprintGrad"
              x1="2"
              y1="2"
              x2="26"
              y2="26"
              gradientUnits="userSpaceOnUse"
            >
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
      {!compact && (
        <div className="min-w-0">
          <div className="font-display text-lg font-bold tracking-tight text-slate-900 leading-none truncate">
            StudySprint
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-slate-600 truncate">
            Plan Smart. Learn Better.
          </p>
        </div>
      )}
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
  collapsed,
  onToggleCollapse,
  hasDemoData,
  onLoadDemoData,
  onRemoveDemoData,
}: SidebarProps) {
  const goalPct = Math.min(
    100,
    Math.round((weeklyCompletedHours / Math.max(1, weeklyGoalHours)) * 100)
  );

  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const renderNavButton = (
    item: { id: NavPage; label: string; icon: typeof LayoutDashboard },
    compact: boolean
  ) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelect(item.id)}
        title={compact ? item.label : undefined}
        aria-label={item.label}
        aria-current={isActive ? 'page' : undefined}
        className={`w-full flex items-center ${
          compact ? 'justify-center px-2 py-2.5' : 'justify-between px-3.5 py-2.5'
        } gap-3 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 relative ${
          isActive
            ? 'bg-white/90 text-slate-900 border border-white shadow-[0_4px_14px_-4px_rgba(15,23,42,0.10),inset_0_1px_0_rgba(255,255,255,1)]'
            : 'text-slate-600 hover:text-slate-900 hover:bg-white/55 border border-transparent'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-[18px] h-[18px] shrink-0 transition-colors ${
              isActive ? 'text-blue-600' : 'text-slate-500'
            }`}
            aria-hidden="true"
          />
          {!compact && <span className="truncate">{item.label}</span>}
        </span>

        {item.id === 'alerts' && alertCount > 0 && !compact && (
          <span
            className={`text-xs font-mono tabular-nums ${
              isActive ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            {alertCount}
          </span>
        )}

        {item.id === 'alerts' && alertCount > 0 && compact && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600" />
        )}
      </button>
    );
  };

  const renderSidebarContent = (compact: boolean, isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full liquid-glass-sidebar select-none">
      {/* Brand Header */}
      <div
        className={`pt-5 pb-4 border-b border-slate-900/[0.08] flex items-center ${
          compact ? 'px-3 justify-center flex-col gap-3' : 'px-5 justify-between gap-2'
        }`}
      >
        <StudySprintLogo compact={compact} />

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-2 -mr-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
            title={compact ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/70 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            {compact ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Primary Navigation Links (6 core sections + bottom Student Profile = 7 items total) */}
      <nav
        aria-label="Primary navigation"
        className={`flex-1 ${
          compact ? 'px-2.5' : 'px-3.5'
        } py-4 flex flex-col justify-between gap-4 overflow-y-auto`}
      >
        <div className="space-y-1">
          {PRIMARY_NAV_ITEMS.map((item) => renderNavButton(item, compact))}
        </div>

        <div className="pt-3 border-t border-slate-900/[0.08]">
          {renderNavButton(PROFILE_NAV_ITEM, compact)}
        </div>
      </nav>

      {/* Bottom Sprint Progress Summary */}
      {compact ? (
        <div className="p-3 border-t border-slate-900/[0.08] flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelect('study-planner')}
            title={`Weekly sprint: ${weeklyCompletedHours.toFixed(1)} / ${weeklyGoalHours}h (${goalPct}%)`}
            className="w-10 h-10 rounded-xl bg-white/75 border border-white flex items-center justify-center text-xs font-mono font-semibold text-blue-700 cursor-pointer hover:bg-white transition-colors tabular-nums"
          >
            {goalPct}%
          </button>
        </div>
      ) : (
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
              onClick={() => handleSelect('study-planner')}
              className="text-slate-800 hover:text-blue-600 font-medium transition-colors cursor-pointer"
            >
              Adjust goal
            </button>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-900/[0.08] flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Local save</span>
            <div className="flex items-center gap-2">
              {hasDemoData && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveDemoData();
                    onCloseMobile();
                  }}
                  className="text-amber-700 hover:text-amber-900 font-medium transition-colors cursor-pointer"
                >
                  Remove demo
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onLoadDemoData();
                  onCloseMobile();
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 font-semibold shadow-xs ring-1 ring-amber-300/60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Database className="w-3 h-3 text-amber-700" aria-hidden="true" />
                Load demo data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block lg:shrink-0 lg:sticky lg:top-0 lg:h-screen transition-[width] duration-200 ease-out ${
          collapsed ? 'lg:w-[78px]' : 'lg:w-[264px]'
        }`}
      >
        {renderSidebarContent(collapsed, false)}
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
            {renderSidebarContent(false, true)}
          </div>
        </div>
      )}
    </>
  );
}
