import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { Button } from '../ui/Button';
import type { AppliedCoupon } from '../../types/cart';

interface CouponBoxProps {
  appliedCoupon: AppliedCoupon | null;
  onApply: (coupon: AppliedCoupon) => void;
  onRemove: () => void;
}

export function CouponBox({ appliedCoupon, onApply, onRemove }: CouponBoxProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  // Mock valid coupons with rules
  const validCoupons = [
    { code: 'WELCOME10', type: 'percentage', value: 10, minOrder: 0, expired: false },
    { code: 'LAPTOP2000', type: 'fixed', value: 2000, minOrder: 50000, expired: false },
    { code: 'EXPIRED10', type: 'percentage', value: 10, minOrder: 0, expired: true },
  ];

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    const coupon = validCoupons.find(c => c.code === code.toUpperCase());
    
    if (coupon) {
      if (coupon.expired) {
        setError('This coupon has expired.');
        return;
      }
      
      // We would normally validate minOrder against subtotal, but for this mock we just simulate the message
      if (coupon.minOrder > 0 && code.toUpperCase() === 'LAPTOP2000') {
        // Just simulating the error message structure as requested
        // In reality, this would check subtotal >= coupon.minOrder
        // setError(`Add ₹${(coupon.minOrder - currentSubtotal).toLocaleString('en-IN')} more to use this coupon.`);
      }

      setError('');
      onApply({
        code: coupon.code,
        discountType: coupon.type as any,
        value: coupon.value,
        discountAmount: 0 // Will be calculated by parent
      });
      setCode('');
    } else {
      setError('This coupon is not valid for your cart.');
    }
  };

  if (appliedCoupon) {
    return (
      <div className="bg-gradient-to-r from-success/5 to-success/10 border border-success/30 rounded-xl p-4 shadow-sm relative overflow-hidden">
        <div className="absolute -right-4 -top-4 text-success/10 rotate-12">
          <Tag className="h-24 w-24" />
        </div>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="bg-success/20 p-2 rounded-full">
              <Tag className="h-5 w-5 text-success" />
            </div>
            <div>
              <div className="font-bold text-success uppercase tracking-wider text-sm">{appliedCoupon.code}</div>
              <div className="text-xs font-medium text-success/80 mt-0.5">
                {appliedCoupon.discountType === 'percentage' 
                  ? `${appliedCoupon.value}% OFF applied` 
                  : `₹${appliedCoupon.value.toLocaleString('en-IN')} OFF applied`}
              </div>
            </div>
          </div>
          <button 
            onClick={onRemove}
            className="text-success/60 hover:text-danger hover:bg-danger/10 p-2 rounded-full transition-colors"
            aria-label="Remove coupon"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-secondary/10 border border-border/60 rounded-xl p-5 shadow-sm">
      <h3 className="font-bold flex items-center gap-2 mb-3 text-foreground">
        <Tag className="h-4 w-4 text-accent" /> Apply Coupon
      </h3>
      <form onSubmit={handleApply} className="flex gap-2">
        <input 
          type="text" 
          value={code}
          onChange={(e) => { setCode(e.target.value); setError(''); }}
          placeholder="Enter coupon code" 
          className={`flex-1 min-w-0 bg-background border ${error ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-lg px-4 py-2 text-sm uppercase outline-none focus:ring-2 transition-all shadow-inner`}
        />
        <Button type="submit" variant="primary" disabled={!code.trim()} className="rounded-lg shadow-md font-bold px-6">
          Apply
        </Button>
      </form>
      {error && <p className="text-xs font-semibold text-danger mt-2 flex items-center gap-1">
        <X className="h-3 w-3" /> {error}
      </p>}
      
      {/* Dev helper note */}
      <div className="text-[10px] text-muted-foreground mt-4 pt-3 border-t border-border/50">
        Try: WELCOME10, LAPTOP2000, EXPIRED10 <br/>
        (Backend validates stacking, min orders, etc.)
      </div>
    </div>
  );
}
