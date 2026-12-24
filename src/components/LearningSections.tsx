import { ArrowUpRight, Box, ClipboardCheck, Compass, Glasses, Globe2, Wrench } from 'lucide-react';
import { CORE_MODULES, EXTENDED_MODULES } from '../data/lessonData';
import type { SectionId } from '../types/lesson';

interface LearningSectionsProps {
  onSelectSection: (id: SectionId) => void;
}

const ACCENT_ICON: Record<string, string> = {
  cyan: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300 group-hover:bg-cyan-400 group-hover:text-slate-950',
  sky: 'border-violet-400/30 bg-violet-500/15 text-violet-300 group-hover:bg-violet-400 group-hover:text-slate-950',
  turquoise: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300 group-hover:bg-emerald-400 group-hover:text-slate-950',
  violet: 'border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-300 group-hover:bg-fuchsia-400 group-hover:text-slate-950',
};

function getModuleIcon(id: SectionId) {
  switch (id) {
    case 'modeling':
      return Box;
    case 'panorama':
      return Globe2;
    case 'tour':
      return Compass;
    case 'vr-ar':
      return Glasses;
    case 'tasks':
      return ClipboardCheck;
    default:
      return Wrench;
  }
}

export function LearningSections({ onSelectSection }: LearningSectionsProps) {
  const allModules = [...CORE_MODULES, ...EXTENDED_MODULES];

  return (
    <section
      id="modules"
      className="mx-auto max-w-6xl scroll-mt-20 px-5 py-8 sm:px-8 sm:py-10"
    >
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12.5px] font-medium text-violet-300">Сабақ құрылымы</p>
          <h2 className="mt-1 font-display text-[26px] font-bold tracking-[-0.025em] text-white">
            Барлық интерактивті модульдер
          </h2>
        </div>
        <p className="max-w-md text-[13.5px] leading-[1.55] text-slate-400">
          Тізімдегі кез келген бөлімді ашып, 3D нысандарды, панораманы, турды немесе практикалық тапсырмаларды орында.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {allModules.map((module) => {
          const Icon = getModuleIcon(module.id);
          const iconClass = ACCENT_ICON[module.accentKey] ?? ACCENT_ICON.sky;
          return (
            <button
              key={module.id}
              type="button"
              onClick={() => onSelectSection(module.id)}
              className="glass-panel-interactive group flex h-full flex-col justify-between p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 ${iconClass}`}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.9} />
                  </span>
                  <span className="font-mono-tabular text-[12px] text-slate-400">
                    0{module.order} · {module.durationMinutes} мин
                  </span>
                </div>

                <h3 className="mt-4 font-display text-[18px] font-semibold tracking-[-0.015em] text-white">
                  {module.title}
                </h3>

                <p className="mt-2 text-[13.5px] leading-[1.6] text-slate-300/85">
                  {module.shortDescription}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-[12.5px]">
                <span className="text-slate-400">
                  {module.tier === 'core' ? 'Негізгі модуль' : 'Тәжірибе және бекіту'}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-cyan-300 transition-colors group-hover:text-white">
                  <span>Ашу</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
