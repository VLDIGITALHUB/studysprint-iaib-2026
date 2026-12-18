import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  PlusCircle,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatDisplayDate,
  formatLocalDateISO,
  getSubjectColor,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import { NavigationTarget, StudentProfile, StudySession } from '../types/study';
import { dedupeStringList, validateSessionInput } from '../utils/storage';
import { StarRating } from './StarRating';
import { SubjectPerformanceView } from './SubjectPerformanceView';

interface StudyTrackerViewProps {
  sessions: StudySession[];
  studentProfile: StudentProfile;
  profileSubjects?: string[];
  prefillSubject?: string;
  prefillTopic?: string;
  onAddSession: (session: Omit<StudySession, 'id' | 'createdAt'>) => void;
  onNavigate: (page: NavigationTarget) => void;
}

const DURATION_PRESETS = [25, 45, 60, 90, 120];
const CUSTOM_SUBJECT_VALUE = '__custom__';

export function StudyTrackerView({
  sessions,
  studentProfile,
  profileSubjects = [],
  prefillSubject,
  prefillTopic,
  onAddSession,
  onNavigate,
}: StudyTrackerViewProps) {
  const availableSubjectOptions = useMemo(
    () => dedupeStringList([...profileSubjects, ...SUBJECT_OPTIONS]),
    [profileSubjects]
  );

  const [date, setDate] = useState<string>(() => formatLocalDateISO(new Date()));
  const [subjectChoice, setSubjectChoice] = useState<string>(() => {
    if (!prefillSubject) return availableSubjectOptions[0] ?? SUBJECT_OPTIONS[0];
    return availableSubjectOptions.includes(prefillSubject)
      ? prefillSubject
      : CUSTOM_SUBJECT_VALUE;
  });
  const [customSubject, setCustomSubject] = useState<string>(() =>
    prefillSubject && !availableSubjectOptions.includes(prefillSubject)
      ? prefillSubject
      : ''
  );
  const [topic, setTopic] = useState<string>(prefillTopic || '');
  const [durationMinutes, setDurationMinutes] = useState<string>('60');
  const [confidence, setConfidence] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<string>('');
  const lastSubmittedRef = useRef<{ key: string; at: number } | null>(null);

  const applyPrefillAndScrollToForm = (subj?: string, top?: string) => {
    if (subj) {
      if (availableSubjectOptions.includes(subj)) {
        setSubjectChoice(subj);
        setCustomSubject('');
      } else {
        setSubjectChoice(CUSTOM_SUBJECT_VALUE);
        setCustomSubject(subj);
      }
    }
    if (top !== undefined) {
      setTopic(top);
    }
    setErrorMsg('');
    setSavedNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (prefillSubject) {
      if (availableSubjectOptions.includes(prefillSubject)) {
        setSubjectChoice(prefillSubject);
        setCustomSubject('');
      } else {
        setSubjectChoice(CUSTOM_SUBJECT_VALUE);
        setCustomSubject(prefillSubject);
      }
    }
    if (prefillTopic) {
      setTopic(prefillTopic);
    }
  }, [prefillSubject, prefillTopic, availableSubjectOptions]);

  const effectiveSubject =
    subjectChoice === CUSTOM_SUBJECT_VALUE ? customSubject : subjectChoice;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedNotice('');

    const validation = validateSessionInput({
      date,
      subject: effectiveSubject,
      topic,
      durationMinutes,
      confidence,
    });

    if (!validation.valid || !validation.normalized) {
      setErrorMsg(validation.error ?? 'Please check your study entry inputs.');
      return;
    }

    const norm = validation.normalized;
    const fingerprint = `${norm.date}|${norm.subject.toLowerCase()}|${norm.topic.toLowerCase()}|${norm.durationMinutes}|${norm.confidence}`;
    const now = Date.now();

    const recentlySubmittedLocally =
      lastSubmittedRef.current !== null &&
      lastSubmittedRef.current.key === fingerprint &&
      now - lastSubmittedRef.current.at < 10_000;

    const recentlySavedInList = sessions.some(
      (s) =>
        !s.isSample &&
        now - s.createdAt < 10_000 &&
        `${s.date}|${s.subject.toLowerCase()}|${s.topic.toLowerCase()}|${s.durationMinutes}|${s.confidence}` ===
          fingerprint
    );

    if (recentlySubmittedLocally || recentlySavedInList) {
      setErrorMsg(
        'This identical study session was just saved. Update a field or wait a few seconds before submitting again.'
      );
      return;
    }

    lastSubmittedRef.current = { key: fingerprint, at: now };

    onAddSession({
      ...norm,
      isSample: false,
    });

    setSavedNotice(
      `Saved ${norm.durationMinutes} min session on "${norm.topic}" (${norm.subject}).`
    );
    setTopic('');
  };

  const recentSessions = [...sessions]
    .sort((a, b) => {
      if (a.date !== b.date) return a.date > b.date ? -1 : 1;
      return b.createdAt - a.createdAt;
    })
    .slice(0, 6);

  const userCreatedCount = sessions.filter((s) => !s.isSample).length;

  return (
    <div className="space-y-8">
      {/* Study Session Form Card */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-900/[0.08]">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Log a Study Session
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Record your focus block, topic covered, and post-session confidence rating.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-600">
            <Clock3 className="w-4 h-4 text-slate-500" aria-hidden="true" />
            {userCreatedCount} saved <span className="text-slate-400">·</span>{' '}
            {sessions.length} total
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Date Picker */}
            <div>
              <label
                htmlFor="tracker-date"
                className="block text-xs font-medium text-slate-700 mb-2"
              >
                Session Date
              </label>
              <input
                id="tracker-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrorMsg('');
                  setSavedNotice('');
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>

            {/* Subject Dropdown + Optional Custom Subject */}
            <div>
              <label
                htmlFor="tracker-subject"
                className="block text-xs font-medium text-slate-700 mb-2"
              >
                Subject
              </label>
              <select
                id="tracker-subject"
                value={subjectChoice}
                onChange={(e) => {
                  setSubjectChoice(e.target.value);
                  setErrorMsg('');
                  setSavedNotice('');
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              >
                <option value="" className="bg-white text-slate-500">
                  Select a subject...
                </option>
                {availableSubjectOptions.map((opt) => (
                  <option key={opt} value={opt} className="bg-white text-slate-900">
                    {opt}
                  </option>
                ))}
                <option value={CUSTOM_SUBJECT_VALUE} className="bg-white text-slate-800">
                  Other (Custom subject)
                </option>
              </select>

              {subjectChoice === CUSTOM_SUBJECT_VALUE && (
                <input
                  id="tracker-custom-subject"
                  type="text"
                  value={customSubject}
                  onChange={(e) => {
                    setCustomSubject(e.target.value);
                    setErrorMsg('');
                    setSavedNotice('');
                  }}
                  placeholder="Enter custom subject name..."
                  aria-label="Custom subject name"
                  className="mt-2.5 w-full h-10 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Topic Input */}
            <div className="md:col-span-7">
              <label
                htmlFor="tracker-topic"
                className="block text-xs font-medium text-slate-700 mb-2"
              >
                Topic Studied
              </label>
              <input
                id="tracker-topic"
                type="text"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setErrorMsg('');
                  setSavedNotice('');
                }}
                placeholder="e.g., Virtual Memory Paging & TLB Hit Rate"
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>

            {/* Study Duration in Minutes */}
            <div className="md:col-span-5">
              <label
                htmlFor="tracker-duration"
                className="block text-xs font-medium text-slate-700 mb-2"
              >
                Duration (minutes)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="tracker-duration"
                  type="number"
                  min={1}
                  max={1440}
                  step={1}
                  value={durationMinutes}
                  onChange={(e) => {
                    setDurationMinutes(e.target.value);
                    setErrorMsg('');
                    setSavedNotice('');
                  }}
                  className="w-28 h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  {DURATION_PRESETS.map((preset) => {
                    const active = Number(durationMinutes) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setDurationMinutes(String(preset));
                          setErrorMsg('');
                          setSavedNotice('');
                        }}
                        className={`px-2.5 py-2 rounded-lg text-xs font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white/95 border border-white text-slate-900 font-semibold shadow-[0_2px_8px_-2px_rgba(15,23,42,0.12)]'
                            : 'liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/75'
                        }`}
                      >
                        {preset}m
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Confidence Rating 1-5 Interactive Stars */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Confidence Rating (1 to 5)
            </span>
            <StarRating
              value={confidence}
              onChange={(val) => {
                setConfidence(val);
                setErrorMsg('');
                setSavedNotice('');
              }}
              size="md"
              showLabel
            />
          </div>

          {/* Validation or Success Feedback */}
          {errorMsg && (
            <p role="alert" className="text-sm text-rose-600 font-medium">
              {errorMsg}
            </p>
          )}
          {savedNotice && (
            <div
              role="status"
              className="flex items-center gap-2.5 text-sm text-emerald-800 bg-emerald-500/10 backdrop-blur-md border border-emerald-500/25 rounded-xl px-4 py-3"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{savedNotice}</span>
            </div>
          )}

          {/* Form Submit Row */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/[0.08]">
            <p className="text-xs text-slate-600">
              Saved automatically to your browser storage — updates analytics and alerts immediately.
            </p>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Save Session
            </button>
          </div>
        </form>
      </section>

      {/* Clean Study History Table Below Form */}
      <section className="rounded-2xl liquid-glass-card overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-900/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Recent Study Log
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Latest focus blocks recorded in this workspace
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-slate-700 hover:text-blue-600 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          >
            View full history
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {recentSessions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-800">
              No study sessions logged yet
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Complete the form above to record your first focused session.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-900/[0.08] text-xs font-medium text-slate-600">
                    <th className="py-3 px-6">Date</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Topic</th>
                    <th className="py-3 px-4 text-right">Duration</th>
                    <th className="py-3 px-6 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.07] text-sm">
                  {recentSessions.map((session) => (
                    <tr
                      key={session.id}
                      className="hover:bg-white/55 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {formatDisplayDate(session.date)}
                        <span className="text-slate-400 mx-1.5">·</span>
                        <span className={session.isSample ? 'text-amber-700 font-semibold' : 'text-slate-900 font-medium'}>
                          {session.isSample ? 'Demo Data' : 'Saved'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 text-slate-900 font-medium">
                          <span
                            className="w-2 h-2 rounded-xs shrink-0"
                            style={{ backgroundColor: getSubjectColor(session.subject) }}
                            aria-hidden="true"
                          />
                          {session.subject}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate">
                        {session.topic}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                        {session.durationMinutes} min
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex justify-end">
                          <StarRating value={session.confidence} readOnly size="sm" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Compact List */}
            <div className="md:hidden divide-y divide-slate-900/[0.08]">
              {recentSessions.map((session) => (
                <div key={session.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-900">
                      {session.subject}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatDisplayDate(session.date)}{' '}
                      <span className="text-slate-400">·</span>{' '}
                      <span className={session.isSample ? 'text-amber-700 font-semibold' : 'text-slate-900 font-medium'}>
                        {session.isSample ? 'Demo Data' : 'Saved'}
                      </span>
                    </span>
                  </div>
                  <div className="text-sm text-slate-800">{session.topic}</div>
                  <div className="flex items-center justify-between pt-1">
                    <StarRating value={session.confidence} readOnly size="sm" />
                    <span className="font-mono text-xs tabular-nums text-slate-800">
                      {session.durationMinutes} min
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Subject Performance Section (Direct Single-Page View) */}
      <SubjectPerformanceView
        studentProfile={studentProfile}
        sessions={sessions}
        onQuickLogSession={(subj, top) => applyPrefillAndScrollToForm(subj, top)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
