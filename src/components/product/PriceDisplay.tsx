import { formatCurrency } from '../../utils/currency';

interface PriceDisplayProps {
  price: number;
  mrp?: number;
  discount?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PriceDisplay({ price, mrp, discount, className = '', size = 'md' }: PriceDisplayProps) {
  const sizes = {
    sm: { price: 'text-xl', mrp: 'text-sm' },
    md: { price: 'text-2xl', mrp: 'text-base' },
    lg: { price: 'text-3xl lg:text-4xl', mrp: 'text-lg' }
  };

  const s = sizes[size];
  const savings = mrp && mrp > price ? mrp - price : 0;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className="flex items-baseline gap-3 flex-wrap">
        <span className={`${s.price} font-bold text-foreground`}>
          {formatCurrency(price)}
        </span>
        {mrp && mrp > price && (
          <span className={`${s.mrp} text-muted line-through font-medium`}>
            MRP {formatCurrency(mrp)}
          </span>
        )}
        {discount && discount > 0 ? (
          <span className="bg-danger/10 text-danger px-2 py-0.5 rounded text-sm font-bold">
            {discount}% OFF
          </span>
        ) : null}
      </div>
      {savings > 0 && (
        <div className="text-success text-sm font-medium">
          You Save {formatCurrency(savings)}
        </div>
      )}
    </div>
  );
}
