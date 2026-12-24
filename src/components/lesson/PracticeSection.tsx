import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import type { PracticeProgress } from '../../hooks/useLessonProgress';
import type { SectionId } from '../../types/lesson';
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
          <p className="text-[12.5px] font-medium text-teal-700">
            Практикалық жұмыс · 8 минут
          </p>
          <h2 className="mt-1 font-display text-[21px] font-bold text-slate-900">
            «Виртуалды кеңістікті зерттеу»
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono-tabular text-[14px] font-semibold text-slate-800">
            {doneCount} / 5 қадам
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-teal-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-sky-500 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${doneCount / 5})` }}
            />
          </div>
        </div>
      </div>

      {/* Step 1 & 2: Choose and Interactively Explore a Real 3D Model */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-slate-900">
              {step1Done && step2Done ? (
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
              ) : (
                <Circle className="h-4.5 w-4.5 text-sky-400" />
              )}
              <span>1–2 қадам. 3D модельді таңдау және интерактивті зерттеу</span>
            </p>
            <p className="mt-1 text-[13.5px] text-slate-600">
              Төмендегі 3D сахнадан модельді таңдап, оны тінтуірмен немесе саусақпен айналдырып жан-жақтан қараңыз. Зерттеген кезде 2-қадам автоматты белгіленеді.
            </p>
          </div>
          <span className="text-[12px] font-medium text-slate-500 whitespace-nowrap">
            {step2Done ? 'Зерттелді' : 'Күтілуде'}
          </span>
        </div>

        <div className="mt-5">
          <ModelViewer3D
            initialModel={(practice.chosenModelId as LabModelId) || 'camera'}
            allowedModels={PRACTICE_MODELS.map((m) => m.id)}
            compact
            onModelSelect={(id) => onUpdatePractice({ chosenModelId: id })}
            onUserInteract={() => onUpdatePractice({ exploredModel: true })}
          />
        </div>
      </div>

      {/* Step 3: Explore 3D Panorama */}
      <div className="rounded-[24px] border border-slate-200/80 bg-white/75 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-slate-900">
              {step3Done ? (
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
              ) : (
                <Circle className="h-4.5 w-4.5 text-sky-400" />
              )}
              <span>3-қадам. 3D панораманы қарау</span>
            </p>
            <p className="mt-1 text-[13.5px] text-slate-600">
              «3D панорама» бөліміне өтіп, Тарих мұражайының 360° көрінісін бақылаңыз, сосын белгілеңіз.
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
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'btn-spatial-primary'
              }`}
            >
              {step3Done ? 'Қаралды ✓' : 'Белгілеу'}
            </button>
          </div>
        </div>
      </div>

      {/* Step 4: Determine VR vs AR difference */}
      <div className="rounded-[24px] border border-slate-200/80 bg-white/75 p-6">
        <p className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-slate-900">
          {step4Done ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
          ) : (
            <Circle className="h-4.5 w-4.5 text-sky-400" />
          )}
          <span>4-қадам. VR және AR технологияларының айырмашылығын анықтау</span>
        </p>
        <p className="mt-1.5 text-[13.5px] text-slate-600">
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
            let cls = 'border-slate-200 bg-white text-slate-700 hover:border-sky-300';
            if (isSelected && isRight) {
              cls = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
            } else if (isSelected && !isRight) {
              cls = 'border-rose-300 bg-rose-50 text-rose-900 font-medium';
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
          <p className="mt-2.5 text-[12.5px] text-rose-700">
            Тағы бір рет ойланыңыз: VR — толық виртуалды орта, AR — нақты ортаға қосылған 3D.
          </p>
        )}
      </div>

      {/* Step 5: Write short conclusion */}
      <div className="glass-panel p-6 sm:p-7">
        <p className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-slate-900">
          {step5Done ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
          ) : (
            <Circle className="h-4.5 w-4.5 text-sky-400" />
          )}
          <span>5-қадам. Қысқаша қорытынды жазу</span>
        </p>
        <p className="mt-1.5 text-[13.5px] text-slate-600">
          Таңдаған 3D моделіңіз, 360° панорама және VR/AR мүмкіндіктері туралы 2–3 сөйлемдік қорытынды жазыңыз (кемінде 20 таңба).
        </p>

        <textarea
          value={practice.conclusion}
          onChange={(e) => onUpdatePractice({ conclusion: e.target.value })}
          rows={4}
          placeholder="Мысалы: Мен бүгін камера моделін және 360° панораманы зерттедім. VR мен AR білім беруде нысандарды көрнекі түсінуге көмектеседі..."
          className="mt-4 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-[14px] leading-[1.6] text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono-tabular text-[12px] text-slate-500">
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
