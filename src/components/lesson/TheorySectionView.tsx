import { CheckCircle2, HelpCircle, Lightbulb, XCircle } from 'lucide-react';
import {
  PANORAMA_CREATION_STEPS,
  SECTION_THEORY,
} from '../../data/educationData';
import type { SectionId } from '../../types/lesson';
import { ModelViewer3D } from '../viewers/ModelViewer3D';

interface TheorySectionViewProps {
  sectionId: SectionId;
  selectedAnswer: number | undefined;
  onAnswerSelfCheck: (sectionId: SectionId, optionIndex: number) => void;
}

export function TheorySectionView({
  sectionId,
  selectedAnswer,
  onAnswerSelfCheck,
}: TheorySectionViewProps) {
  const theory = SECTION_THEORY[sectionId];
  if (!theory) return null;

  const isAnswered = selectedAnswer !== undefined;
  const isCorrect = isAnswered && selectedAnswer === theory.selfCheck.correctIndex;

  return (
    <div className="flex flex-col gap-6">
      {/* Crisp Definition + Key Terms */}
      <div className="glass-panel p-6 sm:p-7">
        <p className="text-[12.5px] font-medium text-sky-700">{theory.kicker}</p>
        <p className="mt-2 text-[16px] leading-[1.65] font-medium text-slate-900">
          {theory.definition}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {theory.keyTerms.map((item) => (
            <div
              key={item.term}
              className="rounded-2xl border border-sky-100/90 bg-white/75 p-4"
            >
              <p className="font-display text-[14.5px] font-semibold text-slate-900">
                {item.term}
              </p>
              <p className="mt-1.5 text-[13px] leading-[1.52] text-slate-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Topic-specific Contextual 3D Demo + Visual Schema */}
      {sectionId === 'panorama' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Embedded 3D Panoramic Camera on Tripod right beside Nodal Point theory */}
          <div className="lg:col-span-7">
            <div className="mb-2.5 flex items-baseline justify-between gap-2 px-1">
              <h2 className="font-display text-[17px] font-semibold text-slate-900">
                Түйіндік нүктені түсіну: панорамалық камера
              </h2>
              <span className="text-[12px] text-slate-500">camera.js</span>
            </div>
            <ModelViewer3D
              initialModel="camera"
              allowedModels={['camera']}
              compact
            />
          </div>

          {/* Visual 5-step Panorama Creation Flow */}
          <div className="lg:col-span-5 rounded-[24px] border border-slate-200/80 bg-white/75 p-6">
            <h3 className="font-display text-[17px] font-semibold text-slate-900">
              Панорама жасау кезеңдері
            </h3>
            <p className="mt-1 text-[13px] text-slate-500">
              Құрастырудың 5 негізгі қадамы (Тапсырма 3-те қолданылады):
            </p>
            <ol className="mt-4 space-y-3">
              {PANORAMA_CREATION_STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="font-mono-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-[12px] font-semibold text-sky-800">
                    {i + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.5] text-slate-700 pt-0.5">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {sectionId === 'tour' && (
        <div className="rounded-[24px] border border-slate-200/80 bg-white/75 p-6 sm:p-7">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-[17px] font-semibold text-slate-900">
              Схема: 3D панорамаларды өту нүктелерімен (hotspot) байланыстыру
            </h2>
            <span className="text-[12px] text-slate-500">Навигация графы</span>
          </div>

          <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="w-full flex-1 rounded-2xl border border-teal-200 bg-teal-50/75 p-4 text-center">
              <p className="font-mono-tabular text-[11.5px] font-semibold text-teal-700">01 · Белсенді сахна</p>
              <p className="mt-1 font-display text-[15px] font-semibold text-slate-900">Тарих мұражайы</p>
              <p className="mt-1 text-[12px] text-slate-600">8K equirectangular (2:1)</p>
            </div>

            <div className="flex flex-col items-center text-sky-600 shrink-0">
              <span className="text-[11px] font-medium text-sky-700">hotspot →</span>
              <div className="h-[2px] w-12 bg-gradient-to-r from-teal-400 to-sky-400 rounded-full my-1" />
              <span className="text-[11px] text-slate-400">← кері</span>
            </div>

            <div className="w-full flex-1 rounded-2xl border border-dashed border-sky-300 bg-sky-50/50 p-4 text-center">
              <p className="font-mono-tabular text-[11.5px] font-medium text-sky-700">02 · Өту орны</p>
              <p className="mt-1 font-display text-[15px] font-semibold text-slate-800">Мектеп холлы</p>
              <p className="mt-1 text-[12px] text-slate-500">Панорама күтілуде</p>
            </div>

            <div className="flex flex-col items-center text-violet-500 shrink-0">
              <span className="text-[11px] font-medium text-violet-600">hotspot →</span>
              <div className="h-[2px] w-12 bg-gradient-to-r from-sky-400 to-violet-400 rounded-full my-1" />
              <span className="text-[11px] text-slate-400">← кері</span>
            </div>

            <div className="w-full flex-1 rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 p-4 text-center">
              <p className="font-mono-tabular text-[11.5px] font-medium text-violet-700">03 · Өту орны</p>
              <p className="mt-1 font-display text-[15px] font-semibold text-slate-800">Информатика кабинеті</p>
              <p className="mt-1 text-[12px] text-slate-500">Панорама күтілуде</p>
            </div>
          </div>
        </div>
      )}

      {sectionId === 'vr-ar' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Embedded interactive VR Headset model inside VR theory */}
          <div className="lg:col-span-6">
            <div className="mb-2.5 flex items-baseline justify-between gap-2 px-1">
              <h2 className="font-display text-[17px] font-semibold text-slate-900">
                VR құрылғысы: шлемнің 3D моделі
              </h2>
              <span className="text-[12px] text-slate-500">vr-headset.js</span>
            </div>
            <ModelViewer3D
              initialModel="vr-headset"
              allowedModels={['vr-headset']}
              compact
            />
          </div>

          {/* Crisp VR vs AR Comparison Table */}
          <div className="lg:col-span-6 overflow-hidden rounded-[24px] border border-slate-200/80 bg-white/80">
            <div className="border-b border-slate-200/70 px-5 py-4">
              <h3 className="font-display text-[17px] font-semibold text-slate-900">
                VR және AR салыстыру кестесі
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-sky-50/60 text-slate-600">
                    <th className="px-5 py-3 font-semibold">Белгі</th>
                    <th className="px-4 py-3 font-semibold text-violet-700">VR</th>
                    <th className="px-4 py-3 font-semibold text-sky-700">AR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-900">Қоршаған орта</td>
                    <td className="px-4 py-3">Толық цифрлық 3D әлем</td>
                    <td className="px-4 py-3">Нақты әлем + 3D нысан</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-900">Құрылғылар</td>
                    <td className="px-4 py-3">VR-шлем, контроллер</td>
                    <td className="px-4 py-3">Смартфон, планшет, AR көзілдірік</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-900">Қолданылуы</td>
                    <td className="px-4 py-3">Виртуалды зертхана, саяхат</td>
                    <td className="px-4 py-3">Оқулықтағы 3D модельдер, 3D-принтер</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-900">Қолжетімділігі</td>
                    <td className="px-4 py-3">Арнайы гарнитура қажет</td>
                    <td className="px-4 py-3">Көптеген смартфонда бар</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Bite-sized Theory Cards */}
      <div className={`grid grid-cols-1 gap-4 ${theory.blocks.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {theory.blocks.map((block) => (
          <div
            key={block.title}
            className="rounded-[20px] border border-slate-200/80 bg-white/70 p-5"
          >
            <h3 className="font-display text-[16px] font-semibold text-slate-900">
              {block.title}
            </h3>
            <p className="mt-2 text-[14px] leading-[1.6] text-slate-600">
              {block.body}
            </p>
          </div>
        ))}
      </div>

      {/* Key Highlight Callout */}
      <div className="flex items-start gap-3 rounded-2xl border border-sky-200/85 bg-sky-50/75 px-5 py-4 text-[14px] leading-[1.58] text-slate-800">
        <Lightbulb className="mt-0.5 h-4.5 w-4.5 shrink-0 text-sky-600" />
        <div>
          <span className="font-semibold text-sky-900">{theory.callout.label}: </span>
          <span>{theory.callout.text}</span>
        </div>
      </div>

      {/* Micro Self-Check Question */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-sky-700">
            <HelpCircle className="h-4 w-4" />
            <span>Өзіңді тексер</span>
          </span>
          <span className="font-mono-tabular text-[12px] text-slate-500">
            {isAnswered ? (isCorrect ? '1 / 1 ұпай' : '0 / 1 ұпай') : '1 ұпай'}
          </span>
        </div>

        <p className="mt-2.5 font-display text-[16.5px] font-semibold text-slate-900">
          {theory.selfCheck.question}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5">
          {theory.selfCheck.options.map((option, idx) => {
            const isSelected = selectedAnswer === idx;
            const isOptionCorrect = idx === theory.selfCheck.correctIndex;

            let stateClass =
              'border-slate-200/85 bg-white/80 text-slate-700 hover:border-sky-300 hover:bg-white';
            if (isAnswered) {
              if (isOptionCorrect) {
                stateClass = 'border-emerald-300 bg-emerald-50/90 text-emerald-900';
              } else if (isSelected && !isOptionCorrect) {
                stateClass = 'border-rose-300 bg-rose-50/90 text-rose-900';
              } else {
                stateClass = 'border-slate-200/60 bg-white/50 text-slate-500';
              }
            }

            return (
              <button
                key={option}
                type="button"
                onClick={() => onAnswerSelfCheck(sectionId, idx)}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${stateClass}`}
              >
                <span>{option}</span>
                {isAnswered && isOptionCorrect && (
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                )}
                {isAnswered && isSelected && !isOptionCorrect && (
                  <XCircle className="h-4.5 w-4.5 shrink-0 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <p
            role="status"
            className={`mt-4 text-[13.5px] leading-[1.55] font-medium ${
              isCorrect ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {isCorrect
              ? theory.selfCheck.explanation
              : `Қате. Дұрыс жауап: «${theory.selfCheck.options[theory.selfCheck.correctIndex]}».`}
          </p>
        )}
      </div>
    </div>
  );
}
