import { Award, CheckCircle2, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { LESSON_SECTIONS } from '../../data/lessonData';
import type { StoredProgress } from '../../hooks/useLessonProgress';
import type { SectionId } from '../../types/lesson';

interface SummarySectionProps {
  progress: StoredProgress;
  selfCheckScore: number;
  tasksTotalScore: number;
  totalScore: number;
  maxScores: {
    selfCheck: number;
    task1: number;
    task2: number;
    task3: number;
    task4: number;
    total: number;
  };
  onSetSelfRating: (rating: number) => void;
  onSelectSection: (id: SectionId) => void;
  onResetAll: () => void;
}

const RATING_LABELS = [
  { value: 1, label: 'Қиын болды', desc: 'Тақырыпты қайталап шығу қажет' },
  { value: 2, label: 'Жақсы', desc: 'Негізгі ұғымдарды түсіндім' },
  { value: 3, label: 'Өте жақсы', desc: 'Барлық бөлім мен тапсырманы меңгердім' },
];

const RECAP_ITEMS = [
  {
    title: '3D модельдеу',
    desc: 'Нысандарды X, Y, Z осьтерінде полигондық тор (төбе, қыр, жақ) арқылы сипаттау.',
  },
  {
    title: '3D панорама',
    desc: 'Түйіндік нүктені сақтап түсірілген 360°×180° (2:1) сфералық кеңістік көрінісі.',
  },
  {
    title: 'Виртуалды тур',
    desc: 'Бірнеше панораманы өту нүктелері (hotspot) арқылы жалғайтын интерактивті маршрут.',
  },
  {
    title: 'VR және AR',
    desc: 'VR — толық цифрлық орта, AR — нақты әлем үстіне 3D модельдерді үстемелеу.',
  },
];

export function SummarySection({
  progress,
  selfCheckScore,
  tasksTotalScore,
  totalScore,
  maxScores,
  onSetSelfRating,
  onSelectSection,
  onResetAll,
}: SummarySectionProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const percent = Math.round((totalScore / maxScores.total) * 100);
  const completedCount = progress.completedSections.length;

  return (
    <div className="flex flex-col gap-6">
      {/* Main Score Overview */}
      <div className="glass-panel grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-wide text-cyan-300 uppercase">
            <Award className="h-4.5 w-4.5" />
            <span>Сабақ нәтижесі</span>
          </span>
          <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.2rem)] font-bold tracking-[-0.025em] text-white">
            <span className="font-mono-tabular bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-200 bg-clip-text text-transparent">
              {totalScore}
            </span>{' '}
            / {maxScores.total} ұпай ({percent}%)
          </h2>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-slate-300">
            {percent >= 85
              ? 'Керемет нәтиже! 3D модельдеу, панорама, виртуалды тур және VR/AR тақырыптарын жоғары деңгейде меңгердіңіз.'
              : percent >= 55
                ? 'Жақсы нәтиже! Кейбір тапсырмаларды немесе теориялық бөлімдерді қайталап, ұпайыңызды арттыра аласыз.'
                : 'Жақсы бастама! Әр бөлімдегі «Өзіңді тексер» сұрақтары мен 4 тапсырманы орындап көріңіз.'}
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[12px] text-slate-400">Өзіңді тексер</p>
            <p className="mt-1 font-mono-tabular text-[20px] font-semibold text-white">
              {selfCheckScore}/{maxScores.selfCheck}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[12px] text-slate-400">Тапсырмалар (1–4)</p>
            <p className="mt-1 font-mono-tabular text-[20px] font-semibold text-white">
              {tasksTotalScore}/{maxScores.total - maxScores.selfCheck}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[12px] text-slate-400">Өтілген бөлімдер</p>
            <p className="mt-1 font-mono-tabular text-[20px] font-semibold text-white">
              {completedCount}/{LESSON_SECTIONS.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[12px] text-slate-400">Практикалық жұмыс</p>
            <p
              className={`mt-1 text-[15px] font-semibold ${
                progress.practice.completed ? 'text-emerald-300' : 'text-white'
              }`}
            >
              {progress.practice.completed ? 'Аяқталды ✓' : 'Орындалуда'}
            </p>
          </div>
        </div>
      </div>

      {/* Recap of 4 Core Concepts */}
      <div>
        <h3 className="mb-3 font-display text-[17px] font-semibold text-white">
          Негізгі ұғымдарды қайталау
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RECAP_ITEMS.map((item) => (
            <div
              key={item.title}
              className="glass-panel p-4"
            >
              <p className="font-display text-[15px] font-semibold text-white">
                {item.title}
              </p>
              <p className="mt-1.5 text-[13px] leading-[1.52] text-slate-300">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Task Score Breakdown & Completed Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-panel p-6">
          <h3 className="font-display text-[16.5px] font-semibold text-white">
            Тапсырмалар бойынша есеп
          </h3>
          <div className="mt-4 divide-y divide-white/[0.08] text-[14px]">
            {[
              { label: 'Тапсырма 1 · Сәйкестендіру', val: progress.taskScores.task1, max: maxScores.task1 },
              { label: 'Тапсырма 2 · Тест (5 сұрақ)', val: progress.taskScores.task2, max: maxScores.task2 },
              { label: 'Тапсырма 3 · Ретін анықта', val: progress.taskScores.task3, max: maxScores.task3 },
              { label: 'Тапсырма 4 · VR немесе AR?', val: progress.taskScores.task4, max: maxScores.task4 },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-2.5">
                <span className="text-slate-300">{row.label}</span>
                <span className="font-mono-tabular font-medium text-white">
                  {row.val !== null ? `${row.val}/${row.max}` : '—'}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onSelectSection('tasks')}
            className="btn-spatial-secondary mt-4 rounded-xl px-4 py-2 text-[13px] font-medium"
          >
            Тапсырмаларға оралу
          </button>
        </div>

        {/* Self-Assessment (Өзін-өзі бағалау) */}
        <div className="glass-panel p-6">
          <h3 className="font-display text-[16.5px] font-semibold text-white">
            Өзін-өзі бағалау
          </h3>
          <p className="mt-1 text-[13.5px] text-slate-300">
            Бүгінгі сабақты қаншалықты түсінгеніңізді белгілеңіз:
          </p>

          <div className="mt-4 flex flex-col gap-2.5">
            {RATING_LABELS.map((item) => {
              const active = progress.selfRating === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onSetSelfRating(item.value)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                    active
                      ? 'border-cyan-400/50 bg-violet-500/20 text-white'
                      : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-cyan-400/35 hover:bg-white/[0.08]'
                  }`}
                >
                  <div>
                    <p className="text-[14px] font-semibold">{item.label}</p>
                    <p className="text-[12.5px] text-slate-400">{item.desc}</p>
                  </div>
                  {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-cyan-300" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inline Reset Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4">
        <p className="text-[13px] text-slate-400">
          Барлық нәтижелер осы браузерде сақталады.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="btn-spatial-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Прогресті тазалау</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-[12.5px] text-rose-300 font-medium">Тазалаймыз ба?</span>
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-rose-500"
            >
              Иә, тазалау
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="btn-spatial-secondary rounded-xl px-3.5 py-1.5 text-[12.5px] font-medium"
            >
              Жоқ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
