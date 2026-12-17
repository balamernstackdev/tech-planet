import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  onChange: (quantity: number) => void;
  max: number;
}

export function QuantitySelector({ quantity, onChange, max }: QuantitySelectorProps) {
  const handleDecrease = () => {
    if (quantity > 1) onChange(quantity - 1);
  };

  const handleIncrease = () => {
    if (quantity < max) onChange(quantity + 1);
  };

  return (
    <div className="flex items-center bg-secondary/20 rounded-full border border-border/60 shadow-sm w-fit">
      <button
        onClick={handleDecrease}
        disabled={quantity <= 1}
        className="w-8 h-8 flex items-center justify-center rounded-l-full hover:bg-secondary/40 hover:text-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-foreground"
        aria-label="Decrease quantity"
      >
        <Minus className="h-3 w-3" />
      </button>
      <div className="w-10 h-8 flex items-center justify-center font-bold text-sm text-foreground">
        {quantity}
      </div>
      <button
        onClick={handleIncrease}
        disabled={quantity >= max}
        className="w-8 h-8 flex items-center justify-center rounded-r-full hover:bg-secondary/40 hover:text-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-foreground"
        aria-label="Increase quantity"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}
