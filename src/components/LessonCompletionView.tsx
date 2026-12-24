import { Award, CheckCircle2, RotateCcw } from 'lucide-react';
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
    <section className="animate-stage-enter mx-auto flex max-w-3xl flex-col items-center px-5 py-14 sm:px-8 sm:py-20">
      <div className="glass-panel w-full overflow-hidden">
        <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 via-cyan-400 to-violet-500 text-slate-950 shadow-[0_0_32px_-4px_rgba(34,211,238,0.6)]">
            <Award className="h-7 w-7" />
          </div>

          <p className="mt-5 text-[12.5px] font-medium text-emerald-300">
            45 минуттық зертханалық сабақ
          </p>

          <h1 className="mt-2 font-display text-[clamp(1.85rem,4vw,2.65rem)] font-bold tracking-[-0.03em] text-white">
            Сабақ аяқталды! Жарайсың!
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-[14.5px] leading-[1.6] text-slate-300">
            «3D LAB» зертханасының барлық кезеңдері сәтті аяқталды. Нәтижелерің мен рефлексияны «Қорытынды» бөлімінен қарап шыға аласың.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onViewSummary}
              className="btn-spatial-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-[14px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Қорытындыны қарау</span>
            </button>

            <button
              type="button"
              onClick={onRestartLesson}
              className="btn-spatial-secondary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-[14px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Сабақты қайта бастау</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-white/10 border-t border-white/10 bg-white/[0.03] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-6 py-4 text-center">
            <p className="text-[12px] text-slate-400">Аяқталған кезеңдер</p>
            <p className="mt-1 font-mono-tabular text-[22px] font-bold text-white">
              {completedCount}/{LESSON_SECTIONS.length}
            </p>
          </div>
          <div className="px-6 py-4 text-center">
            <p className="text-[12px] text-slate-400">Жалпы прогресс</p>
            <p className="mt-1 font-mono-tabular text-[22px] font-bold text-cyan-300">
              {completionPercent}%
            </p>
          </div>
          <div className="px-6 py-4 text-center">
            <p className="text-[12px] text-slate-400">Жалпы ұпай</p>
            <p className="mt-1 font-mono-tabular text-[22px] font-bold text-violet-300">
              {totalScore}/{maxTotalScore}
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 px-6 py-3 text-center text-[12.5px] text-slate-400">
          Практикалық жұмыс: {practiceCompleted ? 'Аяқталды ✓' : 'Қаласаң толықтырып аяқтай аласың'}
        </div>
      </div>
    </section>
  );
}
