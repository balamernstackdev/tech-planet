import { useCheckout } from '../../store/CheckoutContext';
import { useCart } from '../../store/CartContext';
import { calculateSubtotal } from '../../utils/pricing';
import { Button } from '../ui/Button';
import { useEffect, useState } from 'react';
import { checkoutService } from '../../services/checkoutService';
import { formatCurrency } from '../../utils/currency';

interface CheckoutFooterBarProps {
  onPlaceOrder: () => void;
  isProcessing: boolean;
}

export function CheckoutFooterBar({ onPlaceOrder, isProcessing }: CheckoutFooterBarProps) {
  const { currentStep, deliveryMethodId, termsAccepted } = useCheckout();
  const { items, appliedCoupon } = useCart();
  
  const [deliveryCost, setDeliveryCost] = useState(0);
  const subtotal = calculateSubtotal(items);
  const isFreeStandard = subtotal >= 999;

  useEffect(() => {
    const fetchCost = async () => {
      if (deliveryMethodId) {
        const methods = await checkoutService.getDeliveryMethods();
        const method = methods.find(m => m.id === deliveryMethodId);
        if (method) {
          setDeliveryCost((method.id === 'std' && isFreeStandard) ? 0 : method.price);
        }
      }
    };
    fetchCost();
  }, [deliveryMethodId, isFreeStandard]);

  if (currentStep !== 'PAYMENT') return null;

  const discountAmount = appliedCoupon ? (appliedCoupon as any).discountAmount : 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const tax = Math.round(taxableAmount * 0.18);
  const total = taxableAmount + tax + deliveryCost;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4 z-40 sm:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between gap-4 max-w-md mx-auto">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(total)}</p>
        </div>
        <Button 
          variant="primary" 
          onClick={onPlaceOrder}
          disabled={!termsAccepted || isProcessing}
          className="flex-1"
        >
          {isProcessing ? 'Processing...' : 'Place Order'}
        </Button>
      </div>
    </div>
  );
}
