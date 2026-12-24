import { Check, ChevronRight } from 'lucide-react';
import { LESSON_SECTIONS, TOTAL_LESSON_MINUTES, getSectionOffsetMinutes } from '../data/lessonData';
import type { SectionId } from '../types/lesson';

interface LessonTimelineProps {
  activeSectionId: SectionId;
  completedSections: SectionId[];
  onSelectSection: (id: SectionId) => void;
}

export function LessonTimeline({
  activeSectionId,
  completedSections,
  onSelectSection,
}: LessonTimelineProps) {
  const completedCount = completedSections.length;

  return (
    <section
      id="timeline"
      className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-4 pb-12 sm:px-8 sm:pb-16"
    >
      <div className="glass-panel overflow-hidden">
        {/* Table Header */}
        <div className="flex flex-col gap-2 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="font-display text-[18px] font-semibold tracking-[-0.015em] text-white">
              45 минуттық сабақ жоспары
            </h2>
            <p className="mt-0.5 text-[12.5px] text-slate-400">
              Кез келген кезеңді басып, бірден сол бөлімге ауысуға болады.
            </p>
          </div>

          <p className="font-mono-tabular text-[12.5px] text-cyan-300 whitespace-nowrap">
            Өтілді {completedCount}/{LESSON_SECTIONS.length} · Барлығы {TOTAL_LESSON_MINUTES} мин
          </p>
        </div>

        {/* Luminous Proportional Time Bar */}
        <div className="flex h-1.5 w-full gap-[2px] bg-white/[0.04]">
          {LESSON_SECTIONS.map((section) => {
            const isActive = activeSectionId === section.id;
            const isDone = completedSections.includes(section.id);
            const widthPercent = (section.durationMinutes / TOTAL_LESSON_MINUTES) * 100;
            return (
              <div
                key={section.id}
                style={{ width: `${widthPercent}%` }}
                className={`h-full transition-colors ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-400 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)]'
                    : isDone
                      ? 'bg-emerald-400'
                      : 'bg-white/15'
                }`}
                title={`${section.title} — ${section.durationMinutes} мин`}
              />
            );
          })}
        </div>

        {/* Dark Glass Curriculum Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-[11.5px] font-medium text-slate-400">
                <th className="py-3 pl-5 pr-3 sm:pl-6 w-14">№</th>
                <th className="py-3 px-3">Кезең</th>
                <th className="py-3 px-3 hidden md:table-cell">Сипаттама</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Аралық</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Уақыты</th>
                <th className="py-3 pl-3 pr-5 sm:pr-6 text-right whitespace-nowrap">Күйі</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {LESSON_SECTIONS.map((section) => {
                const isActive = activeSectionId === section.id;
                const isDone = completedSections.includes(section.id);
                const startMin = getSectionOffsetMinutes(section.id);
                const endMin = startMin + section.durationMinutes;

                return (
                  <tr
                    key={section.id}
                    onClick={() => onSelectSection(section.id)}
                    className={`group cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-violet-500/15 hover:bg-violet-500/20'
                        : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono-tabular text-[12.5px] text-slate-400 sm:pl-6">
                      {String(section.order).padStart(2, '0')}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-white whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {section.title}
                        <ChevronRight className="h-3.5 w-3.5 text-cyan-300 opacity-0 transition-opacity group-hover:opacity-100" />
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[13px] text-slate-400 hidden md:table-cell max-w-xs truncate">
                      {section.shortDescription}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-tabular text-[12.5px] text-slate-400 whitespace-nowrap">
                      {startMin}–{endMin} мин
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-tabular text-[13px] font-medium text-slate-200 whitespace-nowrap">
                      {section.durationMinutes} мин
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right text-[12.5px] whitespace-nowrap sm:pr-6">
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                          <span>Өтілді</span>
                        </span>
                      ) : isActive ? (
                        <span className="font-semibold text-cyan-300">Белсенді</span>
                      ) : (
                        <span className="text-slate-500">Алда</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
