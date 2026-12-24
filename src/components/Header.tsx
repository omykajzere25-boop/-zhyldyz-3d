import { ArrowRight, CheckCircle2, Clock, Menu, Pause, Play, RotateCcw } from 'lucide-react';
import { getNextSection, getSectionById } from '../data/lessonData';
import { formatClock } from '../hooks/useLessonTimer';
import type { SectionId } from '../types/lesson';

interface HeaderProps {
  activeSectionId: SectionId;
  hasLessonStarted: boolean;
  isLessonCompleted: boolean;
  remainingSectionSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onResetSectionTimer: () => void;
  onOpenMobileMenu: () => void;
  onPrimaryAction: () => void;
}

export function Header({
  activeSectionId,
  hasLessonStarted,
  isLessonCompleted,
  remainingSectionSeconds,
  isTimerRunning,
  onToggleTimer,
  onResetSectionTimer,
  onOpenMobileMenu,
  onPrimaryAction,
}: HeaderProps) {
  const activeSection = getSectionById(activeSectionId);
  const nextSection = getNextSection(activeSectionId);
  const isLowTime =
    hasLessonStarted && !isLessonCompleted && isTimerRunning && remainingSectionSeconds <= 30;

  const timerAriaLabel = isTimerRunning
    ? 'Таймерді кідірту'
    : hasLessonStarted
      ? 'Таймерді жалғастыру'
      : 'Таймерді бастау';

  let primaryLabel = 'Сабақты бастау';
  if (isLessonCompleted) {
    primaryLabel = 'Қайта бастау';
  } else if (hasLessonStarted && nextSection) {
    primaryLabel = 'Келесі бөлім';
  } else if (hasLessonStarted && !nextSection) {
    primaryLabel = 'Сабақты аяқтау';
  }

  return (
    <header className="glass-header sticky top-0 z-30 flex h-15 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile drawer button + Clean Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/12 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          aria-label="Сабақ мәзірін ашу"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-[13.5px] whitespace-nowrap">
          <span className="font-display font-bold text-white lg:hidden">3D LAB</span>
          <span className="hidden text-slate-400 lg:inline">Сабақ</span>
          <span className="text-slate-600" aria-hidden="true">
            /
          </span>
          <span className="truncate font-semibold text-white">
            {isLessonCompleted ? 'Аяқталды' : `${activeSection.order}. ${activeSection.title}`}
          </span>
        </div>
      </div>

      {/* Right: Luminous active-section timer + 1 primary action */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <div
          className={`flex items-center gap-1 rounded-xl border px-2 py-1 backdrop-blur-md transition-colors ${
            isLowTime
              ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
              : 'border-violet-300/20 bg-white/[0.05] text-white'
          }`}
        >
          <button
            type="button"
            onClick={onToggleTimer}
            disabled={isLessonCompleted}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-violet-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            aria-label={timerAriaLabel}
            title={timerAriaLabel}
          >
            {isTimerRunning ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
            )}
          </button>

          <span
            className={`inline-flex items-center gap-1.5 font-mono-tabular px-1 text-[13px] font-semibold whitespace-nowrap ${
              isLowTime ? 'text-rose-200' : 'text-cyan-200'
            }`}
            aria-label="Ағымдағы бөлімнің қалған уақыты"
          >
            <Clock className="hidden h-3.5 w-3.5 text-slate-400 sm:inline" />
            <span>{formatClock(remainingSectionSeconds)}</span>
          </span>

          <button
            type="button"
            onClick={onResetSectionTimer}
            disabled={isLessonCompleted}
            className="hidden h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            aria-label="Бөлім таймерін қайта бастау"
            title="Бөлім таймерін қайта бастау"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={onPrimaryAction}
          className="btn-spatial-primary hidden items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-semibold whitespace-nowrap sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <span>{primaryLabel}</span>
          {hasLessonStarted && !nextSection && !isLessonCompleted ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </header>
  );
}
