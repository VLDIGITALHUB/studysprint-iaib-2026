import { Menu } from 'lucide-react';
import { useState } from 'react';
import { formatLocalDateISO } from '../data/sampleStudyData';
import { NavPage } from '../types/study';

interface TopHeaderProps {
  activePage: NavPage;
  onOpenMobileMenu: () => void;
  onNavigate: (page: NavPage) => void;
}

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: 'Dashboard',
  tracker: 'Study Tracker',
  history: 'Study History',
  goals: 'Weekly Goals',
  planner: 'Weekly Planner',
  alerts: 'Smart Alerts',
};

export function TopHeader({
  activePage,
  onOpenMobileMenu,
  onNavigate,
}: TopHeaderProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 h-16 liquid-glass-header px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Zone 1: Mobile Menu Trigger + Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 min-w-[40px] min-h-[40px] flex items-center justify-center"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-900 truncate">
            {PAGE_TITLES[activePage]}
          </h1>
        </div>
      </div>

      {/* Zone 2 & 3: Current Date + Student Profile Avatar */}
      <div className="flex items-center gap-4 sm:gap-6 shrink-0">
        <time
          dateTime={formatLocalDateISO(now)}
          className="hidden sm:block text-xs sm:text-sm font-mono tabular-nums text-slate-600 whitespace-nowrap"
        >
          {formattedDate}
        </time>

        <button
          type="button"
          onClick={() => onNavigate('goals')}
          className="flex items-center gap-2.5 rounded-xl p-1 pr-2.5 hover:bg-white/60 border border-transparent hover:border-white/90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 shrink-0"
          title="View weekly study goals"
        >
          {!imgFailed ? (
            <img
              src="/src/assets/images/avatar_student_profile_1797224454232.jpg"
              alt="Student profile portrait"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-8 h-8 rounded-full object-cover border border-white shadow-sm"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-xs font-semibold text-slate-800 border border-white shadow-sm">
              ST
            </div>
          )}
          <div className="hidden md:block text-left leading-tight">
            <div className="text-sm font-medium text-slate-900 whitespace-nowrap">
              Student Workspace
            </div>
            <div className="text-[11px] text-slate-600 whitespace-nowrap">
              Sample Profile · Local Save
            </div>
          </div>
        </button>
      </div>
    </header>
  );
}
