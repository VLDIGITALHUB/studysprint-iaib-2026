import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Droplets,
  GraduationCap,
  Moon,
  Plus,
  Sparkles,
  Target,
  UserCheck,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  formatDisplayDate,
  formatLocalDateISO,
  GRADE_LEVEL_OPTIONS,
  LEARNING_STYLE_OPTIONS,
  SKILL_SUGGESTION_OPTIONS,
  SUBJECT_OPTIONS,
} from '../data/sampleStudyData';
import { LearningStyle, NavPage, StudentProfile } from '../types/study';
import {
  calculateStudentProfileCompletion,
  dedupeStringList,
  validateStudentProfileInput,
} from '../utils/storage';

interface StudentProfileViewProps {
  profile: StudentProfile;
  defaultWeeklyGoalHours: number;
  onSaveProfile: (updated: StudentProfile) => void;
  onSkipProfile: () => void;
  onNavigate: (page: NavPage) => void;
}

const WEEKLY_GOAL_PRESETS = [10, 15, 20, 25, 30];
const SLEEP_GOAL_PRESETS = [7, 7.5, 8, 9];
const WATER_GOAL_PRESETS = [6, 8, 10, 12];

export function StudentProfileView({
  profile,
  defaultWeeklyGoalHours,
  onSaveProfile,
  onSkipProfile,
  onNavigate,
}: StudentProfileViewProps) {
  const [gradeLevel, setGradeLevel] = useState<string>(profile.gradeLevel);
  const [currentSubjects, setCurrentSubjects] = useState<string[]>(
    profile.currentSubjects
  );
  const [strongSubjects, setStrongSubjects] = useState<string[]>(
    profile.strongSubjects
  );
  const [improveSubjects, setImproveSubjects] = useState<string[]>(
    profile.improveSubjects
  );
  const [customSubjectInput, setCustomSubjectInput] = useState<string>('');

  const [weeklyStudyGoalHours, setWeeklyStudyGoalHours] = useState<string>(
    profile.weeklyStudyGoalHours > 0
      ? String(profile.weeklyStudyGoalHours)
      : String(defaultWeeklyGoalHours || 20)
  );
  const [dailySleepGoalHours, setDailySleepGoalHours] = useState<string>(
    profile.dailySleepGoalHours > 0 ? String(profile.dailySleepGoalHours) : '8'
  );
  const [dailyWaterGoalGlasses, setDailyWaterGoalGlasses] = useState<string>(
    profile.dailyWaterGoalGlasses > 0
      ? String(profile.dailyWaterGoalGlasses)
      : '8'
  );

  const [skillsInterested, setSkillsInterested] = useState<string[]>(
    profile.skillsInterested
  );
  const [customSkillInput, setCustomSkillInput] = useState<string>('');
  const [careerInterests, setCareerInterests] = useState<string>(
    profile.careerInterests
  );
  const [learningStyle, setLearningStyle] = useState<LearningStyle | ''>(
    profile.learningStyle
  );

  const [errorMsg, setErrorMsg] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<string>('');

  useEffect(() => {
    setGradeLevel(profile.gradeLevel);
    setCurrentSubjects(profile.currentSubjects);
    setStrongSubjects(profile.strongSubjects);
    setImproveSubjects(profile.improveSubjects);
    setWeeklyStudyGoalHours(
      profile.weeklyStudyGoalHours > 0
        ? String(profile.weeklyStudyGoalHours)
        : String(defaultWeeklyGoalHours || 20)
    );
    setDailySleepGoalHours(
      profile.dailySleepGoalHours > 0
        ? String(profile.dailySleepGoalHours)
        : '8'
    );
    setDailyWaterGoalGlasses(
      profile.dailyWaterGoalGlasses > 0
        ? String(profile.dailyWaterGoalGlasses)
        : '8'
    );
    setSkillsInterested(profile.skillsInterested);
    setCareerInterests(profile.careerInterests);
    setLearningStyle(profile.learningStyle);
  }, [profile, defaultWeeklyGoalHours]);

  const savedCompletion = useMemo(
    () => calculateStudentProfileCompletion(profile),
    [profile]
  );

  const draftCompletion = useMemo(
    () =>
      calculateStudentProfileCompletion({
        gradeLevel,
        currentSubjects,
        strongSubjects,
        improveSubjects,
        weeklyStudyGoalHours: Number(weeklyStudyGoalHours) || 0,
        dailySleepGoalHours: Number(dailySleepGoalHours) || 0,
        dailyWaterGoalGlasses: Number(dailyWaterGoalGlasses) || 0,
        skillsInterested,
        careerInterests,
        learningStyle,
        skippedSetup: profile.skippedSetup,
        updatedAt: profile.updatedAt,
      }),
    [
      gradeLevel,
      currentSubjects,
      strongSubjects,
      improveSubjects,
      weeklyStudyGoalHours,
      dailySleepGoalHours,
      dailyWaterGoalGlasses,
      skillsInterested,
      careerInterests,
      learningStyle,
      profile.skippedSetup,
      profile.updatedAt,
    ]
  );

  const availableSubjects = useMemo(
    () =>
      dedupeStringList([
        ...SUBJECT_OPTIONS,
        ...currentSubjects,
        ...strongSubjects,
        ...improveSubjects,
      ]),
    [currentSubjects, strongSubjects, improveSubjects]
  );

  const availableSkills = useMemo(
    () => dedupeStringList([...SKILL_SUGGESTION_OPTIONS, ...skillsInterested]),
    [skillsInterested]
  );

  const clearFeedback = () => {
    setErrorMsg('');
    setSavedNotice('');
  };

  const toggleInList = (list: string[], value: string): string[] => {
    const lower = value.toLowerCase();
    const exists = list.some((item) => item.toLowerCase() === lower);
    if (exists) {
      return list.filter((item) => item.toLowerCase() !== lower);
    }
    return [...list, value];
  };

  const handleToggleCurrentSubject = (subject: string) => {
    clearFeedback();
    setCurrentSubjects((prev) => toggleInList(prev, subject));
  };

  const handleToggleStrongSubject = (subject: string) => {
    clearFeedback();
    const lower = subject.toLowerCase();
    const willSelect = !strongSubjects.some((s) => s.toLowerCase() === lower);
    setStrongSubjects((prev) => toggleInList(prev, subject));
    if (willSelect) {
      setImproveSubjects((prev) =>
        prev.filter((s) => s.toLowerCase() !== lower)
      );
      if (!currentSubjects.some((s) => s.toLowerCase() === lower)) {
        setCurrentSubjects((prev) => [...prev, subject]);
      }
    }
  };

  const handleToggleImproveSubject = (subject: string) => {
    clearFeedback();
    const lower = subject.toLowerCase();
    const willSelect = !improveSubjects.some((s) => s.toLowerCase() === lower);
    setImproveSubjects((prev) => toggleInList(prev, subject));
    if (willSelect) {
      setStrongSubjects((prev) =>
        prev.filter((s) => s.toLowerCase() !== lower)
      );
      if (!currentSubjects.some((s) => s.toLowerCase() === lower)) {
        setCurrentSubjects((prev) => [...prev, subject]);
      }
    }
  };

  const handleAddCustomSubject = () => {
    clearFeedback();
    const trimmed = customSubjectInput.trim().slice(0, 80);
    if (!trimmed) return;
    setCurrentSubjects((prev) => dedupeStringList([...prev, trimmed]));
    setCustomSubjectInput('');
  };

  const handleAddCustomSkill = () => {
    clearFeedback();
    const trimmed = customSkillInput.trim().slice(0, 80);
    if (!trimmed) return;
    setSkillsInterested((prev) => dedupeStringList([...prev, trimmed]));
    setCustomSkillInput('');
  };

  const handleCancel = () => {
    setGradeLevel(profile.gradeLevel);
    setCurrentSubjects(profile.currentSubjects);
    setStrongSubjects(profile.strongSubjects);
    setImproveSubjects(profile.improveSubjects);
    setCustomSubjectInput('');
    setWeeklyStudyGoalHours(
      profile.weeklyStudyGoalHours > 0
        ? String(profile.weeklyStudyGoalHours)
        : String(defaultWeeklyGoalHours || 20)
    );
    setDailySleepGoalHours(
      profile.dailySleepGoalHours > 0
        ? String(profile.dailySleepGoalHours)
        : '8'
    );
    setDailyWaterGoalGlasses(
      profile.dailyWaterGoalGlasses > 0
        ? String(profile.dailyWaterGoalGlasses)
        : '8'
    );
    setSkillsInterested(profile.skillsInterested);
    setCustomSkillInput('');
    setCareerInterests(profile.careerInterests);
    setLearningStyle(profile.learningStyle);
    setErrorMsg('');
    setSavedNotice('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedNotice('');

    const validation = validateStudentProfileInput({
      gradeLevel,
      currentSubjects,
      strongSubjects,
      improveSubjects,
      weeklyStudyGoalHours,
      dailySleepGoalHours,
      dailyWaterGoalGlasses,
      skillsInterested,
      careerInterests,
      learningStyle,
    });

    if (!validation.valid || !validation.normalized) {
      setErrorMsg(validation.error ?? 'Please review your student profile inputs.');
      return;
    }

    const updatedProfile: StudentProfile = {
      ...validation.normalized,
      skippedSetup: false,
      updatedAt: Date.now(),
    };

    onSaveProfile(updatedProfile);
    setSavedNotice(
      'Student profile saved locally. Your dashboard summary and study suggestions have been updated.'
    );
  };

  return (
    <div className="space-y-7">
      {/* Top Header & Completion Card */}
      <section className="rounded-2xl liquid-glass-hero p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Dashboard
            </button>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Student Profile
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Personalize your subjects, weekly study commitment, daily routines, and learning preferences. Stored strictly in your browser with no account required.
            </p>
          </div>

          <div className="w-full sm:w-64 space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                Profile completion
              </span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {draftCompletion.percentage}%
              </span>
            </div>
            <div
              className="h-2 w-full rounded-full bg-slate-900/[0.08] overflow-hidden"
              role="progressbar"
              aria-valuenow={draftCompletion.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Student profile completion percentage"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${draftCompletion.percentage}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-600 tabular-nums">
              {profile.updatedAt
                ? `Last saved ${formatDisplayDate(
                    formatLocalDateISO(new Date(profile.updatedAt))
                  )}`
                : 'Not saved yet · Local browser storage'}
            </p>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Section A: Academic Details */}
        <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-6">
          <div className="pb-4 border-b border-slate-900/[0.08] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" aria-hidden="true" />
                Academic Details
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Select your current academic stage and organize your active courses.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              {currentSubjects.length} selected
            </span>
          </div>

          {/* Class / Grade Dropdown */}
          <div className="max-w-md">
            <label
              htmlFor="profile-grade-level"
              className="block text-xs font-medium text-slate-700 mb-2"
            >
              Class / Grade <span className="text-rose-600">*</span>
            </label>
            <select
              id="profile-grade-level"
              value={gradeLevel}
              onChange={(e) => {
                setGradeLevel(e.target.value);
                clearFeedback();
              }}
              className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20 transition-colors"
            >
              <option value="" className="bg-white text-slate-500">
                Select your class or grade...
              </option>
              {GRADE_LEVEL_OPTIONS.map((option) => (
                <option key={option} value={option} className="bg-white text-slate-900">
                  {option}
                </option>
              ))}
            </select>
          </div>

          {/* Subjects Currently Studying */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-medium text-slate-700">
                Subjects currently studying <span className="text-rose-600">*</span>
              </label>
              <span className="text-[11px] text-slate-500">
                Click to select one or more subjects
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableSubjects.map((subject) => {
                const selected = currentSubjects.some(
                  (s) => s.toLowerCase() === subject.toLowerCase()
                );
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => handleToggleCurrentSubject(subject)}
                    aria-pressed={selected}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      selected
                        ? 'bg-blue-600 text-white border border-blue-600 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.45)]'
                        : 'liquid-glass-segment text-slate-700 hover:text-slate-950 hover:bg-white/80'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    <span>{subject}</span>
                  </button>
                );
              })}
            </div>

            {/* Add Custom Subject */}
            <div className="pt-1 flex flex-wrap items-center gap-2 max-w-md">
              <label htmlFor="profile-custom-subject" className="sr-only">
                Add a custom subject
              </label>
              <input
                id="profile-custom-subject"
                type="text"
                value={customSubjectInput}
                onChange={(e) => setCustomSubjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSubject();
                  }
                }}
                placeholder="Add custom subject (e.g., Physics, Economics)"
                className="flex-1 min-w-[200px] h-10 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={handleAddCustomSubject}
                className="h-10 px-4 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Subject
              </button>
            </div>
          </div>

          {/* Strong Subjects & Subjects to Improve */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 border-t border-slate-900/[0.08]">
            <div className="space-y-2.5">
              <div>
                <span className="block text-xs font-medium text-slate-700">
                  Strong subjects
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Subjects where you already feel confident
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableSubjects.map((subject) => {
                  const selected = strongSubjects.some(
                    (s) => s.toLowerCase() === subject.toLowerCase()
                  );
                  return (
                    <button
                      key={`strong-${subject}`}
                      type="button"
                      onClick={() => handleToggleStrongSubject(subject)}
                      aria-pressed={selected}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        selected
                          ? 'bg-emerald-600 text-white border border-emerald-600 shadow-xs'
                          : 'liquid-glass-segment text-slate-700 hover:text-slate-950 hover:bg-white/80'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      <span>{subject}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <span className="block text-xs font-medium text-slate-700">
                  Subjects to improve
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Prioritized in your Dashboard study suggestions
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableSubjects.map((subject) => {
                  const selected = improveSubjects.some(
                    (s) => s.toLowerCase() === subject.toLowerCase()
                  );
                  return (
                    <button
                      key={`improve-${subject}`}
                      type="button"
                      onClick={() => handleToggleImproveSubject(subject)}
                      aria-pressed={selected}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        selected
                          ? 'bg-amber-600 text-white border border-amber-600 shadow-xs'
                          : 'liquid-glass-segment text-slate-700 hover:text-slate-950 hover:bg-white/80'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      <span>{subject}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section B: Learning Goals */}
        <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-6">
          <div className="pb-4 border-b border-slate-900/[0.08]">
            <h3 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" aria-hidden="true" />
              Learning Goals
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Set a sustainable weekly study target along with personal sleep and hydration reminders. Sleep and water goals stay separate from study analytics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Weekly study goal */}
            <div className="space-y-2.5">
              <label
                htmlFor="profile-weekly-goal"
                className="flex items-center gap-1.5 text-xs font-medium text-slate-700"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                Weekly study goal (hours) <span className="text-rose-600">*</span>
              </label>
              <input
                id="profile-weekly-goal"
                type="number"
                min={1}
                max={100}
                step={1}
                value={weeklyStudyGoalHours}
                onChange={(e) => {
                  setWeeklyStudyGoalHours(e.target.value);
                  clearFeedback();
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="flex flex-wrap gap-1.5">
                {WEEKLY_GOAL_PRESETS.map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => {
                      setWeeklyStudyGoalHours(String(hrs));
                      clearFeedback();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                      Number(weeklyStudyGoalHours) === hrs
                        ? 'bg-white/95 border border-white text-slate-900 font-semibold shadow-xs'
                        : 'liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>

            {/* Daily sleep goal */}
            <div className="space-y-2.5">
              <label
                htmlFor="profile-sleep-goal"
                className="flex items-center gap-1.5 text-xs font-medium text-slate-700"
              >
                <Moon className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                Daily sleep goal (hours) <span className="text-rose-600">*</span>
              </label>
              <input
                id="profile-sleep-goal"
                type="number"
                min={4}
                max={14}
                step={0.5}
                value={dailySleepGoalHours}
                onChange={(e) => {
                  setDailySleepGoalHours(e.target.value);
                  clearFeedback();
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="flex flex-wrap gap-1.5">
                {SLEEP_GOAL_PRESETS.map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => {
                      setDailySleepGoalHours(String(hrs));
                      clearFeedback();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                      Number(dailySleepGoalHours) === hrs
                        ? 'bg-white/95 border border-white text-slate-900 font-semibold shadow-xs'
                        : 'liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>

            {/* Daily water goal */}
            <div className="space-y-2.5">
              <label
                htmlFor="profile-water-goal"
                className="flex items-center gap-1.5 text-xs font-medium text-slate-700"
              >
                <Droplets className="w-3.5 h-3.5 text-cyan-600" aria-hidden="true" />
                Daily water goal (glasses) <span className="text-rose-600">*</span>
              </label>
              <input
                id="profile-water-goal"
                type="number"
                min={1}
                max={20}
                step={1}
                value={dailyWaterGoalGlasses}
                onChange={(e) => {
                  setDailyWaterGoalGlasses(e.target.value);
                  clearFeedback();
                }}
                className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="flex flex-wrap gap-1.5">
                {WATER_GOAL_PRESETS.map((glasses) => (
                  <button
                    key={glasses}
                    type="button"
                    onClick={() => {
                      setDailyWaterGoalGlasses(String(glasses));
                      clearFeedback();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                      Number(dailyWaterGoalGlasses) === glasses
                        ? 'bg-white/95 border border-white text-slate-900 font-semibold shadow-xs'
                        : 'liquid-glass-segment text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    {glasses}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section C: Skills & Interests */}
        <section className="rounded-2xl liquid-glass-card p-6 sm:p-7 space-y-6">
          <div className="pb-4 border-b border-slate-900/[0.08]">
            <h3 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600" aria-hidden="true" />
              Skills &amp; Interests
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Choose the skills you want to build and how you learn most effectively.
            </p>
          </div>

          {/* Skills interested in learning */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="block text-xs font-medium text-slate-700">
                Skills interested in learning
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {skillsInterested.length} selected
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableSkills.map((skill) => {
                const selected = skillsInterested.some(
                  (s) => s.toLowerCase() === skill.toLowerCase()
                );
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setSkillsInterested((prev) => toggleInList(prev, skill));
                    }}
                    aria-pressed={selected}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      selected
                        ? 'bg-blue-600 text-white border border-blue-600 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.45)]'
                        : 'liquid-glass-segment text-slate-700 hover:text-slate-950 hover:bg-white/80'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    <span>{skill}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2 max-w-md">
              <label htmlFor="profile-custom-skill" className="sr-only">
                Add a custom skill
              </label>
              <input
                id="profile-custom-skill"
                type="text"
                value={customSkillInput}
                onChange={(e) => setCustomSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSkill();
                  }
                }}
                placeholder="Add custom skill (e.g., UI Design, Public Debate)"
                className="flex-1 min-w-[200px] h-10 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={handleAddCustomSkill}
                className="h-10 px-4 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Skill
              </button>
            </div>
          </div>

          {/* Career interests (optional) */}
          <div className="max-w-xl">
            <label
              htmlFor="profile-career-interests"
              className="block text-xs font-medium text-slate-700 mb-2"
            >
              Career interests <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="profile-career-interests"
              type="text"
              maxLength={120}
              value={careerInterests}
              onChange={(e) => {
                setCareerInterests(e.target.value);
                clearFeedback();
              }}
              placeholder="e.g., Software Engineering, Data Science, or Academic Research"
              className="w-full h-11 px-3.5 rounded-xl liquid-glass-input text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Preferred Learning Style */}
          <div className="space-y-3 pt-2 border-t border-slate-900/[0.08]">
            <span className="block text-xs font-medium text-slate-700">
              Preferred learning style <span className="text-rose-600">*</span>
            </span>

            <div
              role="radiogroup"
              aria-label="Preferred learning style"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {LEARNING_STYLE_OPTIONS.map((opt) => {
                const selected = learningStyle === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`rounded-xl p-4 flex items-start gap-3 cursor-pointer transition-all border ${
                      selected
                        ? 'bg-white/95 border-blue-500/60 shadow-[0_6px_18px_-6px_rgba(37,99,235,0.22)]'
                        : 'liquid-glass-segment hover:bg-white/75 border-white/85'
                    }`}
                  >
                    <input
                      type="radio"
                      name="preferred-learning-style"
                      value={opt.value}
                      checked={selected}
                      onChange={() => {
                        setLearningStyle(opt.value);
                        clearFeedback();
                      }}
                      className="mt-1 accent-blue-600 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900">
                        {opt.value}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                        {opt.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </section>

        {/* Validation & Save Feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 backdrop-blur-md px-4 py-3 text-sm text-rose-700 font-medium"
          >
            {errorMsg}
          </div>
        )}

        {savedNotice && (
          <div
            role="status"
            className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 backdrop-blur-md px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-800"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Form Actions */}
        <div className="rounded-2xl liquid-glass-card p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="min-h-[42px] px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-xs sm:text-sm font-medium text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Dashboard
            </button>

            {!savedCompletion.isComplete && !profile.skippedSetup && (
              <button
                type="button"
                onClick={() => {
                  onSkipProfile();
                  onNavigate('dashboard');
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-950 hover:bg-white/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Skip for Now
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="min-h-[42px] px-4 py-2 rounded-xl liquid-glass-segment hover:bg-white/85 text-sm font-medium text-slate-700 hover:text-slate-950 cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="min-h-[42px] px-6 py-2 rounded-xl liquid-glass-btn-primary text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              {savedCompletion.isComplete ? 'Update Profile' : 'Save Profile'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
