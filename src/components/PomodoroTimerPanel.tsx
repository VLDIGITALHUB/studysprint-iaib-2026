import {
  CheckCircle2,
  Coffee,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import {
  PomodoroPhase,
  PomodoroSettings,
  StudySession,
} from '../types/study';
import { formatLocalDateISO, SUBJECT_OPTIONS } from '../data/sampleStudyData';
import { dedupeStringList } from '../utils/storage';

interface PomodoroTimerPanelProps {
  variant: 'compact' | 'full';
  phase: PomodoroPhase;
  secondsLeft: number;
  isRunning: boolean;
  completedFocusCycles: number;
  settings: PomodoroSettings;
  subject: string;
  topic: string;
  availableSubjects: string[];
  sessions?: StudySession[];
  statusBanner?: string;
  onChangePhase: (phase: PomodoroPhase) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onSkipPhase: () => void;
  onCompleteAndPromptLog: () => void;
  onChangeSubject: (subject: string) => void;
  onChangeTopic: (topic: string) => void;
  onUpdateSettings: (partial: Partial<PomodoroSettings>) => void;
}

const FOCUS_PRESET_PROFILES: Array<{
  label: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
}> = [
  {
    label: '25 / 5 / 15',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
  },
  {
    label: '45 / 10 / 20',
    focusMinutes: 45,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
  },
  {
    label: '50 / 10 / 30',
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 30,
  },
  {
    label: '60 / 15 / 30',
    focusMinutes: 60,
    shortBreakMinutes: 15,
    longBreakMinutes: 30,
  },
];

const PHASE_LABELS: Record<PomodoroPhase, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

export function PomodoroTimerPanel({
  variant,
  phase,
  secondsLeft,
  isRunning,
  completedFocusCycles,
  settings,
  subject,
  topic,
  availableSubjects,
  sessions = [],
  statusBanner,
  onChangePhase,
  onToggleRun,
  onReset,
  onSkipPhase,
  onCompleteAndPromptLog,
  onChangeSubject,
  onChangeTopic,
  onUpdateSettings,
}: PomodoroTimerPanelProps) {
  const [showCustomSettings, setShowCustomSettings] = useState(false);

  const subjectOptions = dedupeStringList([
    ...SUBJECT_OPTIONS,
    ...availableSubjects,
  ]);

  const phaseTotalMinutes =
    phase === 'focus'
      ? settings.focusMinutes
      : phase === 'shortBreak'
      ? settings.shortBreakMinutes
      : settings.longBreakMinutes;

  const totalPhaseSeconds = Math.max(60, phaseTotalMinutes * 60);
  const progressFraction = Math.min(
    1,
    Math.max(0, (totalPhaseSeconds - secondsLeft) / totalPhaseSeconds)
  );
  const elapsedSeconds = totalPhaseSeconds - secondsLeft;
  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

  const isBreakPhase = phase !== 'focus';
  const currentCycleInSet =
    (completedFocusCycles % settings.longBreakInterval) + 1;

  const updateNumberSetting = (
    key:
      | 'focusMinutes'
      | 'shortBreakMinutes'
      | 'longBreakMinutes'
      | 'longBreakInterval',
    rawVal: string,
    min: number,
    max: number
  ) => {
    const parsed = Number(rawVal);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(min, Math.min(max, Math.round(parsed)));
    onUpdateSettings({ [key]: clamped });
  };

  if (variant === 'compact') {
    const ringR = 52;
    const ringC = 2 * Math.PI * ringR;
    const ringOffset = ringC * (1 - progressFraction);

    return (
      <div className="flex flex-col justify-between gap-3.5">
        {/* Top Controls: Phase Segmented Bar + Custom Settings & Sound Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Pomodoro timer phase"
            className="inline-flex items-center p-0.5 rounded-xl liquid-glass-segment"
          >
            {(['focus', 'shortBreak', 'longBreak'] as PomodoroPhase[]).map(
              (p) => (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  aria-selected={phase === p}
                  onClick={() => onChangePhase(p)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    phase === p
                      ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p === 'focus'
                    ? 'Focus'
                    : p === 'shortBreak'
                    ? `Short ${settings.shortBreakMinutes}m`
                    : `Long ${settings.longBreakMinutes}m`}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
              aria-label={
                settings.soundEnabled
                  ? 'Mute Pomodoro chime'
                  : 'Enable Pomodoro chime'
              }
              title={settings.soundEnabled ? 'Sound on' : 'Sound muted'}
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-white/60 transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowCustomSettings((s) => !s)}
              aria-expanded={showCustomSettings}
              aria-label="Customize Pomodoro and break intervals"
              title="Custom intervals"
              className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                showCustomSettings
                  ? 'bg-white/90 text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main Countdown + Controls */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 124 124" className="w-full h-full -rotate-90">
              <defs>
                <linearGradient
                  id="compactPomodoroGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop
                    offset="0%"
                    stopColor={isBreakPhase ? '#059669' : '#2563EB'}
                  />
                  <stop
                    offset="100%"
                    stopColor={isBreakPhase ? '#14B8A6' : '#0EA5E9'}
                  />
                </linearGradient>
              </defs>
              <circle
                cx="62"
                cy="62"
                r={ringR}
                fill="none"
                stroke="rgba(15, 23, 42, 0.08)"
                strokeWidth="8"
              />
              <circle
                cx="62"
                cy="62"
                r={ringR}
                fill="none"
                stroke="url(#compactPomodoroGrad)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-xl font-bold text-slate-900 tabular-nums tracking-tight">
                {minsDisplay}:{secsDisplay}
              </span>
              <span className="text-[10px] font-medium text-slate-600 mt-0.5">
                {isRunning
                  ? isBreakPhase
                    ? 'On break'
                    : 'Focusing'
                  : PHASE_LABELS[phase]}
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            {phase === 'focus' ? (
              <div className="space-y-1.5">
                <label htmlFor="hero-pomodoro-subject" className="sr-only">
                  Pomodoro focus subject
                </label>
                <select
                  id="hero-pomodoro-subject"
                  value={subject}
                  onChange={(e) => onChangeSubject(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-xl liquid-glass-input text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                >
                  {subjectOptions.map((subj) => (
                    <option key={subj} value={subj} className="bg-white text-slate-900">
                      {subj}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => onChangeTopic(e.target.value)}
                  placeholder="Optional focus topic..."
                  aria-label="Optional Pomodoro topic"
                  className="w-full h-8 px-2.5 rounded-lg liquid-glass-input text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-slate-400"
                />
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/70 px-3 py-2 text-xs text-emerald-900">
                <div className="font-semibold flex items-center gap-1.5">
                  <Coffee className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {phase === 'longBreak' ? 'Long recovery break' : 'Quick recharge break'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-emerald-800">
                  Step away from the screen for {phaseTotalMinutes} min.
                </p>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleRun}
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-white/90 hover:bg-white border border-white shadow-[0_3px_10px_-3px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,1)] text-xs font-semibold text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Start
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onReset}
                aria-label="Reset Pomodoro timer"
                title="Reset timer"
                className="h-9 w-9 inline-flex items-center justify-center rounded-xl liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onSkipPhase}
                aria-label="Skip to next phase"
                title="Skip phase"
                className="h-9 w-9 inline-flex items-center justify-center rounded-xl liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80 transition-colors cursor-pointer shrink-0"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              {phase === 'focus' && (
                <button
                  type="button"
                  onClick={onCompleteAndPromptLog}
                  title={
                    elapsedSeconds >= 60
                      ? 'Complete focus block & open study log prompt'
                      : 'Finish & log this Pomodoro focus block'
                  }
                  className="h-9 px-2.5 rounded-xl liquid-glass-segment text-xs font-semibold text-blue-700 hover:text-blue-900 hover:bg-white/85 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Log
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Cycle Metadata Line (Unboxed) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 font-mono tabular-nums">
          <span>
            Cycle {currentCycleInSet}/{settings.longBreakInterval} · {completedFocusCycles} done
          </span>
          <span>
            {settings.focusMinutes}m focus · {settings.shortBreakMinutes}m / {settings.longBreakMinutes}m break
          </span>
        </div>

        {/* Collapsible Custom Intervals Panel */}
        {showCustomSettings && (
          <div className="rounded-xl bg-white/80 border border-white p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                Custom Pomodoro Intervals (min)
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {FOCUS_PRESET_PROFILES.slice(0, 3).map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        focusMinutes: preset.focusMinutes,
                        shortBreakMinutes: preset.shortBreakMinutes,
                        longBreakMinutes: preset.longBreakMinutes,
                      })
                    }
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono tabular-nums bg-slate-900/[0.05] hover:bg-blue-50 text-slate-700 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label
                  htmlFor="compact-focus-min"
                  className="block text-[10px] font-medium text-slate-600 mb-1"
                >
                  Focus
                </label>
                <input
                  id="compact-focus-min"
                  type="number"
                  min={1}
                  max={120}
                  value={settings.focusMinutes}
                  onChange={(e) =>
                    updateNumberSetting('focusMinutes', e.target.value, 1, 120)
                  }
                  className="w-full h-8 px-2 rounded-lg liquid-glass-input text-xs font-mono tabular-nums text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="compact-short-min"
                  className="block text-[10px] font-medium text-slate-600 mb-1"
                >
                  Short Brk
                </label>
                <input
                  id="compact-short-min"
                  type="number"
                  min={1}
                  max={30}
                  value={settings.shortBreakMinutes}
                  onChange={(e) =>
                    updateNumberSetting(
                      'shortBreakMinutes',
                      e.target.value,
                      1,
                      30
                    )
                  }
                  className="w-full h-8 px-2 rounded-lg liquid-glass-input text-xs font-mono tabular-nums text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="compact-long-min"
                  className="block text-[10px] font-medium text-slate-600 mb-1"
                >
                  Long Brk
                </label>
                <input
                  id="compact-long-min"
                  type="number"
                  min={5}
                  max={60}
                  value={settings.longBreakMinutes}
                  onChange={(e) =>
                    updateNumberSetting(
                      'longBreakMinutes',
                      e.target.value,
                      5,
                      60
                    )
                  }
                  className="w-full h-8 px-2 rounded-lg liquid-glass-input text-xs font-mono tabular-nums text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="compact-cycles"
                  className="block text-[10px] font-medium text-slate-600 mb-1"
                >
                  Cycles
                </label>
                <input
                  id="compact-cycles"
                  type="number"
                  min={2}
                  max={8}
                  value={settings.longBreakInterval}
                  onChange={(e) =>
                    updateNumberSetting(
                      'longBreakInterval',
                      e.target.value,
                      2,
                      8
                    )
                  }
                  className="w-full h-8 px-2 rounded-lg liquid-glass-input text-xs font-mono tabular-nums text-slate-900"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={settings.autoStartBreaks}
                onChange={(e) =>
                  onUpdateSettings({ autoStartBreaks: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Auto-start break timer when prompt is skipped or closed</span>
            </label>
          </div>
        )}

        {statusBanner && (
          <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{statusBanner}</span>
          </p>
        )}
      </div>
    );
  }

  // FULL WORKSPACE VARIANT (Study -> Pomodoro Timer tab)
  const fullRingR = 88;
  const fullRingC = 2 * Math.PI * fullRingR;
  const fullRingOffset = fullRingC * (1 - progressFraction);
  const todayISO = formatLocalDateISO(new Date());
  const todaySessions = sessions.filter((s) => s.date === todayISO);
  const todayMinutes = todaySessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Interactive Countdown Stage */}
      <section
        aria-label="Pomodoro countdown timer"
        className="lg:col-span-7 rounded-3xl liquid-glass-card p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isBreakPhase
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                  : 'bg-blue-50 border border-blue-200 text-blue-700'
              }`}
            >
              {isBreakPhase ? (
                <Coffee className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Timer className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900">
                Pomodoro Focus Timer
              </h3>
              <p className="text-xs text-slate-600 tabular-nums">
                Cycle {currentCycleInSet} of {settings.longBreakInterval} ·{' '}
                {completedFocusCycles} completed this session
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Select Pomodoro phase"
            className="inline-flex items-center p-1 rounded-xl liquid-glass-segment"
          >
            {(['focus', 'shortBreak', 'longBreak'] as PomodoroPhase[]).map(
              (p) => (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  aria-selected={phase === p}
                  onClick={() => onChangePhase(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    phase === p
                      ? 'bg-white/95 text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {PHASE_LABELS[p]}
                </button>
              )
            )}
          </div>
        </div>

        {/* Center Countdown Dial */}
        <div className="flex flex-col sm:flex-row items-center gap-8 py-2">
          <div className="relative w-52 h-52 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 210 210" className="w-full h-full -rotate-90">
              <defs>
                <linearGradient
                  id="fullPomodoroGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop
                    offset="0%"
                    stopColor={isBreakPhase ? '#059669' : '#2563EB'}
                  />
                  <stop
                    offset="100%"
                    stopColor={isBreakPhase ? '#14B8A6' : '#0EA5E9'}
                  />
                </linearGradient>
              </defs>
              <circle
                cx="105"
                cy="105"
                r={fullRingR}
                fill="none"
                stroke="rgba(15, 23, 42, 0.08)"
                strokeWidth="12"
              />
              <circle
                cx="105"
                cy="105"
                r={fullRingR}
                fill="none"
                stroke="url(#fullPomodoroGrad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={fullRingC}
                strokeDashoffset={fullRingOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                {PHASE_LABELS[phase]}
              </span>
              <span className="font-mono text-4xl font-bold text-slate-900 tabular-nums tracking-tight mt-1">
                {minsDisplay}:{secsDisplay}
              </span>
              <span className="text-xs text-slate-600 mt-1 tabular-nums">
                {isRunning
                  ? 'Timer active'
                  : elapsedSeconds > 0 && secondsLeft > 0
                  ? 'Paused'
                  : `${phaseTotalMinutes} min interval`}
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-4">
            {/* Cycle Dots Progress Track */}
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700">
                Long Break Progress ({completedFocusCycles % settings.longBreakInterval}/{settings.longBreakInterval} before {settings.longBreakMinutes}m break)
              </span>
              <div className="flex items-center gap-2">
                {Array.from({ length: settings.longBreakInterval }).map(
                  (_, idx) => {
                    const doneInSet =
                      completedFocusCycles % settings.longBreakInterval;
                    const isCompletedDot = idx < doneInSet;
                    const isActiveDot =
                      idx === doneInSet && phase === 'focus';
                    return (
                      <div
                        key={idx}
                        className={`h-2 flex-1 rounded-full transition-colors ${
                          isCompletedDot
                            ? 'bg-emerald-500'
                            : isActiveDot
                            ? 'bg-blue-600'
                            : 'bg-slate-900/[0.09]'
                        }`}
                      />
                    );
                  }
                )}
              </div>
            </div>

            {phase === 'focus' ? (
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="full-pomo-subject"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Focus Subject
                  </label>
                  <select
                    id="full-pomo-subject"
                    value={subject}
                    onChange={(e) => onChangeSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  >
                    {subjectOptions.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="full-pomo-topic"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Session Topic (Auto-fills Study Log)
                  </label>
                  <input
                    id="full-pomo-topic"
                    type="text"
                    value={topic}
                    onChange={(e) => onChangeTopic(e.target.value)}
                    placeholder="e.g., Graph Algorithms Practice Problems"
                    className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-emerald-50/85 border border-emerald-200/80 p-4 text-sm text-emerald-950 space-y-1">
                <p className="font-semibold">
                  {phase === 'longBreak'
                    ? `Long Break (${settings.longBreakMinutes} min)`
                    : `Short Break (${settings.shortBreakMinutes} min)`}
                </p>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Rest your eyes, hydrate, and stretch. Break intervals keep focus quality high and are never counted into your study hours.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onToggleRun}
                className="min-h-[42px] px-5 py-2 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    {elapsedSeconds > 0 && secondsLeft > 0 ? 'Resume' : 'Start Timer'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onReset}
                className="min-h-[42px] px-3.5 py-2 rounded-xl liquid-glass-segment hover:bg-white/90 text-xs sm:text-sm font-medium text-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>

              <button
                type="button"
                onClick={onSkipPhase}
                className="min-h-[42px] px-3.5 py-2 rounded-xl liquid-glass-segment hover:bg-white/90 text-xs sm:text-sm font-medium text-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <SkipForward className="w-4 h-4" aria-hidden="true" />
                Skip Phase
              </button>

              {phase === 'focus' && (
                <button
                  type="button"
                  onClick={onCompleteAndPromptLog}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-white/90 hover:bg-white border border-blue-200 text-xs sm:text-sm font-semibold text-blue-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Finish &amp; Log
                </button>
              )}
            </div>
          </div>
        </div>

        {statusBanner && (
          <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{statusBanner}</span>
          </div>
        )}
      </section>

      {/* Right: Custom Interval Settings + Today's Focus Summary */}
      <aside className="lg:col-span-5 space-y-5">
        <section
          aria-label="Custom Pomodoro intervals"
          className="rounded-2xl liquid-glass-card p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Custom Break &amp; Focus Intervals
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Saved automatically in your browser preferences.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
              className="px-3 py-1.5 rounded-xl liquid-glass-segment text-xs font-medium text-slate-700 hover:text-slate-950 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {settings.soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                  Sound On
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  Muted
                </>
              )}
            </button>
          </div>

          {/* Preset Profiles */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">
              Quick Interval Presets (Focus / Short / Long)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {FOCUS_PRESET_PROFILES.map((preset) => {
                const isSelected =
                  settings.focusMinutes === preset.focusMinutes &&
                  settings.shortBreakMinutes === preset.shortBreakMinutes &&
                  settings.longBreakMinutes === preset.longBreakMinutes;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        focusMinutes: preset.focusMinutes,
                        shortBreakMinutes: preset.shortBreakMinutes,
                        longBreakMinutes: preset.longBreakMinutes,
                      })
                    }
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'liquid-glass-segment text-slate-700 hover:text-slate-950 hover:bg-white/85'
                    }`}
                  >
                    {preset.label} min
                  </button>
                );
              })}
            </div>
          </div>

          {/* Numeric Interval Controls */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="full-setting-focus"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Focus (1–120 min)
              </label>
              <input
                id="full-setting-focus"
                type="number"
                min={1}
                max={120}
                value={settings.focusMinutes}
                onChange={(e) =>
                  updateNumberSetting('focusMinutes', e.target.value, 1, 120)
                }
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm font-mono tabular-nums text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="full-setting-short"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Short Break (1–30 min)
              </label>
              <input
                id="full-setting-short"
                type="number"
                min={1}
                max={30}
                value={settings.shortBreakMinutes}
                onChange={(e) =>
                  updateNumberSetting(
                    'shortBreakMinutes',
                    e.target.value,
                    1,
                    30
                  )
                }
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm font-mono tabular-nums text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="full-setting-long"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Long Break (5–60 min)
              </label>
              <input
                id="full-setting-long"
                type="number"
                min={5}
                max={60}
                value={settings.longBreakMinutes}
                onChange={(e) =>
                  updateNumberSetting('longBreakMinutes', e.target.value, 5, 60)
                }
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm font-mono tabular-nums text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="full-setting-cycles"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Long Break After (2–8)
              </label>
              <input
                id="full-setting-cycles"
                type="number"
                min={2}
                max={8}
                value={settings.longBreakInterval}
                onChange={(e) =>
                  updateNumberSetting('longBreakInterval', e.target.value, 2, 8)
                }
                className="w-full h-10 px-3 rounded-xl liquid-glass-input text-sm font-mono tabular-nums text-slate-900"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={settings.autoStartBreaks}
              onChange={(e) =>
                onUpdateSettings({ autoStartBreaks: e.target.checked })
              }
              className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>
              Automatically start break countdown if you skip the study log prompt
            </span>
          </label>
        </section>

        {/* Today's Focus Summary Card */}
        <section
          aria-label="Today's logged focus summary"
          className="rounded-2xl liquid-glass-card p-6 space-y-2"
        >
          <h4 className="font-display text-sm font-semibold text-slate-900">
            Today&apos;s Logged Study Progress
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            When any Focus interval finishes, StudySprint opens the Study Log Prompt automatically so every session counts toward your weekly goal.
          </p>
          <div className="pt-2 flex items-center justify-between text-xs font-mono tabular-nums border-t border-slate-900/[0.08]">
            <span className="text-slate-600">
              {todaySessions.length}{' '}
              {todaySessions.length === 1 ? 'session' : 'sessions'} logged today
            </span>
            <span className="font-semibold text-slate-900">
              {todayMinutes} min ({(todayMinutes / 60).toFixed(1)} hrs)
            </span>
          </div>
        </section>
      </aside>
    </div>
  );
}
