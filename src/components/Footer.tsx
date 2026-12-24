import { ArrowUp } from 'lucide-react';
import { LESSON_TOPIC } from '../data/lessonData';

interface FooterProps {
  onBackToTop: () => void;
}

export function Footer({ onBackToTop }: FooterProps) {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#090614]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="min-w-0">
          <p className="font-display text-[14px] font-semibold text-white">
            3D LAB · Үш өлшемді әлемді зерттеу зертханасы
          </p>
          <p className="mt-0.5 truncate text-[12.5px] text-slate-400">
            {LESSON_TOPIC}
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToTop}
          className="btn-spatial-secondary inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl px-4 py-2 text-[12.5px] font-medium whitespace-nowrap sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          <span>Жоғарыға</span>
        </button>
      </div>
    </footer>
  );
}
