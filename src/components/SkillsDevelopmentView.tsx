import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  NavigationTarget,
  SkillLearningStatus,
  SkillProgressItem,
  StudentProfile,
} from '../types/study';
import { validateNewSkillInput } from '../utils/storage';

interface SkillsDevelopmentViewProps {
  studentProfile: StudentProfile;
  skillsProgress: SkillProgressItem[];
  onUpsertSkillProgress: (item: {
    name: string;
    status: SkillLearningStatus;
    notes: string;
    isCustom: boolean;
  }) => void;
  onDeleteCustomSkill: (name: string) => void;
  onNavigate: (page: NavigationTarget) => void;
}

const STATUS_OPTIONS: SkillLearningStatus[] = [
  'Not Started',
  'In Progress',
  'Completed',
];

const STATUS_TEXT_COLOR: Record<SkillLearningStatus, string> = {
  'Not Started': 'text-slate-600',
  'In Progress': 'text-blue-700',
  Completed: 'text-emerald-700',
};

export function SkillsDevelopmentView({
  studentProfile,
  skillsProgress,
  onUpsertSkillProgress,
  onDeleteCustomSkill,
  onNavigate,
}: SkillsDevelopmentViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | SkillLearningStatus>(
    'all'
  );
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillStatus, setNewSkillStatus] =
    useState<SkillLearningStatus>('Not Started');
  const [newSkillNotes, setNewSkillNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [formSaved, setFormSaved] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedSkillFeedback, setSavedSkillFeedback] = useState<string>('');

  // Combine read-only Student Profile skills + additional custom skills stored separately
  const mergedSkills = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        status: SkillLearningStatus;
        notes: string;
        isFromProfile: boolean;
        isCustom: boolean;
        updatedAt: number;
      }
    >();

    for (const profileSkill of studentProfile.skillsInterested) {
      const key = profileSkill.trim().toLowerCase();
      if (!key) continue;
      map.set(key, {
        key,
        name: profileSkill.trim(),
        status: 'Not Started',
        notes: '',
        isFromProfile: true,
        isCustom: false,
        updatedAt: 0,
      });
    }

    for (const saved of skillsProgress) {
      const key = saved.name.trim().toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      if (existing) {
        map.set(key, {
          ...existing,
          status: saved.status,
          notes: saved.notes,
          updatedAt: saved.updatedAt,
        });
      } else {
        map.set(key, {
          key,
          name: saved.name.trim(),
          status: saved.status,
          notes: saved.notes,
          isFromProfile: false,
          isCustom: saved.isCustom,
          updatedAt: saved.updatedAt,
        });
      }
    }

    return Array.from(map.values());
  }, [studentProfile.skillsInterested, skillsProgress]);

  const counts = useMemo(
    () => ({
      all: mergedSkills.length,
      'Not Started': mergedSkills.filter((s) => s.status === 'Not Started')
        .length,
      'In Progress': mergedSkills.filter((s) => s.status === 'In Progress')
        .length,
      Completed: mergedSkills.filter((s) => s.status === 'Completed').length,
    }),
    [mergedSkills]
  );

  const filteredSkills = useMemo(
    () =>
      statusFilter === 'all'
        ? mergedSkills
        : mergedSkills.filter((s) => s.status === statusFilter),
    [mergedSkills, statusFilter]
  );

  const handleAddSkill = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSaved('');

    const validation = validateNewSkillInput({
      name: newSkillName,
      status: newSkillStatus,
      notes: newSkillNotes,
      existingSkillNames: mergedSkills.map((s) => s.name),
    });

    if (!validation.valid || !validation.normalized) {
      setFormError(validation.error ?? 'Please enter a valid skill.');
      return;
    }

    onUpsertSkillProgress({
      ...validation.normalized,
      isCustom: true,
    });
    setNewSkillName('');
    setNewSkillStatus('Not Started');
    setNewSkillNotes('');
    setFormSaved(`Added "${validation.normalized.name}" to Skills Development.`);
  };

  const handleStatusChange = (
    item: (typeof mergedSkills)[number],
    nextStatus: SkillLearningStatus
  ) => {
    const currentNote = noteDrafts[item.key] ?? item.notes;
    onUpsertSkillProgress({
      name: item.name,
      status: nextStatus,
      notes: currentNote.trim().slice(0, 240),
      isCustom: item.isCustom && !item.isFromProfile,
    });
    setSavedSkillFeedback(`Updated "${item.name}" to ${nextStatus}.`);
  };

  const handleSaveNotes = (item: (typeof mergedSkills)[number]) => {
    const draft = (noteDrafts[item.key] ?? item.notes).trim().slice(0, 240);
    onUpsertSkillProgress({
      name: item.name,
      status: item.status,
      notes: draft,
      isCustom: item.isCustom && !item.isFromProfile,
    });
    setSavedSkillFeedback(`Saved notes for "${item.name}".`);
  };

  return (
    <div className="space-y-8">
      {/* Header & Summary Card */}
      <section className="rounded-2xl liquid-glass-hero p-6 sm:p-8 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Compass className="w-4 h-4" aria-hidden="true" />
            Profile Skills &amp; Progress Tracker
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Skills Development
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Track skills selected in your Student Profile alongside new skills you want to learn, update progress statuses, and record brief learning notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="min-h-[40px] px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          Manage Profile Skills
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </section>

      {/* Add New Skill Form */}
      <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-4">
        <div className="pb-4 border-b border-slate-900/[0.08]">
          <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900">
            Add a New Skill to Track
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Saved separately in your browser without altering your Student Profile record.
          </p>
        </div>

        <form onSubmit={handleAddSkill} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <label
                htmlFor="new-skill-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Skill Name
              </label>
              <input
                id="new-skill-name"
                type="text"
                maxLength={80}
                value={newSkillName}
                onChange={(e) => {
                  setNewSkillName(e.target.value);
                  setFormError('');
                  setFormSaved('');
                }}
                placeholder="e.g., TypeScript Generics, Linear Regression"
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="new-skill-status"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Initial Status
              </label>
              <select
                id="new-skill-status"
                value={newSkillStatus}
                onChange={(e) => {
                  setNewSkillStatus(e.target.value as SkillLearningStatus);
                  setFormError('');
                  setFormSaved('');
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status} className="bg-white text-slate-900">
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="new-skill-notes"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Short Note <span className="text-slate-400 font-normal">(opt.)</span>
              </label>
              <input
                id="new-skill-notes"
                type="text"
                maxLength={240}
                value={newSkillNotes}
                onChange={(e) => {
                  setNewSkillNotes(e.target.value);
                  setFormError('');
                  setFormSaved('');
                }}
                placeholder="e.g., Completed chapters 1–3"
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="md:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full h-11 px-4 rounded-xl liquid-glass-btn-primary text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Skill
              </button>
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs sm:text-sm text-rose-600 font-medium">
              {formError}
            </p>
          )}
          {formSaved && (
            <div
              role="status"
              className="flex items-center gap-2 text-xs sm:text-sm text-emerald-800 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>{formSaved}</span>
            </div>
          )}
        </form>
      </section>

      {/* Filter Bar & Skills Grid */}
      <section className="space-y-4">
        <div className="rounded-2xl liquid-glass-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', ...STATUS_OPTIONS] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white/95 text-slate-900 border border-white shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/55 border border-transparent'
                  }`}
                >
                  <span>{tab === 'all' ? 'All Skills' : tab}</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-80">
                    {counts[tab]}
                  </span>
                </button>
              );
            })}
          </div>

          {savedSkillFeedback && (
            <span role="status" className="text-xs text-emerald-700 font-medium">
              {savedSkillFeedback}
            </span>
          )}
        </div>

        {filteredSkills.length === 0 ? (
          <div className="rounded-2xl liquid-glass-card px-6 py-14 text-center">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {mergedSkills.length === 0
                ? 'No skills selected or added yet'
                : `No skills marked "${statusFilter}"`}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              {mergedSkills.length === 0
                ? 'Select skills in your Student Profile or add a skill above to begin tracking progress.'
                : 'Switch status filters above or update a skill status below.'}
            </p>
            {mergedSkills.length === 0 && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="px-4 py-2 rounded-xl liquid-glass-btn-primary text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Open Student Profile
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredSkills.map((item) => {
              const draftNote = noteDrafts[item.key] ?? item.notes;
              const notesChanged = draftNote.trim() !== item.notes.trim();

              return (
                <article
                  key={item.key}
                  className="rounded-2xl liquid-glass-card p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
                          {item.name}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span>
                            {item.isFromProfile
                              ? 'From Student Profile'
                              : 'Added skill'}
                          </span>
                          <span className="text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span
                            className={`font-semibold ${STATUS_TEXT_COLOR[item.status]}`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>

                      {!item.isFromProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCustomSkill(item.name);
                            setSavedSkillFeedback(`Removed "${item.name}".`);
                          }}
                          aria-label={`Remove skill ${item.name}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Status Selector */}
                    <div
                      className="grid grid-cols-3 gap-1.5 p-1 rounded-xl liquid-glass-segment"
                      role="group"
                      aria-label={`Learning status for ${item.name}`}
                    >
                      {STATUS_OPTIONS.map((statusOption) => {
                        const active = item.status === statusOption;
                        return (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() => handleStatusChange(item, statusOption)}
                            className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-white/95 text-slate-900 border border-white shadow-xs font-semibold'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 border border-transparent'
                            }`}
                          >
                            {statusOption}
                          </button>
                        );
                      })}
                    </div>

                    {/* Short Progress Notes */}
                    <div className="space-y-2">
                      <label
                        htmlFor={`skill-note-${item.key}`}
                        className="block text-xs font-medium text-slate-700"
                      >
                        Progress Notes
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id={`skill-note-${item.key}`}
                          type="text"
                          maxLength={240}
                          value={draftNote}
                          onChange={(e) => {
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [item.key]: e.target.value,
                            }));
                            setSavedSkillFeedback('');
                          }}
                          placeholder="Add a brief note on what you practiced..."
                          className="flex-1 h-10 px-3 rounded-xl liquid-glass-input text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveNotes(item)}
                          className={`h-10 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                            notesChanged
                              ? 'liquid-glass-btn-primary text-white'
                              : 'liquid-glass-segment text-slate-700 hover:bg-white/85'
                          }`}
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
