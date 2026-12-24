import {
  ArrowLeft,
  ArrowRight,
  Award,
  Box,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Footprints,
  Glasses,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import {
  LESSON_SECTIONS,
  getNextSection,
  getPrevSection,
  getSectionOffsetMinutes,
} from '../data/lessonData';
import type { PracticeProgress, StoredProgress } from '../hooks/useLessonProgress';
import { formatClock } from '../hooks/useLessonTimer';
import type { LessonSection, SectionId } from '../types/lesson';
import { PracticeSection } from './lesson/PracticeSection';
import { SummarySection } from './lesson/SummarySection';
import { TasksSection } from './lesson/TasksSection';
import { TheorySectionView } from './lesson/TheorySectionView';
import { JumpStart3DEmbed } from './viewers/JumpStart3DEmbed';
import { ModelViewer3D } from './viewers/ModelViewer3D';
import { PanoramaViewer360 } from './viewers/PanoramaViewer360';
import { SolarSystemARViewer } from './viewers/SolarSystemARViewer';
import { VirtualTourSection } from './viewers/VirtualTourSection';

interface SectionWorkspaceProps {
  section: LessonSection;
  remainingSectionSeconds: number;
  sectionTotalSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onResetSectionTimer: () => void;
  onSelectSection: (id: SectionId) => void;
  onCompleteLesson: () => void;
  progress: StoredProgress;
  selfCheckScore: number;
  tasksTotalScore: number;
  totalScore: number;
  maxScores: {
    selfCheck: number;
    task1: number;
    task2: number;
    task3: number;
    task4: number;
    total: number;
  };
  onToggleSectionCompleted: (id: SectionId) => void;
  onAnswerSelfCheck: (sectionId: SectionId, optionIndex: number) => void;
  onSetTaskScore: (taskKey: 'task1' | 'task2' | 'task3' | 'task4', score: number | null) => void;
  onUpdatePractice: (patch: Partial<PracticeProgress>) => void;
  onSetSelfRating: (rating: number) => void;
  onResetAllProgress: () => void;
}

export function SectionWorkspace({
  section,
  remainingSectionSeconds,
  sectionTotalSeconds,
  isTimerRunning,
  onToggleTimer,
  onResetSectionTimer,
  onSelectSection,
  onCompleteLesson,
  progress,
  selfCheckScore,
  tasksTotalScore,
  totalScore,
  maxScores,
  onToggleSectionCompleted,
  onAnswerSelfCheck,
  onSetTaskScore,
  onUpdatePractice,
  onSetSelfRating,
  onResetAllProgress,
}: SectionWorkspaceProps) {
  const prevSection = getPrevSection(section.id);
  const nextSection = getNextSection(section.id);
  const [modelingMode, setModelingMode] = useState<'viewer' | 'builder'>('viewer');

  const startMin = getSectionOffsetMinutes(section.id);
  const endMin = startMin + section.durationMinutes;
  const isCompleted = progress.completedSections.includes(section.id);
  const isPausedMidway =
    !isTimerRunning && remainingSectionSeconds > 0 && remainingSectionSeconds < sectionTotalSeconds;
  const isLowTime = isTimerRunning && remainingSectionSeconds <= 30;
  const timerPercent =
    sectionTotalSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSectionSeconds / sectionTotalSeconds) * 100))
      : 0;

  return (
    <section
      key={section.id}
      className="animate-stage-enter mx-auto max-w-6xl px-5 pt-7 pb-12 sm:px-8 sm:pt-9 sm:pb-16"
    >
      {/* Dynamic Dark Glass Stage Header */}
      <div className="mb-7 border-b border-white/10 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-cyan-300">
              Кезең {section.order}/{LESSON_SECTIONS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-slate-300">
              {startMin}–{endMin} мин ({section.durationMinutes} мин)
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {section.tier === 'core'
                ? 'Негізгі модуль'
                : section.tier === 'extended'
                  ? 'Қосымша бөлім'
                  : 'Сабақ кезеңі'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleSectionCompleted(section.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-[12.5px] font-medium transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
              isCompleted
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                : 'border-white/15 bg-white/[0.06] text-slate-200 hover:border-violet-300/40 hover:bg-white/10'
            }`}
          >
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>{isCompleted ? 'Өтілді' : 'Өтілді деп белгілеу'}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="font-display text-[clamp(1.85rem,3.4vw,2.5rem)] font-bold tracking-[-0.03em] text-white">
              {section.title}
            </h1>
            <p className="mt-2 text-[15px] leading-[1.65] text-slate-300">
              {section.fullDescription}
            </p>
          </div>

          {/* Luminous Inline Stage Timer Card */}
          <div
            className={`glass-panel flex shrink-0 flex-col gap-2.5 px-5 py-3.5 transition-colors ${
              isLowTime ? 'border-rose-400/55 bg-rose-950/40' : ''
            }`}
          >
            <div className="flex items-center gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 whitespace-nowrap">
                  <Clock className={`h-3 w-3 ${isLowTime ? 'text-rose-400' : 'text-cyan-300'}`} />
                  <span>Бөлім таймері</span>
                </p>
                <p
                  className={`font-mono-tabular mt-0.5 text-[24px] font-bold leading-none tracking-tight ${
                    isLowTime ? 'text-rose-300' : 'text-white'
                  }`}
                >
                  {formatClock(remainingSectionSeconds)}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  className="btn-spatial-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  {isTimerRunning ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Кідірту</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>{isPausedMidway ? 'Жалғастыру' : 'Бастау'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onResetSectionTimer}
                  className="btn-spatial-secondary flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                  aria-label="Бөлім таймерін қайта бастау"
                  title="Бөлім таймерін қайта бастау"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${
                  isLowTime
                    ? 'bg-rose-400'
                    : 'bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-400'
                }`}
                style={{ transform: `scaleX(${timerPercent / 100})` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION BODY */}
      <div className="flex flex-col gap-6">
        {section.id === 'home' && (
          <div className="flex flex-col gap-6">
            {/* Vibrant Visual Intro Banner */}
            <div className="glass-panel relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="relative flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-cyan-300/35 bg-cyan-400/15 px-3 py-1 text-[12px] font-semibold text-cyan-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Интерактивті 3D зертхана</span>
                  </span>
                  <h2 className="mt-3 font-display text-[22px] sm:text-[26px] font-bold leading-tight text-white">
                    Сабақтың мақсаты мен міндеттері
                  </h2>
                  <p className="mt-2 text-[14px] leading-[1.6] text-slate-200">
                    Бұл кезеңге <strong className="text-cyan-200">1 минут</strong> бөлінген. Әр бөлімде нақты 3D модельдер, <strong className="text-amber-200">Бәйтерек 360° панорамасы</strong>, Matterport виртуалды туры және VR/AR тәжірибелері бар.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectSection('modeling')}
                      className="btn-spatial-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold"
                    >
                      <span>3D модельдеуден бастау</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSection('panorama')}
                      className="btn-spatial-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold"
                    >
                      <Compass className="h-4 w-4 text-amber-300" />
                      <span>Бәйтерек 360° ашу</span>
                    </button>
                  </div>
                </div>

                <div className="relative min-h-[200px] lg:col-span-5 lg:min-h-full">
                  <img
                    src="/src/assets/images/lesson_intro_lab_1798137795422.jpg"
                    alt="Футуристік 3D зертхана"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1f1742] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#221b44] lg:via-[#221b44]/20 lg:to-transparent" />
                  <div className="absolute right-4 bottom-4 flex flex-wrap gap-2">
                    <span className="rounded-lg border border-white/25 bg-[#1a1338]/80 px-2.5 py-1 font-mono-tabular text-[11.5px] font-semibold text-cyan-200">
                      8 кезең
                    </span>
                    <span className="rounded-lg border border-white/25 bg-[#1a1338]/80 px-2.5 py-1 font-mono-tabular text-[11.5px] font-semibold text-fuchsia-200">
                      45 мин
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Colorful Icon-Led Learning Goals */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {section.learningGoals.map((goal, idx) => {
                const palettes = [
                  {
                    ring: 'border-cyan-400/35 from-cyan-500/18 to-blue-500/8',
                    iconBg: 'bg-cyan-400/20 text-cyan-200 border-cyan-300/35',
                    num: 'text-cyan-300',
                    Icon: Target,
                  },
                  {
                    ring: 'border-violet-400/35 from-violet-500/18 to-fuchsia-500/8',
                    iconBg: 'bg-violet-400/20 text-violet-200 border-violet-300/35',
                    num: 'text-violet-300',
                    Icon: Layers,
                  },
                  {
                    ring: 'border-emerald-400/35 from-emerald-500/18 to-teal-500/8',
                    iconBg: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/35',
                    num: 'text-emerald-300',
                    Icon: Compass,
                  },
                ];
                const p = palettes[idx % palettes.length];
                const GoalIcon = p.Icon;
                return (
                  <div
                    key={goal}
                    className={`rounded-2xl border bg-gradient-to-br p-5 backdrop-blur-md transition-transform hover:-translate-y-0.5 ${p.ring}`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border ${p.iconBg}`}
                      >
                        <GoalIcon className="h-4.5 w-4.5" />
                      </span>
                      <span className={`font-mono-tabular text-[12px] font-bold ${p.num}`}>
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="mt-3.5 text-[14px] leading-[1.6] font-medium text-white">
                      {goal}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Interactive 8-Stage Quick Explorer */}
            <div className="glass-panel p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-[17px] font-semibold text-white">
                  Сабақ ішінде сені не күтеді?
                </h3>
                <span className="text-[12.5px] text-cyan-200">
                  Кез келген бөлімді басып тікелей аш
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { id: 'home' as const, Icon: Sparkles, color: 'text-fuchsia-300 bg-fuchsia-500/20 border-fuchsia-400/35' },
                  { id: 'modeling' as const, Icon: Box, color: 'text-cyan-300 bg-cyan-500/20 border-cyan-400/35' },
                  { id: 'panorama' as const, Icon: Compass, color: 'text-amber-300 bg-amber-500/20 border-amber-400/35' },
                  { id: 'tour' as const, Icon: Footprints, color: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/35' },
                  { id: 'vr-ar' as const, Icon: Glasses, color: 'text-violet-300 bg-violet-500/20 border-violet-400/35' },
                  { id: 'tasks' as const, Icon: ClipboardCheck, color: 'text-sky-300 bg-sky-500/20 border-sky-400/35' },
                  { id: 'practice' as const, Icon: Wrench, color: 'text-rose-300 bg-rose-500/20 border-rose-400/35' },
                  { id: 'summary' as const, Icon: Award, color: 'text-yellow-300 bg-yellow-500/20 border-yellow-400/35' },
                ].map((meta) => {
                  const s = LESSON_SECTIONS.find((sec) => sec.id === meta.id)!;
                  const done = progress.completedSections.includes(s.id);
                  const StageIcon = meta.Icon;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectSection(s.id)}
                      className="group flex flex-col items-start rounded-xl border border-white/12 bg-white/[0.05] p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-cyan-300/45 hover:bg-white/[0.1]"
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className={`flex h-8 w-8 items-center justify-center rounded-lg border ${meta.color}`}>
                          <StageIcon className="h-4 w-4" />
                        </span>
                        <span className="font-mono-tabular text-[11.5px] font-medium text-slate-300">
                          {done ? '✓ ' : ''}{s.durationMinutes} мин
                        </span>
                      </div>
                      <p className="mt-2.5 font-display text-[14px] font-semibold text-white group-hover:text-cyan-200">
                        {s.order}. {s.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-[1.45] text-slate-300">
                        {s.shortDescription}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {section.id === 'modeling' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="3D модельдеу режимі"
                className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/15 bg-white/[0.05] p-1 backdrop-blur-md"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={modelingMode === 'viewer'}
                  onClick={() => setModelingMode('viewer')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    modelingMode === 'viewer'
                      ? 'bg-gradient-to-r from-violet-500 to-cyan-500 text-white shadow-[0_6px_18px_-6px_rgba(168,85,247,0.7)]'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Дайын 3D модельдер</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={modelingMode === 'builder'}
                  onClick={() => setModelingMode('builder')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    modelingMode === 'builder'
                      ? 'bg-gradient-to-r from-violet-500 to-cyan-500 text-white shadow-[0_6px_18px_-6px_rgba(168,85,247,0.7)]'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>JumpStart 3D конструкторы</span>
                </button>
              </div>

              {modelingMode === 'builder' && (
                <p className="text-[12.5px] text-slate-400">
                  Нөлден бастап өз 3D моделіңді құрастыру ортасы
                </p>
              )}
            </div>

            {modelingMode === 'viewer' ? (
              <ModelViewer3D
                initialModel="cube"
                allowedModels={[
                  'cube',
                  'sphere',
                  'cylinder',
                  'cone',
                  'camera',
                  'vr-headset',
                  '3d-printer',
                ]}
              />
            ) : (
              <JumpStart3DEmbed />
            )}

            <TheorySectionView
              sectionId="modeling"
              selectedAnswer={progress.selfCheckAnswers.modeling}
              onAnswerSelfCheck={onAnswerSelfCheck}
            />
          </>
        )}

        {section.id === 'panorama' && (
          <>
            <PanoramaViewer360 />
            <TheorySectionView
              sectionId="panorama"
              selectedAnswer={progress.selfCheckAnswers.panorama}
              onAnswerSelfCheck={onAnswerSelfCheck}
            />
          </>
        )}

        {section.id === 'tour' && (
          <>
            <VirtualTourSection />
            <TheorySectionView
              sectionId="tour"
              selectedAnswer={progress.selfCheckAnswers.tour}
              onAnswerSelfCheck={onAnswerSelfCheck}
            />
          </>
        )}

        {section.id === 'vr-ar' && (
          <>
            <TheorySectionView
              sectionId="vr-ar"
              selectedAnswer={progress.selfCheckAnswers['vr-ar']}
              onAnswerSelfCheck={onAnswerSelfCheck}
            />
            <div>
              <div className="mb-3">
                <h2 className="font-display text-[18px] font-semibold text-white">
                  AR тәжірибесі: 3D-принтер (&lt;model-viewer&gt;)
                </h2>
                <p className="mt-1 text-[13.5px] text-slate-300">
                  Сәйкес құрылғыда нақты AR режимінде қарау немесе кәдімгі 3D көрініспен танысу.
                </p>
              </div>
              <SolarSystemARViewer />
            </div>
          </>
        )}

        {section.id === 'tasks' && (
          <TasksSection
            taskScores={progress.taskScores}
            onSetTaskScore={onSetTaskScore}
            onGoToPractice={() => onSelectSection('practice')}
          />
        )}

        {section.id === 'practice' && (
          <PracticeSection
            practice={progress.practice}
            onUpdatePractice={onUpdatePractice}
            onSelectSection={onSelectSection}
          />
        )}

        {section.id === 'summary' && (
          <SummarySection
            progress={progress}
            selfCheckScore={selfCheckScore}
            tasksTotalScore={tasksTotalScore}
            totalScore={totalScore}
            maxScores={maxScores}
            onSetSelfRating={onSetSelfRating}
            onSelectSection={onSelectSection}
            onResetAll={onResetAllProgress}
          />
        )}

        {/* Bottom Prev / Next Navigation Bar */}
        <div className="mt-2 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          {prevSection ? (
            <button
              type="button"
              onClick={() => onSelectSection(prevSection.id)}
              className="btn-spatial-secondary inline-flex items-center gap-3 rounded-xl px-5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <ArrowLeft className="h-4 w-4 text-slate-300" />
              <div>
                <p className="text-[11px] text-slate-400">Артқа</p>
                <p className="text-[14px] font-semibold text-white">{prevSection.title}</p>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextSection ? (
            <button
              type="button"
              onClick={() => onSelectSection(nextSection.id)}
              className="btn-spatial-primary inline-flex items-center justify-end gap-3 rounded-xl px-5 py-3 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <div>
                <p className="text-[11px] text-white/80">Келесі бөлім</p>
                <p className="text-[14px] font-semibold text-white">{nextSection.title}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-white" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onCompleteLesson}
              className="btn-spatial-primary inline-flex items-center justify-end gap-3 rounded-xl px-5 py-3 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <div>
                <p className="text-[11px] text-white/80">Соңғы кезең</p>
                <p className="text-[14px] font-semibold text-white">Сабақты аяқтау</p>
              </div>
              <CheckCircle2 className="h-4 w-4 text-white" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
