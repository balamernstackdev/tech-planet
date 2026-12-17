interface HeroIndicatorsProps {
  total: number;
  current: number;
  onChange: (index: number) => void;
}

export function HeroIndicators({ total, current, onChange }: HeroIndicatorsProps) {
  if (total <= 1) return null;

  return (
    <div
      className="absolute bottom-1 left-0 right-0 z-20 flex justify-center items-center gap-1"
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
            className="h-6 px-1 flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] cursor-pointer"
          >
            <span
              className={`block rounded-full transition-all duration-300 motion-reduce:transition-none ${
                isActive
                  ? 'w-6 h-1.5 bg-[#0a1c44]'
                  : 'w-1.5 h-1.5 bg-slate-400/50 hover:bg-slate-600/70'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
