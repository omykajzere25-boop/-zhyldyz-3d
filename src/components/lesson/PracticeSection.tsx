import { ArrowRight, Box, CheckCircle2, Circle, Layers } from 'lucide-react';
import { useCallback, useState } from 'react';
import type { PracticeProgress } from '../../hooks/useLessonProgress';
import type { SectionId } from '../../types/lesson';
import { JumpStart3DEmbed } from '../viewers/JumpStart3DEmbed';
import { type LabModelId, ModelViewer3D } from '../viewers/ModelViewer3D';

interface PracticeSectionProps {
  practice: PracticeProgress;
  onUpdatePractice: (patch: Partial<PracticeProgress>) => void;
  onSelectSection: (id: SectionId) => void;
}

const PRACTICE_MODELS: { id: LabModelId; label: string }[] = [
  { id: 'cube', label: 'Текше' },
  { id: 'sphere', label: 'Сфера' },
  { id: 'cylinder', label: 'Цилиндр' },
  { id: 'cone', label: 'Конус' },
  { id: 'camera', label: 'Камера' },
  { id: 'vr-headset', label: 'VR-шлем' },
];

export function PracticeSection({
  practice,
  onUpdatePractice,
  onSelectSection,
}: PracticeSectionProps) {
  const [toolMode, setToolMode] = useState<'viewer' | 'builder'>('viewer');
  const handleBuilderActivate = useCallback(() => {
    onUpdatePractice({ exploredModel: true });
  }, [onUpdatePractice]);

  const step1Done = Boolean(practice.chosenModelId);
  const step2Done = practice.exploredModel;
  const step3Done = practice.viewedPanorama;
  const step4Done = practice.vrArAnswer !== null;
  const step5Done = practice.conclusion.trim().length >= 20;

  const doneCount = [step1Done, step2Done, step3Done, step4Done, step5Done].filter(
    Boolean
  ).length;
  const allReady = doneCount === 5;

  return (
    <div className="flex flex-col gap-6">
      {/* Progress Banner */}
      <div className="glass-panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-[12.5px] font-semibold tracking-wide text-emerald-300 uppercase">
            Практикалық жұмыс · 8 минут
          </p>
          <h2 className="mt-1 font-display text-[21px] font-bold text-white">
            «Виртуалды кеңістікті зерттеу»
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono-tabular text-[14px] font-semibold text-white">
            {doneCount} / 5 қадам
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${doneCount / 5})` }}
            />
          </div>
        </div>
      </div>

      {/* Step 1 & 2: Choose and Interactively Explore a Real 3D Model */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 text-[14px] font-semibold text-white">
              {step1Done && step2Done ? (
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
              ) : (
                <Circle className="h-4.5 w-4.5 text-violet-400" />
              )}
              <span>1–2 қадам. 3D модельді таңдау және интерактивті зерттеу</span>
            </p>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Төмендегі 3D сахнадан модельді таңдап, оны тінтуірмен немесе саусақпен айналдырып жан-жақтан қараңыз. Зерттеген кезде 2-қадам автоматты белгіленеді.
            </p>
          </div>
          <span
            className={`text-[12px] font-medium whitespace-nowrap ${
              step2Done ? 'text-emerald-300' : 'text-slate-400'
            }`}
          >
            {step2Done ? 'Зерттелді' : 'Күтілуде'}
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          <div
            role="tablist"
            aria-label="Практикалық 3D құрал"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={toolMode === 'viewer'}
              onClick={() => setToolMode('viewer')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                toolMode === 'viewer'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_16px_rgba(124,58,237,0.4)]'
                  : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Дайын 3D модельдер</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={toolMode === 'builder'}
              onClick={() => setToolMode('builder')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                toolMode === 'builder'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_16px_rgba(124,58,237,0.4)]'
                  : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>JumpStart 3D конструкторы</span>
            </button>
          </div>

          {toolMode === 'viewer' ? (
            <ModelViewer3D
              initialModel={(practice.chosenModelId as LabModelId) || 'camera'}
              allowedModels={PRACTICE_MODELS.map((m) => m.id)}
              compact
              onModelSelect={(id) => onUpdatePractice({ chosenModelId: id })}
              onUserInteract={() => onUpdatePractice({ exploredModel: true })}
            />
          ) : (
            <JumpStart3DEmbed compact onActivate={handleBuilderActivate} />
          )}
        </div>
      </div>

      {/* Step 3: Explore 3D Panorama */}
      <div className="glass-panel p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-white">
              {step3Done ? (
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
              ) : (
                <Circle className="h-4.5 w-4.5 text-violet-400" />
              )}
              <span>3-қадам. 3D панораманы қарау</span>
            </p>
            <p className="mt-1 text-[13.5px] text-slate-300">
              «3D панорама» бөліміне өтіп, Астанадағы Бәйтеректің күндізгі және түнгі 360° көрінісін бақылаңыз, сосын белгілеңіз.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectSection('panorama')}
              className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium whitespace-nowrap"
            >
              <span>Панораманы ашу</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onUpdatePractice({ viewedPanorama: !practice.viewedPanorama })}
              className={`rounded-xl px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                step3Done
                  ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : 'btn-spatial-primary'
              }`}
            >
              {step3Done ? 'Қаралды ✓' : 'Белгілеу'}
            </button>
          </div>
        </div>
      </div>

      {/* Step 4: Determine VR vs AR difference */}
      <div className="glass-panel p-6">
        <p className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-white">
          {step4Done ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
          ) : (
            <Circle className="h-4.5 w-4.5 text-violet-400" />
          )}
          <span>4-қадам. VR және AR технологияларының айырмашылығын анықтау</span>
        </p>
        <p className="mt-1.5 text-[13.5px] text-slate-300">
          Қай тұжырым VR мен AR айырмашылығын дәл сипаттайды?
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5">
          {[
            {
              key: 'both' as const,
              text: 'VR толық цифрлық ортаға енгізеді, ал AR нақты әлемнің үстіне 3D нысанды қосады.',
            },
            {
              key: 'vr' as const,
              text: 'VR тек смартфонда, ал AR тек арнайы шлеммен ғана жұмыс істейді.',
            },
            {
              key: 'ar' as const,
              text: 'Екі технологияның ешқандай айырмашылығы жоқ, екеуі де бірдей.',
            },
          ].map((opt) => {
            const isSelected = practice.vrArAnswer === opt.key;
            const isRight = opt.key === 'both';
            let cls =
              'border-white/10 bg-white/[0.04] text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.08]';
            if (isSelected && isRight) {
              cls = 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100 font-medium';
            } else if (isSelected && !isRight) {
              cls = 'border-rose-400/50 bg-rose-500/15 text-rose-100 font-medium';
            }

            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onUpdatePractice({ vrArAnswer: opt.key })}
                className={`rounded-xl border px-4 py-3 text-left text-[13.5px] transition-colors ${cls}`}
              >
                {opt.text}
              </button>
            );
          })}
        </div>
        {practice.vrArAnswer && practice.vrArAnswer !== 'both' && (
          <p className="mt-2.5 text-[12.5px] text-rose-300">
            Тағы бір рет ойланыңыз: VR — толық виртуалды орта, AR — нақты ортаға қосылған 3D.
          </p>
        )}
      </div>

      {/* Step 5: Write short conclusion */}
      <div className="glass-panel p-6 sm:p-7">
        <p className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-white">
          {step5Done ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
          ) : (
            <Circle className="h-4.5 w-4.5 text-violet-400" />
          )}
          <span>5-қадам. Қысқаша қорытынды жазу</span>
        </p>
        <p className="mt-1.5 text-[13.5px] text-slate-300">
          Таңдаған 3D моделіңіз, 360° панорама және VR/AR мүмкіндіктері туралы 2–3 сөйлемдік қорытынды жазыңыз (кемінде 20 таңба).
        </p>

        <textarea
          value={practice.conclusion}
          onChange={(e) => onUpdatePractice({ conclusion: e.target.value })}
          rows={4}
          placeholder="Мысалы: Мен бүгін камера моделін және 360° панораманы зерттедім. VR мен AR білім беруде нысандарды көрнекі түсінуге көмектеседі..."
          className="mt-4 w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-[14px] leading-[1.6] text-white placeholder:text-slate-400 focus:border-cyan-400/60 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono-tabular text-[12px] text-slate-400">
            {practice.conclusion.trim().length} таңба {step5Done ? '· Жеткілікті' : '(мин. 20)'}
          </span>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!allReady}
              onClick={() => onUpdatePractice({ completed: true })}
              className="btn-spatial-primary rounded-xl px-5 py-2.5 text-[13.5px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {practice.completed ? 'Сақталды ✓' : 'Жұмысты аяқтау'}
            </button>
            {practice.completed && (
              <button
                type="button"
                onClick={() => onSelectSection('summary')}
                className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[13.5px] font-medium"
              >
                <span>Қорытындыға өту</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
