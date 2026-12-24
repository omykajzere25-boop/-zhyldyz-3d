import { ArrowRight } from 'lucide-react';
import { LESSON_TOPIC } from '../data/lessonData';
import { HeroScene } from './HeroScene';

interface HeroSectionProps {
  onStartLesson: () => void;
  onJumpToTimeline: () => void;
  hasLessonStarted?: boolean;
}

export function HeroSection({
  onStartLesson,
  onJumpToTimeline,
  hasLessonStarted = false,
}: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-12 lg:pb-20"
    >
      {/* Subtle receding architectural coordinate grid */}
      <div className="spatial-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 text-center sm:px-8">
        {/* Quiet unboxed kicker */}
        <p className="mb-3 text-[13px] font-medium tracking-wide text-sky-700/90">
          3D LAB · Үш өлшемді әлемді зерттеу зертханасы · 11-сынып
        </p>

        {/* Primary Headline */}
        <h1 className="max-w-3xl text-[clamp(2rem,4.6vw,3.45rem)] font-bold leading-[1.08] tracking-[-0.03em] text-slate-900">
          Үш өлшемді әлемге қош келдің!
        </h1>

        {/* Lesson Topic */}
        <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.6] text-slate-600 sm:text-[16.5px]">
          {LESSON_TOPIC}
        </p>

        {/* Central 3D spatial visual scene */}
        <div className="mt-4 w-full sm:mt-6">
          <HeroScene />
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:mt-6">
          <button
            type="button"
            onClick={onStartLesson}
            className="btn-spatial-primary group inline-flex items-center gap-2.5 rounded-2xl px-7 py-3.5 text-[15px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            <span>{hasLessonStarted ? 'Келесі бөлім' : 'Сабақты бастау'}</span>
            <ArrowRight className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={onJumpToTimeline}
            className="btn-spatial-secondary inline-flex items-center rounded-2xl px-6 py-3.5 text-[15px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            45 минуттық жоспар
          </button>
        </div>

        {/* Quiet unboxed lesson scope strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[13px] text-slate-500">
          <span>8 оқу кезеңі</span>
          <span aria-hidden="true">·</span>
          <span>45 минут</span>
          <span aria-hidden="true">·</span>
          <span>3D · 360° · Тур · VR/AR</span>
        </div>
      </div>
    </section>
  );
}
