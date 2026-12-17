import { useState, useEffect } from 'react';

interface PriceFilterProps {
  minPrice?: number;
  maxPrice?: number;
  onPriceChange: (min?: number, max?: number) => void;
  minLimit?: number;
  maxLimit?: number;
}

export function PriceFilter({ minPrice, maxPrice, onPriceChange, minLimit = 0, maxLimit = 300000 }: PriceFilterProps) {
  const [localMin, setLocalMin] = useState(minPrice ?? minLimit);
  const [localMax, setLocalMax] = useState(maxPrice ?? maxLimit);

  // Sync with external state changes
  useEffect(() => {
    setLocalMin(minPrice ?? minLimit);
    setLocalMax(maxPrice ?? maxLimit);
  }, [minPrice, maxPrice, minLimit, maxLimit]);

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.min(Number(e.target.value), localMax - 1000);
    setLocalMin(value);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(Number(e.target.value), localMin + 1000);
    setLocalMax(value);
  };

  const applyChanges = () => {
    onPriceChange(localMin === minLimit ? undefined : localMin, localMax === maxLimit ? undefined : localMax);
  };

  return (
    <div className="flex flex-col space-y-4">
      <div className="flex items-center justify-between text-sm text-foreground font-medium">
        <span>₹{localMin.toLocaleString("en-IN")}</span>
        <span>₹{localMax.toLocaleString("en-IN")}</span>
      </div>

      <div className="relative h-2 w-full flex items-center">
        <div className="absolute w-full h-1 bg-secondary rounded-full" />
        <div
          className="absolute h-1 bg-accent rounded-full"
          style={{
            left: `${((localMin - minLimit) / (maxLimit - minLimit)) * 100}%`,
            right: `${100 - ((localMax - minLimit) / (maxLimit - minLimit)) * 100}%`,
          }}
        />
        <input
          type="range"
          min={minLimit}
          max={maxLimit}
          step={1000}
          value={localMin}
          onChange={handleMinChange}
          onMouseUp={applyChanges}
          onTouchEnd={applyChanges}
          className="absolute w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-accent [&::-webkit-slider-thumb]:appearance-none z-10"
        />
        <input
          type="range"
          min={minLimit}
          max={maxLimit}
          step={1000}
          value={localMax}
          onChange={handleMaxChange}
          onMouseUp={applyChanges}
          onTouchEnd={applyChanges}
          className="absolute w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-accent [&::-webkit-slider-thumb]:appearance-none z-20"
        />
      </div>

      <div className="flex items-center gap-2 mt-4">
        <div className="flex-1">
          <label className="text-xs text-muted mb-1 block">Min (₹)</label>
          <input
            type="number"
            value={localMin}
            onChange={(e) => setLocalMin(Number(e.target.value))}
            onBlur={applyChanges}
            className="w-full rounded border border-border bg-background px-2 py-1 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div className="text-muted pt-5">-</div>
        <div className="flex-1">
          <label className="text-xs text-muted mb-1 block">Max (₹)</label>
          <input
            type="number"
            value={localMax}
            onChange={(e) => setLocalMax(Number(e.target.value))}
            onBlur={applyChanges}
            className="w-full rounded border border-border bg-background px-2 py-1 text-sm focus:border-accent focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
