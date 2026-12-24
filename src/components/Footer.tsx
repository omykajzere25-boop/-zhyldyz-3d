import { ArrowUp } from 'lucide-react';
import { LESSON_TOPIC } from '../data/lessonData';

interface FooterProps {
  onBackToTop: () => void;
}

export function Footer({ onBackToTop }: FooterProps) {
  return (
    <footer className="mt-12 border-t border-sky-100/90 bg-white/55 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="max-w-2xl">
          <p className="font-display text-[15px] font-semibold text-slate-900">
            3D LAB · Үш өлшемді әлемді зерттеу зертханасы
          </p>
          <p className="mt-1 text-[13px] leading-[1.55] text-slate-500">
            {LESSON_TOPIC}
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToTop}
          className="btn-spatial-secondary inline-flex shrink-0 items-center gap-2 self-start rounded-xl px-4 py-2 text-[13px] font-medium whitespace-nowrap sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          <span>Жоғарыға оралу</span>
        </button>
      </div>
    </footer>
  );
}
