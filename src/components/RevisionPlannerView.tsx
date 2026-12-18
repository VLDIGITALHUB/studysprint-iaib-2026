import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  List,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  addDaysISO,
  formatDisplayDate,
  formatLocalDateISO,
  getDaysDifferenceISO,
  getSubjectColor,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import {
  NavigationTarget,
  RevisionItem,
  RevisionStatus,
  StudentProfile,
} from '../types/study';
import { dedupeStringList, validateRevisionInput } from '../utils/storage';

interface RevisionPlannerViewProps {
  revisions: RevisionItem[];
  studentProfile: StudentProfile;
  onAddRevision: (
    payload: Omit<RevisionItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => void;
  onUpdateRevision: (updated: RevisionItem) => void;
  onDeleteRevision: (id: string) => void;
  onQuickLogSession: (subject?: string, topic?: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

type RevisionFilter = 'all' | 'pending' | 'completed' | 'overdue';
type RevisionViewMode = 'list' | 'calendar';

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function RevisionPlannerView({
  revisions,
  studentProfile,
  onAddRevision,
  onUpdateRevision,
  onDeleteRevision,
  onQuickLogSession,
  onNavigate,
}: RevisionPlannerViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatLocalDateISO(today), [today]);
  const defaultNextDate = useMemo(() => addDaysISO(today, 2), [today]);

  const subjectOptions = useMemo(
    () =>
      dedupeStringList([
        ...studentProfile.currentSubjects,
        ...SUBJECT_OPTIONS,
        ...revisions.map((r) => r.subject),
      ]),
    [studentProfile.currentSubjects, revisions]
  );

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subjectChoice, setSubjectChoice] = useState(
    subjectOptions[0] ?? SUBJECT_OPTIONS[0]
  );
  const [customSubject, setCustomSubject] = useState('');
  const [useCustomSubject, setUseCustomSubject] = useState(false);
  const [topic, setTopic] = useState('');
  const [nextRevisionDate, setNextRevisionDate] = useState(defaultNextDate);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<RevisionStatus>('Pending');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Filters & view state
  const [filterMode, setFilterMode] = useState<RevisionFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [viewMode, setViewMode] = useState<RevisionViewMode>('list');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Calendar view month state
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [selectedCalDate, setSelectedCalDate] = useState(todayISO);

  const resetForm = (keepSubject = false) => {
    setEditingId(null);
    if (!keepSubject) {
      setUseCustomSubject(false);
      setCustomSubject('');
      setSubjectChoice(subjectOptions[0] ?? SUBJECT_OPTIONS[0]);
    }
    setTopic('');
    setNextRevisionDate(defaultNextDate);
    setNotes('');
    setStatus('Pending');
    setFormError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const resolvedSubject = useCustomSubject
      ? customSubject.trim()
      : subjectChoice.trim();

    const validation = validateRevisionInput({
      subject: resolvedSubject,
      topic,
      nextRevisionDate,
      notes,
      status,
    });

    if (!validation.valid || !validation.normalized) {
      setFormError(validation.error ?? 'Please complete the required fields.');
      return;
    }

    if (editingId) {
      const existing = revisions.find((r) => r.id === editingId);
      if (existing) {
        onUpdateRevision({
          ...existing,
          ...validation.normalized,
          isSample: false,
          updatedAt: Date.now(),
        });
        setFormSuccess(
          `Updated revision task "${validation.normalized.topic}".`
        );
        resetForm(false);
        return;
      }
    }

    onAddRevision(validation.normalized);
    setFormSuccess(
      `Scheduled revision for "${validation.normalized.topic}" (${validation.normalized.subject}).`
    );
    resetForm(true); // Keep selected subject handy for adding multiple chapters under same subject
  };

  const startEdit = (item: RevisionItem) => {
    setEditingId(item.id);
    if (subjectOptions.includes(item.subject)) {
      setUseCustomSubject(false);
      setSubjectChoice(item.subject);
      setCustomSubject('');
    } else {
      setUseCustomSubject(true);
      setCustomSubject(item.subject);
    }
    setTopic(item.topic);
    setNextRevisionDate(item.nextRevisionDate);
    setNotes(item.notes);
    setStatus(item.status);
    setFormError('');
    setFormSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleStatus = (item: RevisionItem) => {
    onUpdateRevision({
      ...item,
      status: item.status === 'Completed' ? 'Pending' : 'Completed',
      updatedAt: Date.now(),
    });
  };

  const isOverdue = (item: RevisionItem) =>
    item.status === 'Pending' && item.nextRevisionDate < todayISO;

  // Derived categorized lists & KPIs
  const {
    overdueItems,
    todayItems,
    upcomingItems,
    completedCount,
    pendingCount,
    sortedFiltered,
  } = useMemo(() => {
    const sorted = [...revisions].sort((a, b) => {
      if (a.nextRevisionDate !== b.nextRevisionDate) {
        return a.nextRevisionDate < b.nextRevisionDate ? -1 : 1;
      }
      return a.createdAt - b.createdAt;
    });

    const overdue = sorted.filter(
      (r) => r.status === 'Pending' && r.nextRevisionDate < todayISO
    );
    const dueToday = sorted.filter(
      (r) => r.status === 'Pending' && r.nextRevisionDate === todayISO
    );
    const upcoming = sorted.filter(
      (r) => r.status === 'Pending' && r.nextRevisionDate > todayISO
    );

    const filtered = sorted.filter((r) => {
      if (subjectFilter !== 'all' && r.subject !== subjectFilter) {
        return false;
      }
      if (filterMode === 'pending') return r.status === 'Pending';
      if (filterMode === 'completed') return r.status === 'Completed';
      if (filterMode === 'overdue') {
        return r.status === 'Pending' && r.nextRevisionDate < todayISO;
      }
      return true;
    });

    return {
      overdueItems: overdue,
      todayItems: dueToday,
      upcomingItems: upcoming,
      completedCount: revisions.filter((r) => r.status === 'Completed').length,
      pendingCount: revisions.filter((r) => r.status === 'Pending').length,
      sortedFiltered: filtered,
    };
  }, [revisions, todayISO, filterMode, subjectFilter]);

  // Calendar Grid Builder for Revision Dates
  const calendarGrid = useMemo(() => {
    const firstOfMonth = new Date(calYear, calMonth, 1);
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const firstDowMon = (firstOfMonth.getDay() + 6) % 7;
    const totalCells = Math.ceil((firstDowMon + daysInMonth) / 7) * 7;
    const gridStart = new Date(calYear, calMonth, 1 - firstDowMon);

    const byDate = new Map<string, RevisionItem[]>();
    for (const item of sortedFiltered) {
      const list = byDate.get(item.nextRevisionDate) ?? [];
      list.push(item);
      byDate.set(item.nextRevisionDate, list);
    }

    return Array.from({ length: totalCells }, (_, idx) => {
      const d = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + idx
      );
      const iso = formatLocalDateISO(d);
      const items = byDate.get(iso) ?? [];
      return {
        date: iso,
        dayOfMonth: d.getDate(),
        inCurrentMonth:
          d.getFullYear() === calYear && d.getMonth() === calMonth,
        isToday: iso === todayISO,
        items,
      };
    });
  }, [calYear, calMonth, sortedFiltered, todayISO]);

  const selectedDayTasks = useMemo(
    () =>
      sortedFiltered.filter((r) => r.nextRevisionDate === selectedCalDate),
    [sortedFiltered, selectedCalDate]
  );

  const viewedMonthLabel = useMemo(
    () =>
      new Date(calYear, calMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    [calYear, calMonth]
  );

  const renderDateBadge = (item: RevisionItem) => {
    if (item.status === 'Completed') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
          Completed
        </span>
      );
    }
    const diff = getDaysDifferenceISO(item.nextRevisionDate, today) ?? 0;
    if (diff < 0) {
      const daysLate = Math.abs(diff);
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
          Overdue ({daysLate}d)
        </span>
      );
    }
    if (diff === 0) {
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
          Due Today
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
        In {diff}d
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Top KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-rose-700">
            Overdue Revisions
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {overdueItems.length}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Needs immediate review
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-amber-700">
            Due Today
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {todayItems.length}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Scheduled for {formatDisplayDate(todayISO)}
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-blue-700">
            Upcoming Revisions
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {upcomingItems.length}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            {pendingCount} pending total
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-emerald-700">
            Completed
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {completedCount}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            {revisions.length} total tasks
          </div>
        </div>
      </section>

      {/* Today & Overdue Quick Action Strip (when items exist) */}
      {(overdueItems.length > 0 || todayItems.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {overdueItems.length > 0 && (
            <div className="rounded-2xl liquid-glass-card p-5 border-rose-200/90 bg-rose-50/35 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-rose-900 inline-flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Overdue Revisions ({overdueItems.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setFilterMode('overdue');
                    setViewMode('list');
                  }}
                  className="text-xs font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
                >
                  Filter overdue
                </button>
              </div>
              <div className="space-y-2">
                {overdueItems.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-white/80 border border-white px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {item.topic}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate">
                        {item.subject} · Due{' '}
                        {formatDisplayDate(item.nextRevisionDate)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStatus(item)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                    >
                      Mark Done
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {todayItems.length > 0 && (
            <div className="rounded-2xl liquid-glass-card p-5 border-amber-200/90 bg-amber-50/30 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-slate-900 inline-flex items-center gap-2">
                  <Clock3 className="w-4 h-4 text-amber-600" />
                  Today&apos;s Revision Tasks ({todayItems.length})
                </h2>
                <span className="text-xs font-mono text-slate-600">
                  {formatDisplayDate(todayISO)}
                </span>
              </div>
              <div className="space-y-2">
                {todayItems.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-white/80 border border-white px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {item.topic}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate">
                        {item.subject}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onQuickLogSession(item.subject, `Revise: ${item.topic}`)
                        }
                        className="px-2.5 py-1 rounded-lg liquid-glass-segment text-[11px] font-medium text-slate-700 hover:text-blue-600 cursor-pointer"
                      >
                        Study
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(item)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Complete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Main Split: Add/Edit Revision Task Form + Schedule List / Calendar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl liquid-glass-card p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {editingId ? 'Edit Revision Task' : 'Add Revision Task'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Schedule multiple chapters or topics under any subject.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm(false)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Cancel
              </button>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50/90 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50/90 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800 flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formSuccess}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="rev-subject-field"
                className="text-xs font-semibold text-slate-700"
              >
                Subject *
              </label>
              <button
                type="button"
                onClick={() => setUseCustomSubject((v) => !v)}
                className="text-[11px] font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                {useCustomSubject ? 'Choose from list' : '+ Custom subject'}
              </button>
            </div>

            {useCustomSubject ? (
              <input
                id="rev-subject-field"
                type="text"
                maxLength={80}
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="Enter custom subject name..."
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
            ) : (
              <select
                id="rev-subject-field"
                value={subjectChoice}
                onChange={(e) => setSubjectChoice(e.target.value)}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              >
                {subjectOptions.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label
              htmlFor="rev-topic-field"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Topic / Chapter *
            </label>
            <input
              id="rev-topic-field"
              type="text"
              maxLength={140}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Chapter 5 — Deadlocks & Banker's Algorithm"
              className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="rev-date-field"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Next Revision Date *
              </label>
              <input
                id="rev-date-field"
                type="date"
                value={nextRevisionDate}
                onChange={(e) => setNextRevisionDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
            </div>

            <div>
              <label
                htmlFor="rev-status-field"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Status
              </label>
              <select
                id="rev-status-field"
                value={status}
                onChange={(e) => setStatus(e.target.value as RevisionStatus)}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Quick date presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-600 mr-1">Quick date:</span>
            {[
              { label: 'Today', offset: 0 },
              { label: 'Tomorrow', offset: 1 },
              { label: '+3 days', offset: 3 },
              { label: '+7 days', offset: 7 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setNextRevisionDate(addDaysISO(today, preset.offset))
                }
                className="px-2 py-1 rounded-lg liquid-glass-segment hover:bg-white/85 text-[11px] font-medium text-slate-700 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="rev-notes-field"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Notes (Optional)
            </label>
            <textarea
              id="rev-notes-field"
              rows={2}
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key formulas, problem numbers, or weak sub-topics..."
              className="w-full px-3 py-2 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {editingId ? 'Save Revision Changes' : 'Add Revision Task'}
          </button>
        </form>

        {/* Right Panel: Filters + List / Calendar View */}
        <div className="lg:col-span-7 space-y-5">
          {/* Toolbar */}
          <div className="rounded-2xl liquid-glass-card p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Filter Status Tabs */}
              <div className="inline-flex flex-wrap items-center gap-1 liquid-glass-segment rounded-xl p-1">
                {(
                  [
                    { id: 'all', label: `All (${revisions.length})` },
                    { id: 'pending', label: `Pending (${pendingCount})` },
                    {
                      id: 'overdue',
                      label: `Overdue (${overdueItems.length})`,
                    },
                    { id: 'completed', label: `Completed (${completedCount})` },
                  ] as const
                ).map((tab) => {
                  const active = filterMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilterMode(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        active
                          ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* List / Calendar View Toggle */}
              <div className="inline-flex items-center gap-1 liquid-glass-segment rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <List className="w-3.5 h-3.5" aria-hidden="true" />
                  List
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('calendar')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'calendar'
                      ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                  Calendar
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="rev-subject-filter"
                  className="text-xs text-slate-600"
                >
                  Subject:
                </label>
                <select
                  id="rev-subject-filter"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="h-8 px-2.5 rounded-lg liquid-glass-input text-xs text-slate-900 focus:outline-none"
                >
                  <option value="all">All Subjects</option>
                  {subjectOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <span className="text-xs text-slate-600">
                Sorted by upcoming revision date
              </span>
            </div>
          </div>

          {/* Empty State or Content */}
          {revisions.length === 0 ? (
            <div className="rounded-2xl liquid-glass-card p-8 sm:p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/85 border border-white mx-auto flex items-center justify-center shadow-xs">
                <RefreshCw
                  className="w-6 h-6 text-blue-600"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                No revision tasks scheduled yet
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Add topics or chapters you want to revisit on specific dates.
                Overdue and today&apos;s revisions will automatically surface here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('alerts')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Or check Smart Alerts for low-confidence topics &rarr;
              </button>
            </div>
          ) : viewMode === 'list' ? (
            sortedFiltered.length === 0 ? (
              <div className="rounded-2xl liquid-glass-card p-8 text-center space-y-2">
                <p className="text-sm font-medium text-slate-800">
                  No revision tasks match the selected filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilterMode('all');
                    setSubjectFilter('all');
                  }}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedFiltered.map((item) => {
                  const overdue = isOverdue(item);
                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl liquid-glass-card p-5 space-y-3 ${
                        overdue
                          ? 'ring-2 ring-rose-400/75 bg-rose-50/35'
                          : item.status === 'Completed'
                          ? 'opacity-80'
                          : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => toggleStatus(item)}
                            aria-label={
                              item.status === 'Completed'
                                ? `Mark "${item.topic}" as Pending`
                                : `Mark "${item.topic}" as Completed`
                            }
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                              item.status === 'Completed'
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white/90 border-slate-300 hover:border-blue-500'
                            }`}
                          >
                            {item.status === 'Completed' && (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4
                                className={`font-display text-base font-semibold ${
                                  item.status === 'Completed'
                                    ? 'line-through text-slate-500'
                                    : 'text-slate-900'
                                }`}
                              >
                                {item.topic}
                              </h4>
                              {renderDateBadge(item)}
                              {item.isSample && (
                                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-100/90 text-amber-900 border border-amber-300/80">
                                  Demo Data
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
                              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                                <span
                                  className="w-2 h-2 rounded-xs"
                                  style={{
                                    backgroundColor: getSubjectColor(
                                      item.subject
                                    ),
                                  }}
                                />
                                {item.subject}
                              </span>
                              <span>·</span>
                              <span className="font-mono tabular-nums">
                                Revision date:{' '}
                                {formatDisplayDate(item.nextRevisionDate)}
                              </span>
                            </div>

                            {item.notes && (
                              <p className="mt-2 text-xs text-slate-700 leading-relaxed bg-white/55 border border-white/80 rounded-lg px-3 py-2">
                                {item.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onQuickLogSession(
                                item.subject,
                                `Revise: ${item.topic}`
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-xs font-medium text-blue-600 cursor-pointer"
                          >
                            Log Session
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            aria-label={`Edit ${item.topic}`}
                            className="p-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-slate-700 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteId === item.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteRevision(item.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded-lg liquid-glass-segment text-xs text-slate-700 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={`Delete ${item.topic}`}
                              className="p-1.5 rounded-lg liquid-glass-segment hover:bg-rose-50 hover:text-rose-700 text-slate-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : (
            /* Calendar View */
            <div className="rounded-2xl liquid-glass-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Revision Calendar — {viewedMonthLabel}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (calMonth === 0) {
                        setCalYear((y) => y - 1);
                        setCalMonth(11);
                      } else {
                        setCalMonth((m) => m - 1);
                      }
                    }}
                    aria-label="Previous month"
                    className="p-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-slate-700 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (calMonth === 11) {
                        setCalYear((y) => y + 1);
                        setCalMonth(0);
                      } else {
                        setCalMonth((m) => m + 1);
                      }
                    }}
                    aria-label="Next month"
                    className="p-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-slate-700 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center">
                {WEEKDAY_HEADERS.map((h) => (
                  <div
                    key={h}
                    className="text-[11px] font-semibold text-slate-500 uppercase py-1"
                  >
                    {h}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarGrid.map((cell) => {
                  const hasOverdue = cell.items.some(isOverdue);
                  const hasPending = cell.items.some(
                    (i) => i.status === 'Pending'
                  );
                  const isSelected = selectedCalDate === cell.date;

                  return (
                    <button
                      key={cell.date}
                      type="button"
                      onClick={() => setSelectedCalDate(cell.date)}
                      className={`min-h-[54px] rounded-xl border p-1.5 flex flex-col justify-between text-left cursor-pointer transition-colors ${
                        !cell.inCurrentMonth
                          ? 'bg-white/25 border-white/40 text-slate-400'
                          : hasOverdue
                          ? 'bg-rose-50/90 border-rose-300 text-rose-900'
                          : hasPending
                          ? 'bg-blue-50/90 border-blue-200 text-blue-900'
                          : 'bg-white/60 border-white/85 text-slate-700 hover:bg-white/85'
                      } ${cell.isToday ? 'ring-2 ring-slate-900/50' : ''} ${
                        isSelected ? 'ring-2 ring-blue-600' : ''
                      }`}
                    >
                      <span className="text-[11px] font-mono font-semibold tabular-nums">
                        {cell.dayOfMonth}
                      </span>
                      {cell.items.length > 0 && (
                        <span className="text-[10px] font-semibold px-1 rounded bg-white/80 text-slate-800 w-fit">
                          {cell.items.length}{' '}
                          {cell.items.length === 1 ? 'task' : 'tasks'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selected day task drawer */}
              <div className="pt-3 border-t border-slate-900/[0.08] space-y-2.5">
                <div className="text-xs font-semibold text-slate-800">
                  Tasks on {formatDisplayDate(selectedCalDate)} (
                  {selectedDayTasks.length})
                </div>
                {selectedDayTasks.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    No revision tasks scheduled on this date matching current
                    filters.
                  </p>
                ) : (
                  selectedDayTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-xl bg-white/75 border border-white px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-900 truncate">
                            {task.topic}
                          </span>
                          {renderDateBadge(task)}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {task.subject}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStatus(task)}
                        className="px-2.5 py-1 rounded-lg liquid-glass-segment text-[11px] font-semibold text-slate-800 cursor-pointer shrink-0"
                      >
                        {task.status === 'Completed'
                          ? 'Mark Pending'
                          : 'Complete'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
