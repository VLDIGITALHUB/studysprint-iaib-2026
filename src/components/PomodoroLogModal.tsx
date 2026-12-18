import {
  AlertCircle,
  CheckCircle2,
  Coffee,
  Play,
  Timer,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  formatLocalDateISO,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import {
  PomodoroCompletionPrompt,
  StudySession,
} from '../types/study';
import { dedupeStringList, validateSessionInput } from '../utils/storage';
import { StarRating } from './StarRating';

interface PomodoroLogModalProps {
  prompt: PomodoroCompletionPrompt;
  availableSubjects: string[];
  onSaveSession: (
    session: Omit<StudySession, 'id' | 'createdAt'>,
    startBreakPhase?: 'shortBreak' | 'longBreak'
  ) => void;
  onSkip: (startBreakPhase?: 'shortBreak' | 'longBreak') => void;
}

const CUSTOM_SUBJECT_VALUE = '__custom__';

export function PomodoroLogModal({
  prompt,
  availableSubjects,
  onSaveSession,
  onSkip,
}: PomodoroLogModalProps) {
  const subjectChoices = dedupeStringList([
    ...availableSubjects,
    ...SUBJECT_OPTIONS,
    prompt.subject,
  ]);
  const initialIsPreset = subjectChoices.includes(prompt.subject);

  const [date, setDate] = useState<string>(() => formatLocalDateISO(new Date()));
  const [selectedSubject, setSelectedSubject] = useState<string>(
    initialIsPreset ? prompt.subject : CUSTOM_SUBJECT_VALUE
  );
  const [customSubject, setCustomSubject] = useState<string>(
    initialIsPreset ? '' : prompt.subject
  );
  const [topic, setTopic] = useState<string>(
    prompt.topic.trim() || `Pomodoro Focus Sprint — ${prompt.subject}`
  );
  const [durationMinutes, setDurationMinutes] = useState<string>(
    String(Math.max(1, prompt.durationMinutes))
  );
  const [confidence, setConfidence] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSkip();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onSkip]);

  const effectiveSubject =
    selectedSubject === CUSTOM_SUBJECT_VALUE ? customSubject : selectedSubject;

  const breakLabel =
    prompt.recommendedNextPhase === 'longBreak'
      ? `Long Break (${prompt.recommendedBreakMinutes}m)`
      : `Short Break (${prompt.recommendedBreakMinutes}m)`;

  const submitWithBreak = (startBreak?: 'shortBreak' | 'longBreak') => {
    const result = validateSessionInput({
      date,
      subject: effectiveSubject,
      topic,
      durationMinutes,
      confidence,
    });

    if (!result.valid || !result.normalized) {
      setErrorMsg(result.error ?? 'Please check the highlighted study fields.');
      return;
    }

    setErrorMsg('');
    onSaveSession(
      {
        ...result.normalized,
        isSample: false,
      },
      startBreak
    );
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitWithBreak(prompt.recommendedNextPhase);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pomodoro-log-modal-title"
    >
      <div className="w-full max-w-lg rounded-3xl liquid-glass-card bg-white/95 border border-white shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-900/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-700 flex items-center justify-center shrink-0">
              <Timer className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="pomodoro-log-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Focus Session Complete
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 tabular-nums">
                {prompt.durationMinutes} min focused · Session {prompt.completedCycles} completed · Log this study session
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSkip()}
            aria-label="Close Pomodoro log prompt"
            className="w-9 h-9 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-900/[0.06] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pomo-log-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Study Date
              </label>
              <input
                id="pomo-log-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="pomo-log-duration"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Duration (minutes)
              </label>
              <input
                id="pomo-log-duration"
                type="number"
                min={1}
                max={1440}
                step={1}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="pomo-log-subject"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Subject
            </label>
            <select
              id="pomo-log-subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-blue-500"
            >
              {subjectChoices.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
              <option value={CUSTOM_SUBJECT_VALUE}>+ Custom Subject</option>
            </select>

            {selectedSubject === CUSTOM_SUBJECT_VALUE && (
              <input
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="Enter subject name..."
                className="mt-2 w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-blue-500"
              />
            )}
          </div>

          <div>
            <label
              htmlFor="pomo-log-topic"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Topic Studied
            </label>
            <input
              id="pomo-log-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="What topic did you practice during this focus block?"
              className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Topic Confidence Rating
            </span>
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-900/[0.03] border border-slate-900/[0.07]">
              <StarRating value={confidence} onChange={setConfidence} size="md" />
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {confidence} / 5
              </span>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50/90 border border-rose-200 rounded-xl px-3 py-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Bar */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-t border-slate-900/[0.08]">
            <button
              type="button"
              onClick={() => onSkip(prompt.recommendedNextPhase)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-900/[0.05] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
              Skip Log &amp; Break
            </button>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => submitWithBreak(undefined)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl liquid-glass-segment hover:bg-white text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                Save Log Only
              </button>

              <button
                type="submit"
                className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Save &amp; Start {breakLabel}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
