import {
  Database,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  formatDisplayDate,
  formatLocalDateISO,
  getLast7DaysRange,
  getSubjectColor,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import { NavigationTarget, StudySession } from '../types/study';
import { validateSessionInput } from '../utils/storage';
import { StarRating } from './StarRating';

interface HistoryViewProps {
  sessions: StudySession[];
  hasDemoData: boolean;
  demoSessionCount: number;
  demoActionNotice?: string;
  onDismissDemoNotice?: () => void;
  onUpdateSession: (updated: StudySession) => void;
  onDeleteSession: (id: string) => void;
  onLoadDemoData: () => void;
  onRemoveDemoData: () => void;
  onClearAllSessions: () => void;
  onNavigate: (page: NavigationTarget) => void;
}

type DateQuickMode = 'all' | 'today' | 'week' | 'range';
type OriginFilter = 'all' | 'user' | 'sample';

export function HistoryView({
  sessions,
  hasDemoData,
  demoSessionCount,
  demoActionNotice,
  onDismissDemoNotice,
  onUpdateSession,
  onDeleteSession,
  onLoadDemoData,
  onRemoveDemoData,
  onClearAllSessions,
  onNavigate,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [originFilter, setOriginFilter] = useState<OriginFilter>('all');
  const [dateMode, setDateMode] = useState<DateQuickMode>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Inline delete confirmation ID
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Edit modal state
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editTopic, setEditTopic] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editConfidence, setEditConfidence] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [editError, setEditError] = useState('');

  const todayISO = useMemo(() => formatLocalDateISO(new Date()), []);
  const last7Range = useMemo(() => getLast7DaysRange(new Date()), []);
  const isInvalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

  // Include any custom subjects logged by the user in the filter dropdown
  const availableSubjects = useMemo(() => {
    const set = new Set<string>(SUBJECT_OPTIONS);
    for (const s of sessions) {
      if (s.subject.trim()) set.add(s.subject);
    }
    return Array.from(set);
  }, [sessions]);

  // Newest sessions first + active filters
  const filteredSessions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...sessions]
      .filter((session) => {
        if (
          query &&
          !session.topic.toLowerCase().includes(query) &&
          !session.subject.toLowerCase().includes(query)
        ) {
          return false;
        }
        if (subjectFilter !== 'all' && session.subject !== subjectFilter) {
          return false;
        }
        if (originFilter === 'user' && session.isSample) {
          return false;
        }
        if (originFilter === 'sample' && !session.isSample) {
          return false;
        }
        if (dateMode === 'today' && session.date !== todayISO) {
          return false;
        }
        if (
          dateMode === 'week' &&
          (session.date < last7Range.startISO || session.date > last7Range.endISO)
        ) {
          return false;
        }
        if (dateMode === 'range') {
          if (fromDate && session.date < fromDate) return false;
          if (toDate && session.date > toDate) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date > b.date ? -1 : 1;
        return b.createdAt - a.createdAt;
      });
  }, [
    sessions,
    searchQuery,
    subjectFilter,
    originFilter,
    dateMode,
    fromDate,
    toDate,
    todayISO,
    last7Range,
  ]);

  const matchingMinutes = filteredSessions.reduce(
    (acc, s) => acc + s.durationMinutes,
    0
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    subjectFilter !== 'all' ||
    originFilter !== 'all' ||
    dateMode !== 'all' ||
    fromDate !== '' ||
    toDate !== '';

  const resetFilters = () => {
    setSearchQuery('');
    setSubjectFilter('all');
    setOriginFilter('all');
    setDateMode('all');
    setFromDate('');
    setToDate('');
  };

  useEffect(() => {
    if (!editingSession) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingSession(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [editingSession]);

  const openEditModal = (session: StudySession) => {
    setConfirmDeleteId(null);
    setEditingSession(session);
    setEditDate(session.date);
    setEditSubject(session.subject);
    setEditTopic(session.topic);
    setEditDuration(String(session.durationMinutes));
    setEditConfidence(session.confidence);
    setEditError('');
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingSession) return;

    const validation = validateSessionInput({
      date: editDate,
      subject: editSubject,
      topic: editTopic,
      durationMinutes: editDuration,
      confidence: editConfidence,
    });

    if (!validation.valid || !validation.normalized) {
      setEditError(validation.error ?? 'Please verify all fields.');
      return;
    }

    onUpdateSession({
      ...editingSession,
      ...validation.normalized,
      isSample: false, // Edited record becomes user-saved
    });
    setEditingSession(null);
  };

  return (
    <div className="space-y-6">
      {demoActionNotice && (
        <div
          role="status"
          className="rounded-2xl liquid-glass-card px-5 py-3.5 flex items-center justify-between gap-3 border-blue-200/80 bg-blue-50/40"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-800">
            <Info className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            <span>{demoActionNotice}</span>
          </div>
          {onDismissDemoNotice && (
            <button
              type="button"
              onClick={onDismissDemoNotice}
              aria-label="Dismiss status notice"
              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Filter & Search Bar */}
      <section className="rounded-2xl liquid-glass-card p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search by topic */}
          <div className="md:col-span-5">
            <label
              htmlFor="history-search"
              className="block text-[10px] font-medium text-slate-600 mb-1"
            >
              Topic search
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="history-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic..."
                className="w-full h-10 pl-10 pr-9 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter by subject */}
          <div className="md:col-span-3">
            <label
              htmlFor="history-subject-filter"
              className="block text-[10px] font-medium text-slate-600 mb-1"
            >
              Subject
            </label>
            <select
              id="history-subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
            >
              <option value="all" className="bg-white text-slate-900">
                All Subjects
              </option>
              {availableSubjects.map((subj) => (
                <option key={subj} value={subj} className="bg-white text-slate-900">
                  {subj}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range Filter: From & To */}
          <div className="md:col-span-4 grid grid-cols-2 gap-2">
            <div className="relative">
              <label
                htmlFor="history-date-from"
                className="block text-[10px] font-medium text-slate-600 mb-1"
              >
                From date
              </label>
              <input
                id="history-date-from"
                type="date"
                value={dateMode === 'range' ? fromDate : ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setFromDate(val);
                  setDateMode(val || toDate ? 'range' : 'all');
                }}
                className="w-full h-10 px-2.5 rounded-xl liquid-glass-input text-xs text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>
            <div className="relative">
              <label
                htmlFor="history-date-to"
                className="block text-[10px] font-medium text-slate-600 mb-1"
              >
                To date
              </label>
              <input
                id="history-date-to"
                type="date"
                value={dateMode === 'range' ? toDate : ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setToDate(val);
                  setDateMode(fromDate || val ? 'range' : 'all');
                }}
                className="w-full h-10 px-2.5 rounded-xl liquid-glass-input text-xs text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Quick Date Range & Origin Controls + Result Count */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-900/[0.08]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl liquid-glass-segment">
              {(
                [
                  { id: 'all', label: 'All Dates' },
                  { id: 'week', label: 'Last 7 Days' },
                  { id: 'today', label: 'Today' },
                ] as const
              ).map((tab) => {
                const active = dateMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setDateMode(tab.id);
                      setFromDate('');
                      setToDate('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white/95 text-slate-900 border border-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.12)] font-semibold'
                        : 'text-slate-600 hover:text-slate-900 border border-transparent hover:bg-white/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl liquid-glass-segment">
              {(
                [
                  { id: 'all', label: 'All Records' },
                  { id: 'user', label: 'Saved' },
                  { id: 'sample', label: 'Demo Data' },
                ] as const
              ).map((tab) => {
                const active = originFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOriginFilter(tab.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white/95 text-slate-900 border border-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.12)] font-semibold'
                        : 'text-slate-600 hover:text-slate-900 border border-transparent hover:bg-white/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
            <span>
              {filteredSessions.length}{' '}
              {filteredSessions.length === 1 ? 'session' : 'sessions'}{' '}
              <span className="text-slate-400 mx-1">·</span>{' '}
              {(matchingMinutes / 60).toFixed(1)} hrs total
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-slate-800 hover:text-blue-600 font-sans font-medium cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>
        </div>
        {isInvalidDateRange && (
          <p role="alert" className="text-xs text-amber-700 font-medium">
            Start date is after end date — swap dates or click Clear filters to view sessions.
          </p>
        )}
      </section>

      {/* Workspace Data Management Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-slate-600">
        <span>
          Showing newest sessions first{' '}
          <span className="text-slate-400 mx-1">·</span> Persisted locally in your browser
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onLoadDemoData}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 font-semibold shadow-xs ring-1 ring-amber-300/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
            Load demo data
          </button>
          {(hasDemoData || demoSessionCount > 0) && (
            <>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={onRemoveDemoData}
                className="text-amber-700 hover:text-amber-900 font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Remove demo data only
              </button>
            </>
          )}
          {sessions.length > 0 && (
            <>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              {confirmClearAll ? (
                <span className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllSessions();
                      setConfirmDeleteId(null);
                      setConfirmClearAll(false);
                    }}
                    className="text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                  >
                    Confirm clear all
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="text-slate-600 hover:text-rose-600 font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Clear all records
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Study Session List / Table */}
      <section className="rounded-2xl liquid-glass-card overflow-hidden">
        {filteredSessions.length === 0 ? (
          <div className="px-6 py-16 text-center max-w-md mx-auto">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {sessions.length === 0
                ? 'Your study history is empty'
                : 'No matching study sessions'}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {sessions.length === 0
                ? 'Log your first focused study session or load Demo Data to preview fictional example records.'
                : 'Try clearing your topic search or adjusting the subject and date range filters.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {sessions.length === 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('tracker')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Log Study Session
                  </button>
                  <button
                    type="button"
                    onClick={onLoadDemoData}
                    className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 border border-amber-600 text-white text-sm font-bold shadow-md shadow-amber-500/25 ring-2 ring-amber-300/70 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <Database className="w-4 h-4 text-white" aria-hidden="true" />
                    Load Demo Data
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/80 text-slate-800 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-900/[0.08] text-xs font-medium text-slate-600">
                    <th className="py-3.5 px-6">Date</th>
                    <th className="py-3.5 px-4">Subject</th>
                    <th className="py-3.5 px-4">Topic</th>
                    <th className="py-3.5 px-4 text-right">Duration</th>
                    <th className="py-3.5 px-4 text-right">Confidence</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.07] text-sm">
                  {filteredSessions.map((session) => {
                    const isDeleting = confirmDeleteId === session.id;
                    return (
                      <tr
                        key={session.id}
                        className="hover:bg-white/55 transition-colors"
                      >
                        <td className="py-4 px-6 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                          {formatDisplayDate(session.date)}
                          <span className="text-slate-400 mx-1.5">·</span>
                          <span
                            className={
                              session.isSample ? 'text-amber-700 font-semibold' : 'text-slate-900 font-medium'
                            }
                          >
                            {session.isSample ? 'Demo Data' : 'Saved'}
                          </span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 font-medium text-slate-900">
                            <span
                              className="w-2 h-2 rounded-xs shrink-0"
                              style={{
                                backgroundColor: getSubjectColor(session.subject),
                              }}
                              aria-hidden="true"
                            />
                            {session.subject}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-700 max-w-md">
                          <span className="line-clamp-1">{session.topic}</span>
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                          {session.durationMinutes} min
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex justify-end">
                            <StarRating
                              value={session.confidence}
                              readOnly
                              size="sm"
                            />
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          {isDeleting ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteSession(session.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium cursor-pointer transition-colors"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 rounded-lg border border-slate-900/10 bg-white/70 hover:bg-white text-slate-700 hover:text-slate-900 text-xs font-medium cursor-pointer transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(session)}
                                aria-label={`Edit session ${session.topic}`}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-950 hover:bg-white/70 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(session.id)}
                                aria-label={`Delete session ${session.topic}`}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-500/10 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="lg:hidden divide-y divide-slate-900/[0.08]">
              {filteredSessions.map((session) => {
                const isDeleting = confirmDeleteId === session.id;
                return (
                  <div key={session.id} className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                          <span
                            className="w-2 h-2 rounded-xs shrink-0"
                            style={{
                              backgroundColor: getSubjectColor(session.subject),
                            }}
                            aria-hidden="true"
                          />
                          <span className="font-medium text-slate-900 truncate">
                            {session.subject}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums whitespace-nowrap">
                            {formatDisplayDate(session.date)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              session.isSample ? 'text-amber-700 font-semibold' : 'text-slate-900 font-medium'
                            }
                          >
                            {session.isSample ? 'Demo Data' : 'Saved'}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-sm font-medium text-slate-900">
                          {session.topic}
                        </h4>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-900 shrink-0">
                        {session.durationMinutes}m
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <StarRating
                        value={session.confidence}
                        readOnly
                        size="sm"
                        showLabel
                      />

                      {isDeleting ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteSession(session.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium cursor-pointer"
                          >
                            Confirm delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 rounded-lg border border-slate-900/10 bg-white/70 hover:bg-white text-slate-700 text-xs font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(session)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/90 bg-white/60 text-xs font-medium text-slate-800 hover:bg-white cursor-pointer shadow-xs"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(session.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/90 bg-white/60 text-xs font-medium text-rose-600 hover:bg-rose-500/10 cursor-pointer shadow-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Edit Session Modal */}
      {editingSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-session-title"
        >
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-md"
            onClick={() => setEditingSession(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl liquid-glass-modal p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-900/[0.08]">
              <h3
                id="edit-session-title"
                className="font-display text-lg font-semibold text-slate-900"
              >
                Edit Study Session
              </h3>
              <button
                type="button"
                onClick={() => setEditingSession(null)}
                aria-label="Close edit dialog"
                className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-white/70 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-date"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Date
                  </label>
                  <input
                    id="edit-date"
                    type="date"
                    value={editDate}
                    onChange={(e) => {
                      setEditDate(e.target.value);
                      setEditError('');
                    }}
                    className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-duration"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Duration (minutes)
                  </label>
                  <input
                    id="edit-duration"
                    type="number"
                    min={1}
                    max={1440}
                    step={1}
                    value={editDuration}
                    onChange={(e) => {
                      setEditDuration(e.target.value);
                      setEditError('');
                    }}
                    className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-subject"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="edit-subject"
                  type="text"
                  list="edit-subject-options"
                  value={editSubject}
                  onChange={(e) => {
                    setEditSubject(e.target.value);
                    setEditError('');
                  }}
                  className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                />
                <datalist id="edit-subject-options">
                  {availableSubjects.map((subj) => (
                    <option key={subj} value={subj} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="edit-topic"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Topic
                </label>
                <input
                  id="edit-topic"
                  type="text"
                  value={editTopic}
                  onChange={(e) => {
                    setEditTopic(e.target.value);
                    setEditError('');
                  }}
                  className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Confidence Rating
                </span>
                <StarRating
                  value={editConfidence}
                  onChange={setEditConfidence}
                  size="md"
                  showLabel
                />
              </div>

              {editError && (
                <p role="alert" className="text-xs text-rose-600 font-medium">
                  {editError}
                </p>
              )}

              <div className="pt-4 border-t border-slate-900/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingSession(null)}
                  className="px-4 py-2 rounded-xl border border-slate-900/10 bg-white/70 hover:bg-white text-sm font-medium text-slate-700 hover:text-slate-950 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
