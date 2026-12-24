import { CheckCircle2 } from 'lucide-react';
import { LESSON_SECTIONS, TOTAL_LESSON_MINUTES, getSectionOffsetMinutes } from '../data/lessonData';
import type { SectionId } from '../types/lesson';

interface LessonTimelineProps {
  activeSectionId: SectionId;
  completedSections: SectionId[];
  onSelectSection: (id: SectionId) => void;
}

const BAR_GRADIENT: Record<string, string> = {
  cyan: 'from-cyan-400 to-sky-500',
  sky: 'from-sky-400 to-blue-500',
  turquoise: 'from-teal-400 to-cyan-500',
  violet: 'from-violet-400 to-indigo-500',
};

export function LessonTimeline({
  activeSectionId,
  completedSections,
  onSelectSection,
}: LessonTimelineProps) {
  return (
    <section
      id="timeline"
      className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
    >
      <div className="glass-panel p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium text-sky-700">Сабақ маршруты</p>
            <h2 className="mt-1 text-[clamp(1.45rem,2.6vw,1.95rem)] font-bold tracking-[-0.025em] text-slate-900">
              45 минуттық оқу құрылымы
            </h2>
          </div>
          <p className="font-mono-tabular text-[13px] text-slate-500">
            Өтілді: {completedSections.length}/{LESSON_SECTIONS.length} · барлығы {TOTAL_LESSON_MINUTES} мин
          </p>
        </div>

        {/* Proportional timeline bar (desktop) */}
        <div className="mt-7 hidden h-3 w-full gap-1.5 overflow-hidden md:flex">
          {LESSON_SECTIONS.map((section) => {
            const isActive = activeSectionId === section.id;
            const isDone = completedSections.includes(section.id);
            const widthPercent = (section.durationMinutes / TOTAL_LESSON_MINUTES) * 100;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                style={{ width: `${widthPercent}%` }}
                className={`h-full rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isActive
                    ? `bg-gradient-to-r ${BAR_GRADIENT[section.accentKey]} opacity-100`
                    : isDone
                      ? 'bg-emerald-400/85 hover:bg-emerald-500/90'
                      : 'bg-sky-200/65 hover:bg-sky-300/80'
                }`}
                title={`${section.title} — ${section.durationMinutes} мин${isDone ? ' (өтілді)' : ''}`}
                aria-label={`${section.title}, ${section.durationMinutes} минут`}
              />
            );
          })}
        </div>

        {/* Structured list of all 8 timed stages */}
        <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
          {LESSON_SECTIONS.map((section) => {
            const isActive = activeSectionId === section.id;
            const isDone = completedSections.includes(section.id);
            const startMin = getSectionOffsetMinutes(section.id);
            const endMin = startMin + section.durationMinutes;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                className={`group flex flex-col justify-between rounded-[16px] px-4 py-3.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isActive
                    ? 'border border-sky-200/85 bg-sky-50/90'
                    : isDone
                      ? 'border border-emerald-200/70 bg-emerald-50/45 hover:bg-emerald-50/75'
                      : 'border border-transparent hover:border-slate-200/65 hover:bg-white/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-mono-tabular text-slate-400">
                    {String(section.order).padStart(2, '0')} · {startMin}–{endMin} мин
                  </span>
                  <span
                    className={`font-mono-tabular inline-flex items-center gap-1 font-medium ${
                      isDone
                        ? 'text-emerald-700'
                        : isActive
                          ? 'text-sky-700'
                          : 'text-slate-600'
                    }`}
                  >
                    {isDone && <CheckCircle2 className="h-3.5 w-3.5" />}
                    <span>{section.durationMinutes} мин</span>
                  </span>
                </div>
                <span
                  className={`mt-1.5 font-display text-[15px] font-semibold transition-colors ${
                    isActive
                      ? 'text-sky-900'
                      : isDone
                        ? 'text-emerald-900'
                        : 'text-slate-800 group-hover:text-sky-800'
                  }`}
                >
                  {section.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
