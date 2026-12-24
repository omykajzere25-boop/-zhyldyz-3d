import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Pause, Play, RotateCcw } from 'lucide-react';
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
    <section className="mx-auto max-w-6xl px-5 pt-7 pb-14 sm:px-8 sm:pt-10 sm:pb-16">
      {/* Top breadcrumb + Prev/Next + completion toggle */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {prevSection ? (
            <button
              type="button"
              onClick={() => onSelectSection(prevSection.id)}
              className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Артқа</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/70 bg-white/40 px-3.5 py-2 text-[13px] font-medium text-slate-400">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Артқа</span>
            </span>
          )}

          {nextSection ? (
            <button
              type="button"
              onClick={() => onSelectSection(nextSection.id)}
              className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-semibold text-sky-700 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <span>Келесі бөлім</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onCompleteLesson}
              className="btn-spatial-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <span>Сабақты аяқтау</span>
              <CheckCircle2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[13px] text-slate-500">
          <span>
            Кезең {section.order}/{LESSON_SECTIONS.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            {startMin}–{endMin} мин
          </span>
          <button
            type="button"
            onClick={() => onToggleSectionCompleted(section.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
              isCompleted
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-sky-200 bg-white/80 text-sky-700 hover:bg-sky-50'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isCompleted ? 'Өтілді' : 'Өтілді деп белгілеу'}</span>
          </button>
        </div>
      </div>

      {/* Section Title Header + Stage Countdown Timer */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-[13px] font-medium text-sky-700">
            {section.tier === 'core'
              ? 'Негізгі интерактивті модуль'
              : section.tier === 'extended'
                ? 'Қосымша оқу бөлімі'
                : `Сабақ кезеңі · ${section.order}/${LESSON_SECTIONS.length}`}
          </p>
          <h1 className="mt-1.5 text-[clamp(1.9rem,3.6vw,2.65rem)] font-bold tracking-[-0.03em] text-slate-900">
            {section.title}
          </h1>
          <p className="mt-2.5 text-[15.5px] leading-[1.65] text-slate-600">
            {section.fullDescription}
          </p>
        </div>

        <div
          className={`glass-panel flex shrink-0 flex-col gap-2.5 px-5 py-3.5 transition-colors ${
            isLowTime ? 'border-rose-300/90 bg-rose-50/70' : ''
          }`}
        >
          <div className="flex items-center gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500 whitespace-nowrap">
                <Clock className={`h-3.5 w-3.5 ${isLowTime ? 'text-rose-600' : 'text-sky-600'}`} />
                <span>Бөлім таймері ({section.durationMinutes} мин)</span>
              </span>
              <p
                className={`font-mono-tabular mt-0.5 text-[26px] font-semibold tracking-tight leading-none ${
                  isLowTime ? 'text-rose-700' : 'text-slate-900'
                }`}
              >
                {formatClock(remainingSectionSeconds)}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleTimer}
                className="btn-spatial-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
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
                className="btn-spatial-secondary flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                aria-label="Бөлім таймерін қайта бастау"
                title="Бөлім таймерін қайта бастау"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="h-1 w-full overflow-hidden rounded-full bg-sky-100/90">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${
                isLowTime
                  ? 'bg-rose-500'
                  : 'bg-gradient-to-r from-sky-500 via-cyan-400 to-teal-400'
              }`}
              style={{ transform: `scaleX(${timerPercent / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* SECTION BODY: Interactive 3D assets woven directly into educational flow */}
      <div className="flex flex-col gap-8">
        {section.id === 'home' && (
          <div className="glass-panel p-6 sm:p-8">
            <h2 className="font-display text-[19px] font-semibold text-slate-900">
              Сабақтың мақсаты мен міндеттері
            </h2>
            <p className="mt-1.5 text-[14px] text-slate-600">
              Бұл кезеңге 1 минут бөлінген. Уақыт аяқталғанда келесі «3D модельдеу» бөліміне автоматты түрде өтесің.
            </p>
            <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              {section.learningGoals.map((goal, idx) => (
                <li
                  key={goal}
                  className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-white/80 p-4 text-[13.5px] leading-[1.55] text-slate-700"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono-tabular text-[11.5px] font-semibold text-sky-700">
                    {idx + 1}
                  </span>
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {section.id === 'modeling' && (
          <>
            <ModelViewer3D
              initialModel="cube"
              allowedModels={['cube', 'sphere', 'cylinder', 'cone', 'camera', 'vr-headset']}
            />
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
              <div className="mb-3 px-1">
                <h2 className="font-display text-[19px] font-semibold text-slate-900">
                  AR тәжірибесі: 3D-принтер (&lt;model-viewer&gt;)
                </h2>
                <p className="mt-1 text-[13.5px] text-slate-600">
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

        {/* Bottom Prev / Next Stage Navigation */}
        <div className="flex flex-col gap-3 border-t border-sky-100/90 pt-6 sm:flex-row sm:items-center sm:justify-between">
          {prevSection ? (
            <button
              type="button"
              onClick={() => onSelectSection(prevSection.id)}
              className="btn-spatial-secondary inline-flex items-center gap-2.5 rounded-2xl px-5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ArrowLeft className="h-4 w-4 text-slate-500" />
              <div>
                <p className="text-[11px] text-slate-500">Артқа</p>
                <p className="text-[14px] font-semibold text-slate-900">{prevSection.title}</p>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextSection ? (
            <button
              type="button"
              onClick={() => onSelectSection(nextSection.id)}
              className="btn-spatial-primary inline-flex items-center justify-end gap-2.5 rounded-2xl px-5 py-3 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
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
              className="btn-spatial-primary inline-flex items-center justify-end gap-2.5 rounded-2xl px-5 py-3 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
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
