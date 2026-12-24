import { ArrowRight, ArrowUpRight, Box, Compass } from 'lucide-react';
import { useState } from 'react';
import { LESSON_TOPIC } from '../data/lessonData';
import type { SectionId } from '../types/lesson';

interface HeroSectionProps {
  onStartLesson: () => void;
  onJumpToTimeline: () => void;
  onSelectSection?: (id: SectionId) => void;
  hasLessonStarted?: boolean;
}

const HERO_CORE_IMG = '/src/assets/images/hero_neon_core_1798136985970.jpg';
const CUBE_IMG = '/src/assets/images/card_glass_cube_1798136987679.jpg';
const WAVE_IMG = '/src/assets/images/card_iridescent_wave_1798136987991.jpg';

const KEY_STATS = [
  { value: '8', label: 'Сабақ кезеңі', detail: 'Бірыңғай маршрут' },
  { value: '45 мин', label: 'Уақыт лимиті', detail: 'Автоматты таймер' },
  { value: '3D · 360°', label: 'Интерактивті зертхана', detail: 'Three.js & Matterport' },
  { value: 'CAD', label: 'JumpStart 3D', detail: 'STL / STEP / OBJ' },
];

export function HeroSection({
  onStartLesson,
  onJumpToTimeline,
  onSelectSection,
  hasLessonStarted = false,
}: HeroSectionProps) {
  const [heroErr, setHeroErr] = useState(false);
  const [cubeErr, setCubeErr] = useState(false);
  const [waveErr, setWaveErr] = useState(false);

  return (
    <section
      id="hero"
      className="animate-stage-enter mx-auto max-w-6xl px-5 pt-7 pb-8 sm:px-8 sm:pt-10"
    >
      {/* Dramatic Dark Futuristic Hero Banner */}
      <div className="relative overflow-hidden rounded-[22px] border border-violet-300/20 bg-[#0c081a] shadow-[0_28px_70px_-28px_rgba(139,92,246,0.45)]">
        {/* Background 3D Geodesic Core Visual */}
        <div className="pointer-events-none absolute inset-0">
          {!heroErr ? (
            <img
              src={HERO_CORE_IMG}
              alt="Жарқырайтын 3D геодезиялық сфера"
              referrerPolicy="no-referrer"
              onError={() => setHeroErr(true)}
              className="animate-float-slow h-full w-full object-cover object-right opacity-90"
            />
          ) : (
            <div className="spatial-grid-bg h-full w-full bg-gradient-to-br from-violet-950/60 via-[#0c081a] to-cyan-950/40" />
          )}
          {/* Measured dark scrim so white headline always hits crisp AA+ contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#090612] via-[#090612]/82 to-[#090612]/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090612]/90 via-transparent to-[#090612]/25" />
        </div>

        {/* Hero Foreground Copy */}
        <div className="relative z-10 grid grid-cols-1 gap-8 px-7 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:px-12 lg:py-16">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-[13px] font-medium tracking-wide text-cyan-300">
              3D LAB · 11-сынып · Информатика · 45 минут
            </p>

            <h1 className="mt-3.5 font-display text-[clamp(2.2rem,4.6vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
              Жаңа 3D кеңістікті зерттеуге дайынсың ба?
            </h1>

            <p className="mt-4 max-w-xl text-[15.5px] leading-[1.65] text-slate-300">
              {LESSON_TOPIC}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartLesson}
                className="btn-spatial-primary group inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-[14.5px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <span>{hasLessonStarted ? 'Келесі бөлім' : 'Сабақты бастау'}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onJumpToTimeline}
                className="btn-spatial-secondary inline-flex items-center rounded-xl px-6 py-3.5 text-[14.5px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                45 минуттық жоспар
              </button>
            </div>
          </div>
        </div>

        {/* Hairline-divided Glass Stats Strip */}
        <div className="relative z-10 grid grid-cols-2 divide-y divide-white/10 border-t border-white/10 bg-[#0b0718]/75 backdrop-blur-xl sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {KEY_STATS.map((stat) => (
            <div key={stat.label} className="px-6 py-4">
              <p className="font-mono-tabular text-[19px] font-bold tracking-tight text-white">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[12.5px] font-medium text-slate-200">{stat.label}</p>
              <p className="text-[11.5px] text-slate-400">{stat.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Two High-Impact Visual Spotlights (direct jump to 3D Studio & Matterport Tours) */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <button
          type="button"
          onClick={() => (onSelectSection ? onSelectSection('modeling') : onStartLesson())}
          className="group relative flex min-h-[210px] flex-col justify-end overflow-hidden rounded-[20px] border border-violet-300/20 bg-[#0c0819] p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:border-cyan-400/45 hover:shadow-[0_22px_50px_-20px_rgba(34,211,238,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          {!cubeErr ? (
            <img
              src={CUBE_IMG}
              alt="Жарқырайтын 3D шыны текше"
              referrerPolicy="no-referrer"
              onError={() => setCubeErr(true)}
              className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="spatial-grid-bg absolute inset-0 bg-gradient-to-br from-cyan-950/60 to-violet-950/60" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080512] via-[#080512]/55 to-transparent" />

          <div className="relative z-10 flex items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-cyan-300">
                <Box className="h-3.5 w-3.5" />
                <span>02 · Негізгі зертхана</span>
              </p>
              <h2 className="mt-1 font-display text-[21px] font-bold text-white">
                3D модельдеу және JumpStart 3D
              </h2>
              <p className="mt-1 text-[13px] text-slate-300">
                Интерактивті модельдерді айналдырып, өз 3D жобаңды нөлден құрастыр.
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors group-hover:bg-cyan-400 group-hover:text-slate-950">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => (onSelectSection ? onSelectSection('tour') : onStartLesson())}
          className="group relative flex min-h-[210px] flex-col justify-end overflow-hidden rounded-[20px] border border-violet-300/20 bg-[#0c0819] p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:border-fuchsia-400/45 hover:shadow-[0_22px_50px_-20px_rgba(232,121,249,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
        >
          {!waveErr ? (
            <img
              src={WAVE_IMG}
              alt="Жарқырайтын абстрактілі 3D толқын"
              referrerPolicy="no-referrer"
              onError={() => setWaveErr(true)}
              className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="spatial-grid-bg absolute inset-0 bg-gradient-to-br from-fuchsia-950/60 to-violet-950/60" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080512] via-[#080512]/55 to-transparent" />

          <div className="relative z-10 flex items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-fuchsia-300">
                <Compass className="h-3.5 w-3.5" />
                <span>04 · Matterport 3D-тур</span>
              </p>
              <h2 className="mt-1 font-display text-[21px] font-bold text-white">
                Виртуалды тур: IT және Қазақстан
              </h2>
              <p className="mt-1 text-[13px] text-slate-300">
                Computer History Museum мен Төле би музейінде залдар бойымен серуенде.
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors group-hover:bg-fuchsia-400 group-hover:text-slate-950">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </button>
      </div>
    </section>
  );
}
