import { Check, RotateCcw, X } from 'lucide-react';
import { LESSON_SECTIONS, TOTAL_LESSON_MINUTES } from '../data/lessonData';
import type { SectionId } from '../types/lesson';

interface SidebarProps {
  activeSectionId: SectionId;
  completedSections: SectionId[];
  isLessonCompleted: boolean;
  onSelectSection: (id: SectionId) => void;
  onResetAll: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeSectionId,
  completedSections,
  isLessonCompleted,
  onSelectSection,
  onResetAll,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const completedCount = completedSections.length;
  const totalSections = LESSON_SECTIONS.length;
  const completionPercent = Math.round((completedCount / Math.max(1, totalSections)) * 100);
  const activeOrder =
    LESSON_SECTIONS.find((s) => s.id === activeSectionId)?.order ?? 1;

  const handleSelect = (id: SectionId) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0a0717]/90 backdrop-blur-2xl">
      {/* Brand Header */}
      <div className="flex h-15 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="group flex items-center gap-2.5 whitespace-nowrap rounded-lg py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          aria-label="3D LAB бастау бөлімі"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-white shadow-[0_0_20px_-4px_rgba(168,85,247,0.75)] transition-transform duration-200 group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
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
          <span className="font-display text-[16px] font-bold tracking-tight text-white">
            3D LAB
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          aria-label="Бүйірлік мәзірді жабу"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Overall Lesson Progress Block (strictly separate from section timer) */}
      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-slate-300">Сабақ прогресі</span>
          <span className="font-mono-tabular font-semibold text-cyan-300">
            {completionPercent}%
          </span>
        </div>

        <div
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-label="Сабақтың жалпы прогресі"
          aria-valuenow={completionPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-400 transition-transform duration-300 shadow-[0_0_12px_rgba(34,211,238,0.6)]"
            style={{ transform: `scaleX(${Math.max(0.02, completionPercent / 100)})` }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-[11.5px] font-mono-tabular text-slate-400">
          <span>
            Кезең {activeOrder}/{totalSections}
          </span>
          <span>
            Өтілді {completedCount}/{totalSections}
          </span>
        </div>
      </div>

      {/* All 8 Ordered Stages Navigation List */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-3"
        aria-label="Сабақ кезеңдерінің навигациясы"
      >
        <p className="px-2.5 pb-2 text-[11px] font-medium text-slate-400">
          Сабақ маршруты · {TOTAL_LESSON_MINUTES} мин
        </p>

        <ul className="flex flex-col gap-1">
          {LESSON_SECTIONS.map((item) => {
            const isActive = !isLessonCompleted && activeSectionId === item.id;
            const isCompleted = completedSections.includes(item.id);

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex w-full items-center justify-between gap-2.5 rounded-xl border px-2.5 py-2.5 text-left text-[13.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    isActive
                      ? 'border-violet-400/45 bg-gradient-to-r from-violet-500/22 via-fuchsia-500/12 to-cyan-500/10 font-semibold text-white shadow-[0_8px_22px_-12px_rgba(168,85,247,0.65)]'
                      : isCompleted
                        ? 'border-emerald-400/20 bg-emerald-500/[0.06] font-medium text-slate-200 hover:border-emerald-400/35 hover:bg-emerald-500/10'
                        : 'border-transparent font-normal text-slate-300/85 hover:border-white/10 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-[11px] font-semibold transition-all ${
                        isActive
                          ? 'bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-[0_0_12px_-2px_rgba(34,211,238,0.75)]'
                          : isCompleted
                            ? 'bg-emerald-500/90 text-white'
                            : 'bg-white/[0.07] text-slate-400 group-hover:bg-white/[0.14] group-hover:text-white'
                      }`}
                    >
                      {isCompleted && !isActive ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                      ) : (
                        item.order
                      )}
                    </span>
                    <span className="truncate whitespace-nowrap">{item.navLabel}</span>
                  </span>

                  <span
                    className={`font-mono-tabular shrink-0 text-[11px] whitespace-nowrap ${
                      isActive
                        ? 'text-cyan-300'
                        : isCompleted
                          ? 'text-emerald-300'
                          : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  >
                    {isCompleted && !isActive ? 'Өтілді' : `${item.durationMinutes}м`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Workspace Meta & Reset */}
      <div className="shrink-0 border-t border-white/10 px-5 py-3.5">
        <div className="flex items-center justify-between gap-2 text-[12px] text-slate-400">
          <span className="truncate">11-сынып · Информатика</span>
          <button
            type="button"
            onClick={() => {
              onResetAll();
              onCloseMobile();
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            title="Сабақты нөлден бастау"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Қайта</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[264px] lg:flex-col lg:border-r lg:border-white/10">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Сабақ навигациясы"
        >
          <button
            type="button"
            aria-label="Мәзірді жабу"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex w-[280px] max-w-[86vw] flex-col border-r border-white/15 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
