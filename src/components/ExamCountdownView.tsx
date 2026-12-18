import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  addDaysISO,
  calculateExamProgressPct,
  formatDisplayDate,
  formatLocalDateISO,
  getDaysDifferenceISO,
  getSubjectColor,
  isValidLocalISODate,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import {
  ExamItem,
  ExamSubjectProgress,
  NavigationTarget,
  PrepStatus,
  StudentProfile,
} from '../types/study';
import { dedupeStringList, validateExamInput } from '../utils/storage';

interface ExamCountdownViewProps {
  exams: ExamItem[];
  studentProfile: StudentProfile;
  legacyExamName: string;
  legacyExamDate: string;
  onAddExam: (payload: Omit<ExamItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateExam: (updated: ExamItem) => void;
  onDeleteExam: (id: string) => void;
  onQuickLogSession: (subject?: string, topic?: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

const PREP_STATUSES: PrepStatus[] = ['Not Started', 'In Progress', 'Completed'];

const STATUS_STYLE: Record<PrepStatus, string> = {
  'Not Started': 'bg-slate-100/90 text-slate-700 border-slate-300/80',
  'In Progress': 'bg-blue-50/95 text-blue-700 border-blue-200/90',
  Completed: 'bg-emerald-50/95 text-emerald-700 border-emerald-200/90',
};

export function ExamCountdownView({
  exams,
  studentProfile,
  legacyExamName,
  legacyExamDate,
  onAddExam,
  onUpdateExam,
  onDeleteExam,
  onQuickLogSession,
  onNavigate,
}: ExamCountdownViewProps) {
  const today = useMemo(() => new Date(), []);
  const defaultExamDate = useMemo(() => addDaysISO(today, 14), [today]);

  const subjectPool = useMemo(
    () =>
      dedupeStringList([
        ...studentProfile.currentSubjects,
        ...SUBJECT_OPTIONS,
      ]),
    [studentProfile.currentSubjects]
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [date, setDate] = useState(defaultExamDate);
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<PrepStatus>('Not Started');
  const [selectedSubjects, setSelectedSubjects] = useState<
    ExamSubjectProgress[]
  >([]);
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDate(defaultExamDate);
    setDescription('');
    setStatus('Not Started');
    setSelectedSubjects([]);
    setCustomSubjectInput('');
    setFormError('');
  };

  const toggleSubjectSelection = (subjectName: string) => {
    const key = subjectName.trim().toLowerCase();
    setSelectedSubjects((prev) => {
      const exists = prev.some((s) => s.subject.toLowerCase() === key);
      if (exists) {
        return prev.filter((s) => s.subject.toLowerCase() !== key);
      }
      return [...prev, { subject: subjectName.trim(), status: 'Not Started' }];
    });
  };

  const handleAddCustomSubject = () => {
    const cleaned = customSubjectInput.trim().slice(0, 80);
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    setSelectedSubjects((prev) => {
      if (prev.some((s) => s.subject.toLowerCase() === key)) return prev;
      return [...prev, { subject: cleaned, status: 'Not Started' }];
    });
    setCustomSubjectInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const validation = validateExamInput({
      name,
      date,
      subjects: selectedSubjects,
      description,
      status,
    });

    if (!validation.valid || !validation.normalized) {
      setFormError(validation.error ?? 'Please check the exam details.');
      return;
    }

    if (editingId) {
      const existing = exams.find((item) => item.id === editingId);
      if (existing) {
        onUpdateExam({
          ...existing,
          ...validation.normalized,
          isSample: false,
          updatedAt: Date.now(),
        });
        setFormSuccess(`Updated "${validation.normalized.name}".`);
        resetForm();
        return;
      }
    }

    onAddExam(validation.normalized);
    setFormSuccess(`Added "${validation.normalized.name}" to Exam Countdown.`);
    resetForm();
  };

  const startEdit = (exam: ExamItem) => {
    setEditingId(exam.id);
    setName(exam.name);
    setDate(exam.date);
    setDescription(exam.description);
    setStatus(exam.status);
    setSelectedSubjects(exam.subjects.map((s) => ({ ...s })));
    setFormError('');
    setFormSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateOverallStatus = (exam: ExamItem, nextStatus: PrepStatus) => {
    onUpdateExam({
      ...exam,
      status: nextStatus,
      updatedAt: Date.now(),
    });
  };

  const handleUpdateSubjectStatus = (
    exam: ExamItem,
    subjectName: string,
    nextStatus: PrepStatus
  ) => {
    const nextSubjects = exam.subjects.map((s) =>
      s.subject === subjectName ? { ...s, status: nextStatus } : s
    );
    const allCompleted =
      nextSubjects.length > 0 &&
      nextSubjects.every((s) => s.status === 'Completed');
    const anyActive = nextSubjects.some(
      (s) => s.status === 'In Progress' || s.status === 'Completed'
    );
    const derivedOverall: PrepStatus = allCompleted
      ? 'Completed'
      : anyActive
      ? 'In Progress'
      : 'Not Started';

    onUpdateExam({
      ...exam,
      subjects: nextSubjects,
      status: derivedOverall,
      updatedAt: Date.now(),
    });
  };

  const canOfferLegacyImport = useMemo(() => {
    const cleanName = legacyExamName.trim();
    if (!cleanName || !isValidLocalISODate(legacyExamDate)) return false;
    return !exams.some(
      (e) =>
        e.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        e.date === legacyExamDate
    );
  }, [exams, legacyExamName, legacyExamDate]);

  const handleImportLegacyMilestone = () => {
    const defaultSubjects =
      studentProfile.currentSubjects.length > 0
        ? studentProfile.currentSubjects.slice(0, 3)
        : [SUBJECT_OPTIONS[0], SUBJECT_OPTIONS[1]];
    onAddExam({
      name: legacyExamName.trim(),
      date: legacyExamDate,
      subjects: defaultSubjects.map((s) => ({
        subject: s,
        status: 'Not Started',
      })),
      description: 'Imported from Goals exam milestone.',
      status: 'Not Started',
    });
    setFormSuccess(
      `Imported "${legacyExamName.trim()}" into Exam Countdown.`
    );
  };

  // Chronological sorting: upcoming ascending (0+ days first), then passed exams most-recent first
  const { upcomingExams, pastExams, approachingSoonCount, completedCount } =
    useMemo(() => {
      const enriched = exams.map((exam) => ({
        exam,
        daysRemaining: getDaysDifferenceISO(exam.date, today) ?? 0,
      }));

      const upcoming = enriched
        .filter((item) => item.daysRemaining >= 0)
        .sort((a, b) => a.daysRemaining - b.daysRemaining);

      const past = enriched
        .filter((item) => item.daysRemaining < 0)
        .sort((a, b) => b.daysRemaining - a.daysRemaining);

      const approaching = upcoming.filter(
        (item) => item.daysRemaining <= 7 && item.exam.status !== 'Completed'
      ).length;

      const completed = exams.filter((e) => e.status === 'Completed').length;

      return {
        upcomingExams: upcoming,
        pastExams: past,
        approachingSoonCount: approaching,
        completedCount: completed,
      };
    }, [exams, today]);

  const nextUpcoming = upcomingExams[0] ?? null;

  return (
    <div className="space-y-8">
      {/* Top KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-slate-600">
            Upcoming Exams
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {upcomingExams.length}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            {exams.length} total tracked
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-amber-700">
            Approaching Soon (&le; 7d)
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {approachingSoonCount}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Highlighted for priority prep
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-blue-700">
            Next Exam Countdown
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {nextUpcoming
              ? nextUpcoming.daysRemaining === 0
                ? 'Today'
                : `${nextUpcoming.daysRemaining}d`
              : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-600 truncate">
            {nextUpcoming
              ? nextUpcoming.exam.name
              : 'No upcoming exam added'}
          </div>
        </div>

        <div className="rounded-2xl liquid-glass-card p-5">
          <div className="text-xs font-medium text-emerald-700">
            Completed Prep
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {completedCount}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Marked preparation completed
          </div>
        </div>
      </section>

      {/* Optional Goals Milestone Integration Notice */}
      {canOfferLegacyImport && (
        <section className="rounded-2xl liquid-glass-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-blue-200/80">
          <div className="flex items-start gap-3">
            <Sparkles
              className="w-5 h-5 text-blue-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Goals milestone found: {legacyExamName}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Scheduled for {formatDisplayDate(legacyExamDate)} in Goals. Import
                it here to manage per-subject preparation progress.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleImportLegacyMilestone}
            className="px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
          >
            Import to Exam Countdown
          </button>
        </section>
      )}

      {/* Main Split: Add/Edit Exam Form + Chronological Exam Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Exam Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl liquid-glass-card p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {editingId ? 'Edit Exam' : 'Add New Exam'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Track exam dates and subject-level preparation status.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Cancel edit
              </button>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50/90 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex items-start gap-2"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50/90 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800 flex items-start gap-2"
            >
              <CheckCircle2
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{formSuccess}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="exam-name-field"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Exam Name *
            </label>
            <input
              id="exam-name-field"
              type="text"
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Semester 4 Final Examinations"
              className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="exam-date-field"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Exam Date *
              </label>
              <input
                id="exam-date-field"
                type="date"
                min={formatLocalDateISO(
                  new Date(today.getFullYear() - 1, 0, 1)
                )}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
            </div>

            <div>
              <label
                htmlFor="exam-status-field"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Preparation Status
              </label>
              <select
                id="exam-status-field"
                value={status}
                onChange={(e) => setStatus(e.target.value as PrepStatus)}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              >
                {PREP_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subjects Included */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Subjects Included * ({selectedSubjects.length} selected)
              </span>
              {studentProfile.currentSubjects.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedSubjects(
                      studentProfile.currentSubjects.map((s) => ({
                        subject: s,
                        status: 'Not Started',
                      }))
                    )
                  }
                  className="text-[11px] font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Use profile subjects
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {subjectPool.map((subj) => {
                const isSelected = selectedSubjects.some(
                  (s) => s.subject.toLowerCase() === subj.toLowerCase()
                );
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggleSubjectSelection(subj)}
                    aria-pressed={isSelected}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'liquid-glass-segment text-slate-700 hover:text-slate-950 hover:bg-white/80'
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}

              {/* Custom selected subjects not in preset pool */}
              {selectedSubjects
                .filter(
                  (s) =>
                    !subjectPool.some(
                      (p) => p.toLowerCase() === s.subject.toLowerCase()
                    )
                )
                .map((custom) => (
                  <button
                    key={custom.subject}
                    type="button"
                    onClick={() => toggleSubjectSelection(custom.subject)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    {custom.subject}
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                ))}
            </div>

            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                maxLength={80}
                value={customSubjectInput}
                onChange={(e) => setCustomSubjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSubject();
                  }
                }}
                placeholder="Add custom subject..."
                className="flex-1 h-9 px-3 rounded-xl liquid-glass-input text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
              <button
                type="button"
                onClick={handleAddCustomSubject}
                className="px-3 h-9 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="exam-desc-field"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Description (Optional)
            </label>
            <textarea
              id="exam-desc-field"
              rows={2}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Syllabus scope, exam format, or room notes..."
              className="w-full px-3 py-2 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {editingId ? 'Save Exam Changes' : 'Add Exam'}
          </button>
        </form>

        {/* Exam Countdown List */}
        <div className="lg:col-span-7 space-y-6">
          {exams.length === 0 ? (
            <div className="rounded-2xl liquid-glass-card p-8 sm:p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/85 border border-white mx-auto flex items-center justify-center shadow-xs">
                <CalendarClock
                  className="w-6 h-6 text-blue-600"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                No exams added yet
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Add your upcoming exams using the form to monitor remaining days,
                approaching deadlines, and subject-by-subject preparation progress.
              </p>
            </div>
          ) : (
            <>
              {/* Upcoming Exams Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Upcoming Exams ({upcomingExams.length})
                  </h3>
                  <span className="text-xs text-slate-600">
                    Sorted chronologically
                  </span>
                </div>

                {upcomingExams.length === 0 ? (
                  <div className="rounded-2xl liquid-glass-card p-6 text-sm text-slate-600">
                    No upcoming exams remaining. Add a new exam or review past
                    exams below.
                  </div>
                ) : (
                  upcomingExams.map(({ exam, daysRemaining }) => {
                    const progressPct = calculateExamProgressPct(exam);
                    const isSoon =
                      daysRemaining <= 7 && exam.status !== 'Completed';
                    const isToday = daysRemaining === 0;

                    return (
                      <article
                        key={exam.id}
                        className={`rounded-2xl liquid-glass-card p-5 sm:p-6 space-y-4 ${
                          isSoon
                            ? 'ring-2 ring-amber-400/75 bg-amber-50/35'
                            : ''
                        }`}
                      >
                        {/* Header row */}
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-display text-lg font-semibold text-slate-900">
                                {exam.name}
                              </h4>
                              {exam.isSample && (
                                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-100/90 text-amber-900 border border-amber-300/80">
                                  Demo Data
                                </span>
                              )}
                              {isToday && (
                                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                                  Exam Day Today
                                </span>
                              )}
                              {!isToday && isSoon && (
                                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                                  Approaching Soon
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                                <Clock3
                                  className="w-3.5 h-3.5 text-blue-600"
                                  aria-hidden="true"
                                />
                                {formatDisplayDate(exam.date)}
                              </span>
                              <span>·</span>
                              <span className="font-medium text-slate-700">
                                {exam.subjects.length}{' '}
                                {exam.subjects.length === 1
                                  ? 'subject'
                                  : 'subjects'}
                              </span>
                            </div>

                            {exam.description && (
                              <p className="text-xs text-slate-700 leading-relaxed pt-1">
                                {exam.description}
                              </p>
                            )}
                          </div>

                          {/* Countdown badge */}
                          <div className="text-right shrink-0">
                            <div
                              className={`font-display text-3xl font-bold tabular-nums leading-none ${
                                isSoon ? 'text-amber-700' : 'text-slate-900'
                              }`}
                            >
                              {isToday ? 'Today' : `${daysRemaining}d`}
                            </div>
                            <div className="mt-1 text-[11px] text-slate-600">
                              {isToday
                                ? 'Scheduled today'
                                : daysRemaining === 1
                                ? 'day remaining'
                                : 'days remaining'}
                            </div>
                          </div>
                        </div>

                        {/* Overall Preparation Progress + Status Selector */}
                        <div className="pt-3 border-t border-slate-900/[0.08] space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs font-medium text-slate-700">
                              Preparation Progress:{' '}
                              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                                {progressPct}%
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <label
                                htmlFor={`overall-status-${exam.id}`}
                                className="text-[11px] text-slate-600"
                              >
                                Overall:
                              </label>
                              <select
                                id={`overall-status-${exam.id}`}
                                value={exam.status}
                                onChange={(e) =>
                                  handleUpdateOverallStatus(
                                    exam,
                                    e.target.value as PrepStatus
                                  )
                                }
                                className={`h-7 px-2 rounded-lg border text-xs font-medium focus:outline-none cursor-pointer ${STATUS_STYLE[exam.status]}`}
                              >
                                {PREP_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div
                            className="h-2 w-full rounded-full bg-slate-900/[0.08] overflow-hidden"
                            role="progressbar"
                            aria-valuenow={progressPct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`${exam.name} preparation progress`}
                          >
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                progressPct === 100
                                  ? 'bg-emerald-600'
                                  : isSoon
                                  ? 'bg-amber-500'
                                  : 'bg-blue-600'
                              }`}
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </div>

                        {/* Per-Subject Preparation Management */}
                        <div className="space-y-2">
                          <div className="text-xs font-semibold text-slate-700">
                            Subject Preparation Breakdown
                          </div>
                          <div className="divide-y divide-slate-900/[0.07] rounded-xl bg-white/55 border border-white/80 px-3.5">
                            {exam.subjects.map((subjItem) => (
                              <div
                                key={subjItem.subject}
                                className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                                    style={{
                                      backgroundColor: getSubjectColor(
                                        subjItem.subject
                                      ),
                                    }}
                                    aria-hidden="true"
                                  />
                                  <span className="text-xs font-medium text-slate-800 truncate">
                                    {subjItem.subject}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <select
                                    aria-label={`Preparation status for ${subjItem.subject}`}
                                    value={subjItem.status}
                                    onChange={(e) =>
                                      handleUpdateSubjectStatus(
                                        exam,
                                        subjItem.subject,
                                        e.target.value as PrepStatus
                                      )
                                    }
                                    className={`h-7 px-2 rounded-lg border text-[11px] font-medium cursor-pointer focus:outline-none ${STATUS_STYLE[subjItem.status]}`}
                                  >
                                    {PREP_STATUSES.map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </select>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onQuickLogSession(
                                        subjItem.subject,
                                        `${exam.name} prep`
                                      )
                                    }
                                    className="px-2 py-1 rounded-lg liquid-glass-segment hover:bg-white/85 text-[11px] font-medium text-slate-700 hover:text-blue-600 cursor-pointer"
                                  >
                                    Study
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Actions Row */}
                        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/[0.06]">
                          <button
                            type="button"
                            onClick={() => onNavigate('revisions')}
                            className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                          >
                            Plan revisions for this exam &rarr;
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(exam)}
                              className="px-2.5 py-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-xs font-medium text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              Edit
                            </button>

                            {confirmDeleteId === exam.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteExam(exam.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 rounded-lg liquid-glass-segment text-xs text-slate-700 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(exam.id)}
                                className="px-2.5 py-1.5 rounded-lg liquid-glass-segment hover:bg-rose-50 hover:text-rose-700 text-xs font-medium text-slate-600 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              {/* Past Exams Section */}
              {pastExams.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="font-display text-base font-semibold text-slate-700">
                    Past Exams ({pastExams.length})
                  </h3>

                  {pastExams.map(({ exam, daysRemaining }) => {
                    const daysAgo = Math.abs(daysRemaining);
                    const progressPct = calculateExamProgressPct(exam);
                    return (
                      <article
                        key={exam.id}
                        className="rounded-2xl liquid-glass-card p-5 space-y-3 opacity-90"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-display text-base font-semibold text-slate-900">
                                {exam.name}
                              </h4>
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-200/80 text-slate-700">
                                Exam date has passed ({daysAgo}{' '}
                                {daysAgo === 1 ? 'day' : 'days'} ago)
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
                              Held on {formatDisplayDate(exam.date)} ·{' '}
                              {progressPct}% prep recorded · Status:{' '}
                              {exam.status}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(exam)}
                              className="px-2.5 py-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-xs font-medium text-slate-700 cursor-pointer"
                            >
                              Edit
                            </button>
                            {confirmDeleteId === exam.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteExam(exam.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 rounded-lg liquid-glass-segment text-xs text-slate-700 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(exam.id)}
                                className="px-2.5 py-1.5 rounded-lg liquid-glass-segment hover:bg-rose-50 hover:text-rose-700 text-xs font-medium text-slate-600 cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
