interface HeroIndicatorsProps {
  total: number;
  current: number;
  onChange: (index: number) => void;
}

export function HeroIndicators({ total, current, onChange }: HeroIndicatorsProps) {
  if (total <= 1) return null;

  return (
    <div
      className="absolute bottom-1 sm:bottom-2.5 left-0 right-0 z-20 flex justify-center items-center gap-1"
      role="tablist"
      aria-label="Hero banner slides"
    >
      {Array.from({ length: total }).map((_, idx) => {
        const isActive = idx === current;
        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Go to slide ${idx + 1}`}
            onClick={() => onChange(idx)}
            className="h-5 sm:h-6 px-1 flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            <span
              className={`block rounded-full transition-all duration-300 motion-reduce:transition-none ${
                isActive
                  ? 'w-5 sm:w-6 h-1.5 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.45)] ring-1 ring-slate-900/20'
                  : 'w-1.5 h-1.5 bg-white/55 hover:bg-white/85 ring-1 ring-slate-900/15'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
