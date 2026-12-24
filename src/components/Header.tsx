import { Check, Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { LESSON_SECTIONS } from '../data/lessonData';
import { formatClock } from '../hooks/useLessonTimer';
import type { SectionId } from '../types/lesson';

interface HeaderProps {
  activeSectionId: SectionId;
  completedSections: SectionId[];
  onSelectSection: (id: SectionId) => void;
  activeSectionOrder: number;
  totalSections: number;
  remainingSectionSeconds: number;
  isTimerRunning: boolean;
  hasLessonStarted: boolean;
  isLessonCompleted: boolean;
  onToggleTimer: () => void;
  onResetSectionTimer: () => void;
}

export function Header({
  activeSectionId,
  completedSections,
  onSelectSection,
  activeSectionOrder,
  totalSections,
  remainingSectionSeconds,
  isTimerRunning,
  hasLessonStarted,
  isLessonCompleted,
  onToggleTimer,
  onResetSectionTimer,
}: HeaderProps) {
  const navScrollRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Partial<Record<SectionId, HTMLButtonElement | null>>>({});

  const completedCount = completedSections.length;
  const completionPercent = Math.round((completedCount / Math.max(1, totalSections)) * 100);
  const isLowTime =
    hasLessonStarted && !isLessonCompleted && isTimerRunning && remainingSectionSeconds <= 30;

  // Keep active stage centered/visible inside horizontal mobile nav without scrolling the page vertically
  useEffect(() => {
    const container = navScrollRef.current;
    const activeEl = itemRefs.current[activeSectionId];
    if (!container || !activeEl) return;

    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.offsetWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeSectionId]);

  const timerAriaLabel = isTimerRunning
    ? 'Таймерді кідірту'
    : hasLessonStarted
      ? 'Таймерді жалғастыру'
      : 'Таймерді бастау';

  return (
    <header className="glass-header sticky top-0 z-50 w-full">
      {/* Row 1: Brand + Overall Lesson Progress (separate) + Active Section Timer */}
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onSelectSection('home')}
          className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          aria-label="3D LAB бастау бөлімі"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-cyan-400 to-teal-400 shadow-[0_6px_16px_-4px_rgba(14,165,233,0.45)] transition-transform duration-200 group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
              <path d="M12 12l8-4.5" />
              <path d="M12 12v9" />
              <path d="M12 12L4 7.5" />
            </svg>
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900">
            3D LAB
          </span>
        </button>

        <div className="flex items-center gap-3 sm:gap-5">
          {/* Overall Lesson Progress (strictly separated from section timer) */}
          <div className="hidden md:flex flex-col items-end gap-1">
            <div className="flex items-center gap-2 text-[11.5px] leading-none text-slate-600 whitespace-nowrap">
              <span className="font-semibold text-slate-800">
                Кезең {activeSectionOrder}/{totalSections}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                Өтілді {completedCount}/{totalSections}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono-tabular font-semibold text-sky-700">
                {completionPercent}%
              </span>
            </div>
            <div
              className="h-1.5 w-44 overflow-hidden rounded-full bg-sky-100/90"
              role="progressbar"
              aria-label="Сабақтың жалпы прогресі"
              aria-valuenow={completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400 transition-transform duration-300"
                style={{ transform: `scaleX(${completionPercent / 100})` }}
              />
            </div>
          </div>

          {/* Active Section Countdown Timer */}
          <div
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 shadow-[0_2px_10px_-4px_rgba(14,165,233,0.18)] transition-colors ${
              isLowTime
                ? 'border-rose-300/90 bg-rose-50/90'
                : 'border-sky-200/75 bg-white/80'
            }`}
          >
            <button
              type="button"
              onClick={onToggleTimer}
              disabled={isLessonCompleted}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-sky-700 transition-colors hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              aria-label={timerAriaLabel}
              title={timerAriaLabel}
            >
              {isTimerRunning ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
              )}
            </button>

            <div className="flex flex-col leading-none pr-0.5">
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 whitespace-nowrap">
                <Clock className="h-2.5 w-2.5" />
                <span>Бөлім таймері</span>
              </span>
              <span
                className={`font-mono-tabular min-w-[46px] text-center text-[13.5px] font-semibold whitespace-nowrap ${
                  isLowTime ? 'text-rose-700' : 'text-slate-900'
                }`}
                aria-label="Ағымдағы бөлімнің қалған уақыты"
              >
                {formatClock(remainingSectionSeconds)}
              </span>
            </div>

            <button
              type="button"
              onClick={onResetSectionTimer}
              disabled={isLessonCompleted}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              aria-label="Бөлім таймерін қайта бастау"
              title="Бөлім таймерін қайта бастау"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Compact Overall Progress row for mobile/tablet (< md) */}
      <div className="flex items-center justify-between gap-3 border-t border-sky-100/80 px-4 py-1.5 text-[11px] text-slate-600 md:hidden">
        <span className="whitespace-nowrap font-medium text-slate-700">
          Кезең {activeSectionOrder}/{totalSections}
        </span>
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-sky-100/90"
          role="progressbar"
          aria-label="Сабақтың жалпы прогресі"
          aria-valuenow={completionPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400 transition-transform duration-300"
            style={{ transform: `scaleX(${completionPercent / 100})` }}
          />
        </div>
        <span className="font-mono-tabular whitespace-nowrap font-semibold text-sky-700">
          {completedCount}/{totalSections} · {completionPercent}%
        </span>
      </div>

      {/* Row 2: Unified 8-Stage Lesson Navigation Bar (all 8 stages always visible) */}
      <div className="border-t border-sky-100/90 bg-white/60 backdrop-blur-md">
        <nav
          ref={navScrollRef}
          className="no-scrollbar mx-auto flex max-w-7xl snap-x snap-mandatory items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 lg:justify-between lg:gap-2 lg:px-8"
          aria-label="Сабақ кезеңдерінің навигациясы"
        >
          {LESSON_SECTIONS.map((item) => {
            const isActive = !isLessonCompleted && activeSectionId === item.id;
            const isCompleted = completedSections.includes(item.id);
            const isPast = item.order < activeSectionOrder;

            let buttonStyle =
              'border-slate-200/70 bg-white/55 text-slate-500 hover:border-sky-200 hover:bg-white/90 hover:text-slate-800';
            let badgeStyle = 'bg-slate-100 text-slate-500';

            if (isActive) {
              buttonStyle =
                'border-sky-400/90 bg-gradient-to-r from-sky-50 to-cyan-50 text-sky-900 shadow-[0_6px_16px_-10px_rgba(2,132,199,0.55)]';
              badgeStyle = 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white';
            } else if (isCompleted) {
              buttonStyle =
                'border-emerald-200/90 bg-emerald-50/75 text-emerald-900 hover:bg-emerald-50';
              badgeStyle = 'bg-emerald-500 text-white';
            } else if (isPast) {
              buttonStyle =
                'border-sky-100 bg-white/75 text-slate-700 hover:border-sky-200 hover:bg-white';
              badgeStyle = 'bg-sky-100 text-sky-700';
            }

            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative flex shrink-0 snap-center items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${buttonStyle}`}
                aria-current={isActive ? 'page' : undefined}
                title={`${item.order}. ${item.title} (${item.durationMinutes} мин)`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono-tabular text-[11px] font-semibold transition-colors ${badgeStyle}`}
                >
                  {isCompleted && !isActive ? (
                    <Check className="h-3 w-3" strokeWidth={2.75} />
                  ) : (
                    item.order
                  )}
                </span>

                <span className="flex flex-col leading-tight">
                  <span className="whitespace-nowrap text-[12px] font-semibold">
                    {item.navLabel}
                  </span>
                  <span
                    className={`font-mono-tabular text-[10px] leading-none mt-0.5 ${
                      isActive
                        ? 'text-sky-700'
                        : isCompleted
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {isCompleted && !isActive ? 'Өтілді' : `${item.durationMinutes} мин`}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
