import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Minus,
  Moon,
  Plus,
  Trash2,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  formatDisplayDate,
  formatLocalDateISO,
  getLast7DaysRange,
} from '../data/sampleStudyData';
import {
  NavigationTarget,
  StudentProfile,
  WaterSleepLogEntry,
} from '../types/study';
import { validateWaterSleepLogInput } from '../utils/storage';

interface WaterSleepLogViewProps {
  studentProfile: StudentProfile;
  logs: WaterSleepLogEntry[];
  onSaveLog: (entry: {
    date: string;
    sleepHours: number;
    waterGlasses: number;
    note: string;
  }) => void;
  onDeleteLog: (id: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

const SLEEP_PRESETS = [6, 7, 7.5, 8, 9];
const WATER_PRESETS = [6, 8, 10, 12];

export function WaterSleepLogView({
  studentProfile,
  logs,
  onSaveLog,
  onDeleteLog,
  onNavigate,
}: WaterSleepLogViewProps) {
  const todayISO = formatLocalDateISO(new Date());

  const [date, setDate] = useState(todayISO);
  const [sleepHours, setSleepHours] = useState(
    studentProfile.dailySleepGoalHours >= 4
      ? String(studentProfile.dailySleepGoalHours)
      : '8'
  );
  const [waterGlasses, setWaterGlasses] = useState(
    studentProfile.dailyWaterGoalGlasses >= 1
      ? String(studentProfile.dailyWaterGoalGlasses)
      : '8'
  );
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sortedLogs = useMemo(
    () =>
      [...logs].sort((a, b) => {
        if (a.date !== b.date) return a.date > b.date ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      }),
    [logs]
  );

  const hasSleepGoal = studentProfile.dailySleepGoalHours >= 4;
  const hasWaterGoal = studentProfile.dailyWaterGoalGlasses >= 1;

  const todayEntry = useMemo(
    () => logs.find((item) => item.date === todayISO) ?? null,
    [logs, todayISO]
  );

  const last7Range = useMemo(() => getLast7DaysRange(), []);

  const last7Stats = useMemo(() => {
    const recent = logs.filter(
      (item) => item.date >= last7Range.startISO && item.date <= last7Range.endISO
    );
    if (recent.length === 0) {
      return { count: 0, avgSleep: null as number | null, avgWater: null as number | null };
    }
    const avgSleep = Number(
      (
        recent.reduce((sum, item) => sum + item.sleepHours, 0) / recent.length
      ).toFixed(1)
    );
    const avgWater = Number(
      (
        recent.reduce((sum, item) => sum + item.waterGlasses, 0) / recent.length
      ).toFixed(1)
    );
    return { count: recent.length, avgSleep, avgWater };
  }, [logs, last7Range]);

  const existingDateMatch = logs.find((item) => item.date === date);

  const todayWaterCount = todayEntry?.waterGlasses ?? 0;
  const todaySleepCount = todayEntry?.sleepHours ?? 0;

  const waterProgressPct = hasWaterGoal
    ? Math.min(
        100,
        Math.round((todayWaterCount / studentProfile.dailyWaterGoalGlasses) * 100)
      )
    : 0;

  const sleepProgressPct = hasSleepGoal
    ? Math.min(
        100,
        Math.round((todaySleepCount / studentProfile.dailySleepGoalHours) * 100)
      )
    : 0;

  const handleQuickTodayWater = (delta: number) => {
    const nextWater = Math.min(40, Math.max(0, todayWaterCount + delta));
    const baseSleep =
      todayEntry?.sleepHours ??
      (hasSleepGoal ? studentProfile.dailySleepGoalHours : 8);
    onSaveLog({
      date: todayISO,
      sleepHours: baseSleep,
      waterGlasses: nextWater,
      note: todayEntry?.note ?? '',
    });
    if (date === todayISO) {
      setWaterGlasses(String(nextWater));
      setSleepHours(String(baseSleep));
    }
    setErrorMsg('');
    setSavedMsg(`Updated today's water log to ${nextWater} glasses.`);
  };

  const handleLoadEntryForEdit = (entry: WaterSleepLogEntry) => {
    setDate(entry.date);
    setSleepHours(String(entry.sleepHours));
    setWaterGlasses(String(entry.waterGlasses));
    setNote(entry.note);
    setErrorMsg('');
    setSavedMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedMsg('');

    const validation = validateWaterSleepLogInput({
      date,
      sleepHours,
      waterGlasses,
      note,
    });

    if (!validation.valid || !validation.normalized) {
      setErrorMsg(
        validation.error ?? 'Please check your water and sleep log inputs.'
      );
      return;
    }

    onSaveLog(validation.normalized);
    setSavedMsg(
      existingDateMatch
        ? `Updated water & sleep log for ${formatDisplayDate(validation.normalized.date)}.`
        : `Saved water & sleep log for ${formatDisplayDate(validation.normalized.date)}.`
    );
  };

  return (
    <div className="space-y-8">
      {/* Targets & Today Snapshot Card */}
      <section className="rounded-2xl liquid-glass-hero p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Droplets className="w-4 h-4" aria-hidden="true" />
              Personal Hydration & Sleep Tracker
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Water & Sleep Log
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Log daily water intake and sleep hours alongside your Student Profile targets. Stored locally in your browser and kept completely separate from study scores and academic analytics.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            Edit Targets in Profile
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* 4 Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Today's Water with Quick Stepper */}
          <div className="rounded-xl bg-white/60 border border-white/90 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600 inline-flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                Today&apos;s Water
              </span>
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleQuickTodayWater(-1)}
                  aria-label="Decrease today's water by 1 glass"
                  className="w-7 h-7 rounded-lg liquid-glass-segment hover:bg-white/90 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickTodayWater(1)}
                  aria-label="Add 1 glass of water for today"
                  className="w-7 h-7 rounded-lg liquid-glass-segment hover:bg-white/90 flex items-center justify-center text-blue-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {todayEntry ? `${todayWaterCount}` : '0'}{' '}
              <span className="text-sm font-normal text-slate-600">
                {hasWaterGoal
                  ? `/ ${studentProfile.dailyWaterGoalGlasses} glasses`
                  : 'glasses'}
              </span>
            </div>
            {hasWaterGoal ? (
              <div className="h-1.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 transition-all duration-300"
                  style={{ width: `${waterProgressPct}%` }}
                />
              </div>
            ) : (
              <div className="text-[11px] text-slate-500">
                Set daily water goal in Profile
              </div>
            )}
          </div>

          {/* Today's Sleep */}
          <div className="rounded-xl bg-white/60 border border-white/90 p-4 space-y-2.5">
            <div className="text-xs text-slate-600 inline-flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              Today&apos;s Sleep
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {todayEntry ? `${todaySleepCount}` : '—'}{' '}
              {todayEntry && (
                <span className="text-sm font-normal text-slate-600">
                  {hasSleepGoal
                    ? `/ ${studentProfile.dailySleepGoalHours} hrs`
                    : 'hrs'}
                </span>
              )}
            </div>
            {hasSleepGoal ? (
              <div className="h-1.5 w-full rounded-full bg-slate-900/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${todayEntry ? sleepProgressPct : 0}%` }}
                />
              </div>
            ) : (
              <div className="text-[11px] text-slate-500">
                Set daily sleep goal in Profile
              </div>
            )}
          </div>

          {/* 7-Day Average Water */}
          <div className="rounded-xl bg-white/60 border border-white/90 p-4">
            <div className="text-xs text-slate-600">7-Day Avg Water</div>
            <div className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {last7Stats.avgWater !== null ? `${last7Stats.avgWater}` : '—'}
              {last7Stats.avgWater !== null && (
                <span className="text-sm font-normal text-slate-600"> glasses</span>
              )}
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-slate-500">
              {last7Stats.count > 0
                ? `Across ${last7Stats.count} logged ${
                    last7Stats.count === 1 ? 'day' : 'days'
                  }`
                : 'No logs in last 7 days'}
            </div>
          </div>

          {/* 7-Day Average Sleep */}
          <div className="rounded-xl bg-white/60 border border-white/90 p-4">
            <div className="text-xs text-slate-600">7-Day Avg Sleep</div>
            <div className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {last7Stats.avgSleep !== null ? `${last7Stats.avgSleep}` : '—'}
              {last7Stats.avgSleep !== null && (
                <span className="text-sm font-normal text-slate-600"> hrs</span>
              )}
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-slate-500">
              {hasSleepGoal
                ? `Profile target: ${studentProfile.dailySleepGoalHours} hrs`
                : 'Profile target not set'}
            </div>
          </div>
        </div>
      </section>

      {/* Log Water & Sleep Form */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-5">
        <div className="pb-4 border-b border-slate-900/[0.08]">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Log Water & Sleep
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Record sleep duration and glasses of water for any date. Saving an existing date updates that day cleanly without creating duplicates.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Date */}
            <div>
              <label
                htmlFor="ws-date"
                className="block text-xs font-medium text-slate-700 mb-2"
              >
                Date
              </label>
              <input
                id="ws-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrorMsg('');
                  setSavedMsg('');
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Sleep Hours + Presets */}
            <div>
              <label
                htmlFor="ws-sleep"
                className="block text-xs font-medium text-slate-700 mb-2"
              >
                Sleep Logged (hours)
              </label>
              <input
                id="ws-sleep"
                type="number"
                min={0}
                max={24}
                step={0.5}
                value={sleepHours}
                onChange={(e) => {
                  setSleepHours(e.target.value);
                  setErrorMsg('');
                  setSavedMsg('');
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SLEEP_PRESETS.map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => {
                      setSleepHours(String(hrs));
                      setErrorMsg('');
                      setSavedMsg('');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                      Number(sleepHours) === hrs
                        ? 'bg-white/95 border border-white text-slate-900 font-semibold shadow-xs'
                        : 'liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>

            {/* Water Glasses + Presets */}
            <div>
              <label
                htmlFor="ws-water"
                className="block text-xs font-medium text-slate-700 mb-2"
              >
                Water Intake (glasses)
              </label>
              <input
                id="ws-water"
                type="number"
                min={0}
                max={40}
                step={1}
                value={waterGlasses}
                onChange={(e) => {
                  setWaterGlasses(e.target.value);
                  setErrorMsg('');
                  setSavedMsg('');
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {WATER_PRESETS.map((glasses) => (
                  <button
                    key={glasses}
                    type="button"
                    onClick={() => {
                      setWaterGlasses(String(glasses));
                      setErrorMsg('');
                      setSavedMsg('');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                      Number(waterGlasses) === glasses
                        ? 'bg-white/95 border border-white text-slate-900 font-semibold shadow-xs'
                        : 'liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    {glasses} glasses
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-9">
              <label
                htmlFor="ws-note"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Optional Note
              </label>
              <input
                id="ws-note"
                type="text"
                maxLength={160}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setErrorMsg('');
                  setSavedMsg('');
                }}
                placeholder="e.g., Slept early after evening review"
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full h-11 px-5 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {existingDateMatch ? 'Update Day Log' : 'Save Log'}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs sm:text-sm text-rose-600 font-medium">
              {errorMsg}
            </p>
          )}

          {savedMsg && (
            <div
              role="status"
              className="flex items-center gap-2 text-xs sm:text-sm text-emerald-800 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>{savedMsg}</span>
            </div>
          )}
        </form>
      </section>

      {/* Saved Water & Sleep Log History */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-5">
        <div className="pb-4 border-b border-slate-900/[0.08] flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Water & Sleep History
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Newest entries appear first and stay isolated from your study records.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {sortedLogs.length} {sortedLogs.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {sortedLogs.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-900/15 bg-white/35">
            <p className="text-sm font-medium text-slate-800">
              No water or sleep entries logged yet
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Use the +1 glass button above or submit the form to save your first entry.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-900/[0.08] rounded-xl border border-white/90 bg-white/45 backdrop-blur-md overflow-hidden">
            {sortedLogs.map((entry) => {
              const isConfirming = confirmDeleteId === entry.id;
              return (
                <div
                  key={entry.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/60 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                      <span>{formatDisplayDate(entry.date)}</span>
                      <span className="text-slate-400 font-normal" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-slate-800 font-medium text-xs sm:text-sm">
                        Sleep: {entry.sleepHours} hrs
                        {hasSleepGoal
                          ? ` (goal ${studentProfile.dailySleepGoalHours}h)`
                          : ''}
                      </span>
                      <span className="text-slate-400 font-normal" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-slate-800 font-medium text-xs sm:text-sm">
                        Water: {entry.waterGlasses} glasses
                        {hasWaterGoal
                          ? ` (goal ${studentProfile.dailyWaterGoalGlasses})`
                          : ''}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="text-xs text-slate-600">{entry.note}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLoadEntryForEdit(entry)}
                      className="px-3 py-1.5 rounded-lg liquid-glass-segment hover:bg-white/85 text-xs font-medium text-slate-800 cursor-pointer"
                    >
                      Edit
                    </button>

                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteLog(entry.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg border border-slate-900/10 bg-white/75 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label={`Delete water and sleep log for ${entry.date}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
