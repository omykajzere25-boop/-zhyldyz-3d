import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { LESSON_SECTIONS, getSectionOffsetMinutes } from '../data/lessonData';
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
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onSelectSection: (id: SectionId) => void;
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
  isTimerRunning,
  onToggleTimer,
  onSelectSection,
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
  const currentIndex = LESSON_SECTIONS.findIndex((s) => s.id === section.id);
  const prevSection = currentIndex > 0 ? LESSON_SECTIONS[currentIndex - 1] : null;
  const nextSection =
    currentIndex < LESSON_SECTIONS.length - 1 ? LESSON_SECTIONS[currentIndex + 1] : null;

  const startMin = getSectionOffsetMinutes(section.id);
  const endMin = startMin + section.durationMinutes;
  const isCompleted = progress.completedSections.includes(section.id);

  return (
    <section className="mx-auto max-w-6xl px-5 pt-8 pb-16 sm:px-8 sm:pt-12 sm:pb-20">
      {/* Top breadcrumb / back control + completion toggle */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectSection('home')}
          className="inline-flex items-center gap-2 rounded-lg py-1 text-[14px] font-medium text-slate-600 transition-colors hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Басты бетке оралу</span>
        </button>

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

      {/* Section Title Header + Compact Stage Timer */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-[13px] font-medium text-sky-700">
            {section.tier === 'core'
              ? 'Негізгі интерактивті модуль'
              : section.tier === 'extended'
                ? 'Қосымша оқу бөлімі'
                : 'Сабақ кезеңі'}
          </p>
          <h1 className="mt-1.5 text-[clamp(1.9rem,3.6vw,2.65rem)] font-bold tracking-[-0.03em] text-slate-900">
            {section.title}
          </h1>
          <p className="mt-2.5 text-[15.5px] leading-[1.65] text-slate-600">
            {section.fullDescription}
          </p>
        </div>

        <div className="glass-panel flex shrink-0 items-center gap-4 px-5 py-3.5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500">
              <Clock className="h-3.5 w-3.5 text-sky-600" />
              <span>Бөлім уақыты ({section.durationMinutes} мин)</span>
            </span>
            <p className="font-mono-tabular mt-0.5 text-[24px] font-semibold tracking-tight text-slate-900 leading-none">
              {formatClock(remainingSectionSeconds)}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTimer}
            className="btn-spatial-primary rounded-xl px-4 py-2 text-[13px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            {isTimerRunning ? 'Кідірту' : 'Бастау'}
          </button>
        </div>
      </div>

      {/* SECTION BODY: Interactive 3D assets woven directly into educational flow */}
      <div className="flex flex-col gap-8">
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
                <p className="text-[11px] text-slate-500">Алдыңғы бөлім</p>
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
              onClick={() => onSelectSection('home')}
              className="btn-spatial-primary inline-flex items-center justify-end gap-2.5 rounded-2xl px-5 py-3 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <div>
                <p className="text-[11px] text-white/80">Аяқтау</p>
                <p className="text-[14px] font-semibold text-white">Басты бетке оралу</p>
              </div>
              <ArrowRight className="h-4 w-4 text-white" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
