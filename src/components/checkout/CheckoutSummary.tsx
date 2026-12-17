import { useCart } from '../../store/CartContext';
import { useCheckout } from '../../store/CheckoutContext';
import { calculateSubtotal } from '../../utils/pricing';
import { useEffect, useState } from 'react';
import { checkoutService } from '../../services/checkoutService';
import { formatCurrency } from '../../utils/currency';
import { Award } from 'lucide-react';
import { loyaltyService } from '../../services/loyaltyService';
import type { LoyaltyAccount, LoyaltyRule } from '../../services/loyaltyService';

export function CheckoutSummary() {
  const { items, appliedCoupon } = useCart();
  const { deliveryMethodId, loyaltyPointsToRedeem, setLoyaltyPointsToRedeem } = useCheckout();
  
  const [deliveryCost, setDeliveryCost] = useState(0);
  const [loyaltyAccount, setLoyaltyAccount] = useState<LoyaltyAccount | null>(null);
  const [redemptionRule, setRedemptionRule] = useState<LoyaltyRule | null>(null);
  const [pointsInput, setPointsInput] = useState('');

  const subtotal = calculateSubtotal(items);
  const isFreeStandard = subtotal >= 999;

  useEffect(() => {
    const fetchDeliveryCost = async () => {
      if (deliveryMethodId) {
        const methods = await checkoutService.getDeliveryMethods();
        const method = methods.find(m => m.id === deliveryMethodId);
        if (method) {
          if (method.id === 'std' && isFreeStandard) {
            setDeliveryCost(0);
          } else {
            setDeliveryCost(method.price);
          }
        }
      } else {
        setDeliveryCost(0);
      }
    };
    
    const fetchLoyalty = async () => {
      try {
        const [account, rules] = await Promise.all([
          loyaltyService.getBalance(),
          loyaltyService.getRules()
        ]);
        setLoyaltyAccount(account);
        const rule = rules.find(r => r.ruleType === 'REDEMPTION');
        if (rule) setRedemptionRule(rule);
      } catch (err) {
        // ignore if not logged in or error
      }
    };

    fetchDeliveryCost();
    fetchLoyalty();
  }, [deliveryMethodId, isFreeStandard]);

  const handleApplyPoints = () => {
    const pts = parseInt(pointsInput);
    if (!isNaN(pts) && pts > 0 && loyaltyAccount && pts <= loyaltyAccount.availablePoints) {
      if (redemptionRule && pts % redemptionRule.points === 0) {
        setLoyaltyPointsToRedeem(pts);
      } else if (redemptionRule) {
        alert(`Points must be in multiples of ${redemptionRule.points}`);
      }
    }
  };

  const handleRemovePoints = () => {
    setLoyaltyPointsToRedeem(0);
    setPointsInput('');
  };

  const discountAmount = appliedCoupon ? (appliedCoupon as any).discountAmount : 0;
  
  // Calculate mock loyalty discount for frontend
  let loyaltyDiscountAmount = 0;
  if (loyaltyPointsToRedeem > 0 && redemptionRule) {
    loyaltyDiscountAmount = (loyaltyPointsToRedeem / redemptionRule.points) * (redemptionRule.conversionRate || 0);
  }

  // Apply standard 18% GST on subtotal minus discounts
  const taxableAmount = Math.max(0, subtotal - discountAmount - loyaltyDiscountAmount);
  const tax = Math.round(taxableAmount * 0.18);
  
  const total = taxableAmount + tax + deliveryCost;

  return (
    <div className="bg-secondary/10 border border-border rounded-xl p-6 sticky top-24">
      <h2 className="text-xl font-bold text-foreground mb-4">Order Summary</h2>
      
      <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2 scrollbar-thin">
        {items.map((item) => (
          <div key={item.id} className="flex gap-3">
            <div className="h-16 w-16 bg-white rounded-md flex-shrink-0 border border-border">
              <img src={item.image} alt={item.productName} className="h-full w-full object-contain p-1" />
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <h4 className="text-sm font-bold text-foreground line-clamp-1">{item.productName}</h4>
              <p className="text-xs text-muted-foreground mt-0.5">Qty: {item.quantity}</p>
              <div className="font-bold text-foreground text-sm mt-1">{formatCurrency(item.price * item.quantity)}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Loyalty Points Section */}
      {loyaltyAccount && redemptionRule && (
        <div className="mb-6 bg-background rounded-lg p-4 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-accent" />
            <span className="font-bold text-sm">Loyalty Points</span>
          </div>
          <div className="text-xs text-muted-foreground mb-3">
            Available: <strong>{loyaltyAccount.availablePoints} pts</strong>
            <br />
            {redemptionRule.points} pts = {formatCurrency(redemptionRule.conversionRate || 0)}
          </div>
          
          {loyaltyPointsToRedeem > 0 ? (
            <div className="flex items-center justify-between bg-accent/10 text-accent px-3 py-2 rounded text-sm font-medium">
              <span>{loyaltyPointsToRedeem} pts applied</span>
              <button onClick={handleRemovePoints} className="text-danger hover:underline">Remove</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input 
                type="number" 
                placeholder="0" 
                value={pointsInput}
                onChange={(e) => setPointsInput(e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
              />
              <button 
                onClick={handleApplyPoints}
                className="bg-accent text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-accent/90 whitespace-nowrap"
              >
                Apply
              </button>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 text-sm border-t border-border pt-4">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium text-foreground">{formatCurrency(subtotal)}</span>
        </div>
        
        {discountAmount > 0 && (
          <div className="flex justify-between text-success">
            <span>Discount ({(appliedCoupon as any)?.code})</span>
            <span className="font-medium">-{formatCurrency(discountAmount)}</span>
          </div>
        )}

        {loyaltyDiscountAmount > 0 && (
          <div className="flex justify-between text-accent font-medium">
            <span>Points Applied</span>
            <span>-{formatCurrency(loyaltyDiscountAmount)}</span>
          </div>
        )}
        
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span className="font-medium text-foreground">
            {deliveryCost === 0 ? <span className="text-success">FREE</span> : formatCurrency(deliveryCost)}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-muted-foreground">GST (18%)</span>
          <span className="font-medium text-foreground">{formatCurrency(tax)}</span>
        </div>
        
        <div className="pt-4 border-t border-border flex justify-between font-bold text-lg">
          <span className="text-foreground">Grand Total</span>
          <span className="text-accent">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
}
