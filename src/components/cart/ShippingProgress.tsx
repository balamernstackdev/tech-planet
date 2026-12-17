import { FREE_SHIPPING_THRESHOLD } from '../../utils/pricing';
import { formatCurrency } from '../../utils/currency';

interface ShippingProgressProps {
  subtotal: number;
}

export function ShippingProgress({ subtotal }: ShippingProgressProps) {
  if (subtotal === 0) return null;

  const amountRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercentage = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const isFree = amountRemaining === 0;

  return (
    <div className="bg-secondary/10 border border-border/60 rounded-xl p-5 shadow-sm">
      {isFree ? (
        <p className="text-sm font-bold text-success flex items-center gap-2 mb-3">
          <svg className="h-5 w-5 bg-success/20 rounded-full p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
          You unlocked FREE shipping
        </p>
      ) : (
        <p className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
          <span>🚚</span>
          <span>Add <span className="font-bold text-accent">{formatCurrency(amountRemaining)}</span> more to get <span className="font-bold">FREE</span> shipping</span>
        </p>
      )}
      
      <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden shadow-inner">
        <div 
          className={`h-full transition-all duration-1000 ease-out ${isFree ? 'bg-success' : 'bg-gradient-to-r from-accent/50 to-accent'}`}
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
}
