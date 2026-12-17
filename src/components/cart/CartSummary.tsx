import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Receipt } from 'lucide-react';
import type { AppliedCoupon } from '../../types/cart';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../utils/currency';

interface CartSummaryProps {
  subtotal: number;
  productDiscount: number;
  couponDiscount: number;
  shipping: number;
  tax: number;
  grandTotal: number;
  savings: number;
  itemCount: number;
  appliedCoupon: AppliedCoupon | null;
  onCheckout?: () => void;
  isDrawer?: boolean;
}

export function CartSummary({
  subtotal,
  productDiscount,
  couponDiscount,
  shipping,
  tax,
  grandTotal,
  savings,
  itemCount,
  onCheckout,
  isDrawer = false
}: CartSummaryProps) {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(!isDrawer); // Collapsed by default on mobile if in drawer
  
  const handleCheckout = () => {
    if (onCheckout) {
      onCheckout();
      return; // Parent will handle navigation or validation
    }
    navigate('/checkout');
  };

  return (
    <div className={`flex flex-col ${isDrawer ? '' : 'bg-gradient-to-b from-secondary/5 to-secondary/20 border border-border/60 rounded-2xl p-6 shadow-sm'}`}>
      {!isDrawer && (
        <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
          <Receipt className="h-5 w-5 text-accent" /> Order Summary
        </h2>
      )}
      
      {/* Mobile Toggle */}
      {isDrawer && (
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-between w-full py-3 text-sm font-bold text-foreground border-b border-border/50 mb-3"
        >
          <span>Price Details ({itemCount} Items)</span>
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      )}
      
      <div className={`space-y-4 text-sm transition-all duration-300 ${!isExpanded && isDrawer ? 'hidden' : 'block'}`}>
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
          <span className="text-foreground font-semibold">{formatCurrency(subtotal)}</span>
        </div>
        
        {productDiscount > 0 && (
          <div className="flex justify-between text-success">
            <span>Product Discount</span>
            <span className="font-medium">-{formatCurrency(productDiscount)}</span>
          </div>
        )}
        
        {couponDiscount > 0 && (
          <div className="flex justify-between text-success">
            <span>Coupon Discount</span>
            <span className="font-medium">-{formatCurrency(couponDiscount)}</span>
          </div>
        )}
        
        <div className="flex justify-between text-muted-foreground">
          <span>Shipping</span>
          <span className={shipping === 0 ? 'text-success font-bold' : 'text-foreground font-semibold'}>
            {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
          </span>
        </div>
        
        {tax > 0 && (
          <div className="flex justify-between text-muted-foreground">
            <span>Estimated Tax</span>
            <span className="text-foreground font-semibold">{formatCurrency(tax)}</span>
          </div>
        )}
      </div>
      
      <div className="pt-4 mt-4 border-t border-border/50">
        <div className="flex justify-between text-xl font-black text-foreground">
          <span>Total</span>
          <span>{formatCurrency(grandTotal)}</span>
        </div>
      </div>
      
      {savings > 0 && (
        <div className="bg-success/10 border border-success/20 text-success text-center py-2.5 rounded-lg text-sm font-bold mt-4 shadow-sm">
          You will save {formatCurrency(savings)} on this order
        </div>
      )}
      
      {!isDrawer && (
        <Button variant="primary" size="lg" className="w-full mt-6 shadow-md shadow-accent/20" onClick={handleCheckout}>
          Proceed to Checkout
        </Button>
      )}
    </div>
  );
}
