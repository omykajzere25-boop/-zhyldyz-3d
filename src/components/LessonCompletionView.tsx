import { Award, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { LESSON_SECTIONS } from '../data/lessonData';

interface LessonCompletionViewProps {
  completedCount: number;
  completionPercent: number;
  totalScore: number;
  maxTotalScore: number;
  practiceCompleted: boolean;
  onViewSummary: () => void;
  onRestartLesson: () => void;
}

export function LessonCompletionView({
  completedCount,
  completionPercent,
  totalScore,
  maxTotalScore,
  practiceCompleted,
  onViewSummary,
  onRestartLesson,
}: LessonCompletionViewProps) {
  return (
    <section className="relative mx-auto flex max-w-4xl flex-col items-center px-5 py-16 text-center sm:px-8 sm:py-24">
      <div className="spatial-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="glass-panel relative w-full overflow-hidden p-8 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-500 text-white shadow-[0_14px_30px_-10px_rgba(20,184,166,0.5)]">
          <Award className="h-8 w-8" />
        </div>

        <p className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-wide text-emerald-700">
          <Sparkles className="h-4 w-4" />
          <span>45 минуттық зертханалық сабақ</span>
        </p>

        <h1 className="mt-2 font-display text-[clamp(2rem,4.2vw,3rem)] font-bold tracking-[-0.03em] text-slate-900">
          Сабақ аяқталды! Жарайсың!
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-[15.5px] leading-[1.65] text-slate-600">
          Сен «3D LAB» зертханасының барлық кезеңдерін сәтті аяқтадың. Нәтижелерің мен рефлексияны «Қорытынды» бөлімінен қайта қарап шыға аласың.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4">
            <p className="text-[12px] font-medium text-emerald-800">Аяқталған кезеңдер</p>
            <p className="mt-1 font-mono-tabular inline-flex items-center gap-1.5 text-[24px] font-bold text-emerald-950">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>
                {completedCount}/{LESSON_SECTIONS.length}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-sky-200/80 bg-white/80 p-4">
            <p className="text-[12px] font-medium text-slate-500">Жалпы прогресс</p>
            <p className="mt-1 font-mono-tabular text-[24px] font-bold text-sky-900">
              {completionPercent}%
            </p>
          </div>

          <div className="rounded-2xl border border-sky-200/80 bg-white/80 p-4">
            <p className="text-[12px] font-medium text-slate-500">Жалпы ұпай</p>
            <p className="mt-1 font-mono-tabular text-[24px] font-bold text-slate-900">
              {totalScore}/{maxTotalScore}
            </p>
          </div>
        </div>

        <p className="mt-4 text-[13px] text-slate-500">
          Практикалық жұмыс: {practiceCompleted ? 'Аяқталды ✓' : 'Қаласаң толықтырып аяқтай аласың'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onViewSummary}
            className="btn-spatial-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-[15px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>Қорытындыны қарау</span>
          </button>

          <button
            type="button"
            onClick={onRestartLesson}
            className="btn-spatial-secondary inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-[15px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Сабақты қайта бастау</span>
          </button>
        </div>
      </div>
    </section>
  );
}
