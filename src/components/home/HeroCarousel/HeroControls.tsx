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
        className="flex absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-slate-800 hover:text-black shadow-md hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 motion-reduce:transition-none motion-reduce:transform-none cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label="Next banner slide"
        className="flex absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-slate-800 hover:text-black shadow-md hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 motion-reduce:transition-none motion-reduce:transform-none cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </>
  );
}
