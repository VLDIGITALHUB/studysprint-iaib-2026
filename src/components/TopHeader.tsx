import { Menu, Plus } from 'lucide-react';
import { useState } from 'react';
import { formatLocalDateISO } from '../data/sampleStudyData';
import { NavigationTarget, NavPage, StudentProfile } from '../types/study';

interface TopHeaderProps {
  activePage: NavPage;
  activeSubLabel?: string;
  studentProfile: StudentProfile;
  onOpenMobileMenu: () => void;
  onNavigate: (page: NavigationTarget) => void;
}

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: 'Dashboard',
  study: 'Study',
  'study-planner': 'Study Planner',
  'progress-insights': 'Progress & Insights',
  alerts: 'Smart Alerts',
  'personal-development': 'Personal Development',
  profile: 'Student Profile',
};

export function TopHeader({
  activePage,
  activeSubLabel,
  studentProfile,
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

  const hasSavedProfile =
    studentProfile.updatedAt !== null &&
    studentProfile.gradeLevel.trim().length > 0;

  return (
    <header className="sticky top-0 z-30 h-16 liquid-glass-header px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Zone 1: Mobile Menu Trigger + Page Title / Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 min-w-[40px] min-h-[40px] flex items-center justify-center"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-900 truncate">
            {PAGE_TITLES[activePage]}
          </h1>
          {activeSubLabel && (
            <span className="hidden sm:inline-flex items-center gap-2 text-xs text-slate-500 truncate">
              <span aria-hidden="true">/</span>
              <span className="font-medium text-slate-700">
                {activeSubLabel}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Zone 2 & 3: Quick Log CTA, Date + Student Profile Shortcut */}
      <div className="flex items-center gap-3 sm:gap-5 shrink-0">
        <time
          dateTime={formatLocalDateISO(now)}
          className="hidden md:block text-xs sm:text-sm font-mono tabular-nums text-slate-600 whitespace-nowrap"
        >
          {formattedDate}
        </time>

        {activePage !== 'study' && (
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Log Study
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-2.5 rounded-xl p-1 pr-2.5 hover:bg-white/60 border border-transparent hover:border-white/90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 shrink-0"
          title="Open Student Profile"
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
            <div className="text-sm font-medium text-slate-900 whitespace-nowrap max-w-[160px] truncate">
              {hasSavedProfile ? studentProfile.gradeLevel : 'Student Workspace'}
            </div>
            <div className="text-[11px] text-slate-600 whitespace-nowrap">
              {hasSavedProfile ? 'My Profile' : 'Profile Setup'}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
}
