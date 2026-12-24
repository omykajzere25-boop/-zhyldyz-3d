import { ArrowUpRight, ClipboardCheck, Glasses, Wrench } from 'lucide-react';
import { CORE_MODULES, EXTENDED_MODULES } from '../data/lessonData';
import type { LessonSection, SectionId } from '../types/lesson';
import { ModuleVisual } from './ModuleVisual';

interface LearningSectionsProps {
  onSelectSection: (id: SectionId) => void;
}

const ACCENT_STYLES: Record<
  LessonSection['accentKey'],
  { label: string; hoverBorder: string; iconBg: string; iconText: string }
> = {
  cyan: {
    label: 'text-cyan-700',
    hoverBorder: 'hover:border-cyan-300/70',
    iconBg: 'bg-cyan-50/90 border border-cyan-100',
    iconText: 'text-cyan-700',
  },
  sky: {
    label: 'text-sky-700',
    hoverBorder: 'hover:border-sky-300/70',
    iconBg: 'bg-sky-50/90 border border-sky-100',
    iconText: 'text-sky-700',
  },
  turquoise: {
    label: 'text-teal-700',
    hoverBorder: 'hover:border-teal-300/70',
    iconBg: 'bg-teal-50/90 border border-teal-100',
    iconText: 'text-teal-700',
  },
  violet: {
    label: 'text-violet-700',
    hoverBorder: 'hover:border-violet-300/65',
    iconBg: 'bg-violet-50/90 border border-violet-100',
    iconText: 'text-violet-700',
  },
};

function getExtendedIcon(id: SectionId) {
  if (id === 'vr-ar') return Glasses;
  if (id === 'tasks') return ClipboardCheck;
  return Wrench;
}

export function LearningSections({ onSelectSection }: LearningSectionsProps) {
  return (
    <section
      id="modules"
      className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
    >
      {/* Section Header */}
      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-sky-700">Оқу бағыттары</p>
          <h2 className="mt-1.5 text-[clamp(1.6rem,3vw,2.2rem)] font-bold tracking-[-0.025em] text-slate-900">
            Негізгі 3D модульдері
          </h2>
        </div>
        <p className="max-w-md text-[14px] leading-[1.6] text-slate-600">
          Кез келген бөлімді таңдап, оның құрылымымен, оқу мақсатымен және келесі кезеңде қосылатын интерактивті кеңістікпен танысыңыз.
        </p>
      </div>

      {/* Three Primary Modules */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {CORE_MODULES.map((module, index) => {
          const accent = ACCENT_STYLES[module.accentKey];
          return (
            <button
              key={module.id}
              type="button"
              onClick={() => onSelectSection(module.id)}
              className={`glass-panel-interactive group flex flex-col justify-between p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${accent.hoverBorder}`}
            >
              <div>
                <ModuleVisual sectionId={module.id} />

                <div className="mt-5 flex items-center justify-between text-[12px] text-slate-500">
                  <span className={`font-medium ${accent.label}`}>
                    0{index + 1}. Негізгі модуль
                  </span>
                  <span className="font-mono-tabular">{module.durationMinutes} мин</span>
                </div>

                <h3 className="mt-2 font-display text-[21px] font-semibold tracking-[-0.02em] text-slate-900">
                  {module.title}
                </h3>

                <p className="mt-2 text-[14px] leading-[1.6] text-slate-600">
                  {module.shortDescription}
                </p>
              </div>

              {/* Clean reserved slot line for future interactive content */}
              <div className="mt-6 flex items-center justify-between border-t border-slate-900/6 pt-4">
                <span className="text-[12.5px] font-medium text-slate-500 truncate pr-2">
                  {module.futureModuleTitle}
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/90 text-slate-700 border border-slate-200/70 transition-all duration-200 group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Extended Learning Modules — Horizontal Architectural Band */}
      <div className="mt-14">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-slate-900">
            Қосымша оқу бөлімдері
          </h3>
          <span className="text-[13px] text-slate-500 whitespace-nowrap">
            Теория · Тексеру · Практика
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {EXTENDED_MODULES.map((module, index) => {
            const accent = ACCENT_STYLES[module.accentKey];
            const Icon = getExtendedIcon(module.id);
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => onSelectSection(module.id)}
                className={`group flex flex-col justify-between rounded-[20px] border border-slate-200/75 bg-white/62 p-5 text-left backdrop-blur-md transition-all duration-200 hover:bg-white/92 hover:shadow-[0_18px_36px_-22px_rgba(14,116,174,0.26)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${accent.hoverBorder}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-[14px] ${accent.iconBg} ${accent.iconText}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span className="font-mono-tabular text-[12px] text-slate-500">
                    0{index + 4} · {module.durationMinutes} мин
                  </span>
                </div>

                <div className="mt-4">
                  <h4 className="font-display text-[17px] font-semibold text-slate-900">
                    {module.title}
                  </h4>
                  <p className="mt-1.5 text-[13.5px] leading-[1.58] text-slate-600">
                    {module.shortDescription}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-[13px] font-medium text-sky-700">
                  <span>Бөлімді ашу</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
