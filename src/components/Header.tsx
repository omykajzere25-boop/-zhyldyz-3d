import { Menu, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { LESSON_SECTIONS } from '../data/lessonData';
import { formatClock } from '../hooks/useLessonTimer';
import type { SectionId } from '../types/lesson';

interface HeaderProps {
  activeSectionId: SectionId;
  onSelectSection: (id: SectionId) => void;
  lessonProgressPercent: number;
  activeSectionOrder: number;
  totalSections: number;
  remainingLessonSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}

const PRIMARY_NAV_IDS: SectionId[] = ['home', 'modeling', 'panorama', 'tour', 'vr-ar'];

export function Header({
  activeSectionId,
  onSelectSection,
  lessonProgressPercent,
  activeSectionOrder,
  totalSections,
  remainingLessonSeconds,
  isTimerRunning,
  onToggleTimer,
  onResetTimer,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = PRIMARY_NAV_IDS.map(
    (id) => LESSON_SECTIONS.find((section) => section.id === id)!
  );

  // Combine timer progress with current route milestone progress
  const stageProgress = ((activeSectionOrder - 1) / Math.max(1, totalSections - 1)) * 100;
  const visualProgress = Math.max(lessonProgressPercent, activeSectionId === 'home' ? 3 : stageProgress);

  const handleNavClick = (id: SectionId) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="glass-header sticky top-0 z-50 w-full">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Zone 1: Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg py-1"
          aria-label="3D LAB басты бет"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-cyan-400 to-teal-400 shadow-[0_6px_16px_-4px_rgba(14,165,233,0.45)] transition-transform duration-200 group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
              <path d="M12 12l8-4.5" />
              <path d="M12 12v9" />
              <path d="M12 12L4 7.5" />
            </svg>
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900">
            3D LAB
          </span>
        </button>

        {/* Zone 2: Primary Kazakh Navigation */}
        <nav
          className="hidden lg:flex items-center gap-7"
          aria-label="Негізгі бөлімдер"
        >
          {navItems.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1.5 text-[14px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md ${
                  isActive ? 'text-sky-700' : 'text-slate-600 hover:text-slate-950'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.navLabel}
                <span
                  className={`absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Timer & Lesson Progress */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden sm:flex flex-col items-end gap-1">
            <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap leading-none">
              Қадам {activeSectionOrder}/{totalSections}
            </span>
            <div
              className="h-1.5 w-20 overflow-hidden rounded-full bg-sky-100/90"
              role="progressbar"
              aria-label="Сабақ прогресі"
              aria-valuenow={Math.round(visualProgress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-teal-400 transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${Math.max(0.04, visualProgress / 100)})` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-sky-200/70 bg-white/75 px-2.5 py-1.5 shadow-[0_2px_10px_-4px_rgba(14,165,233,0.18)]">
            <button
              type="button"
              onClick={onToggleTimer}
              className="flex h-6 w-6 items-center justify-center rounded-lg text-sky-700 transition-colors hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              aria-label={isTimerRunning ? 'Таймерді кідірту' : 'Таймерді бастау'}
              title={isTimerRunning ? 'Кідірту' : 'Бастау'}
            >
              {isTimerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />}
            </button>
            <span
              className="font-mono-tabular min-w-[44px] text-center text-[13px] font-medium text-slate-800 whitespace-nowrap"
              aria-label="Қалған сабақ уақыты"
            >
              {formatClock(remainingLessonSeconds)}
            </span>
            <button
              type="button"
              onClick={onResetTimer}
              className="hidden sm:flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              aria-label="Таймерді қалпына келтіру"
              title="Қалпына келтіру"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/75 text-slate-700 transition-colors hover:bg-white lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            aria-label={mobileMenuOpen ? 'Мәзірді жабу' : 'Мәзірді ашу'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Slim mobile progress hairline */}
      <div className="h-[2px] w-full bg-sky-100/70 sm:hidden">
        <div
          className="h-full bg-gradient-to-r from-sky-500 via-cyan-400 to-teal-400 transition-transform duration-300 origin-left"
          style={{ transform: `scaleX(${Math.max(0.04, visualProgress / 100)})` }}
        />
      </div>

      {/* Mobile navigation sheet */}
      {mobileMenuOpen && (
        <div className="border-t border-sky-100/90 bg-white/95 px-5 py-4 backdrop-blur-xl lg:hidden">
          <nav className="grid grid-cols-2 gap-2" aria-label="Мобильді навигация">
            {LESSON_SECTIONS.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 border border-sky-200/80'
                      : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <span className="truncate">{item.navLabel}</span>
                  <span className="font-mono-tabular text-[11px] text-slate-400 ml-2 shrink-0">
                    {item.durationMinutes}м
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
