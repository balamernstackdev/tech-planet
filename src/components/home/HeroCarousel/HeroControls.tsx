import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroControlsProps {
  onNext: () => void;
  onPrev: () => void;
  total: number;
}

export function HeroControls({ onNext, onPrev, total }: HeroControlsProps) {
  if (total <= 1) return null;

  return (
    <>
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous banner slide"
        className="flex absolute left-1.5 sm:left-3 md:left-4 top-1/2 -translate-y-1/2 z-20 items-center justify-center w-7 h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 rounded-full bg-white/80 hover:bg-white backdrop-blur-xs text-slate-800 hover:text-black shadow-md hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 motion-reduce:transition-none motion-reduce:transform-none cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label="Next banner slide"
        className="flex absolute right-1.5 sm:right-3 md:right-4 top-1/2 -translate-y-1/2 z-20 items-center justify-center w-7 h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 rounded-full bg-white/80 hover:bg-white backdrop-blur-xs text-slate-800 hover:text-black shadow-md hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 motion-reduce:transition-none motion-reduce:transform-none cursor-pointer"
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>
    </>
  );
}
