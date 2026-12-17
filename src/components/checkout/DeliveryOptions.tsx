import { useState, useEffect } from 'react';
import { Truck } from 'lucide-react';
import { checkoutService } from '../../services/checkoutService';
import { useCheckout } from '../../store/CheckoutContext';
import { useCart } from '../../store/CartContext';
import { calculateSubtotal } from '../../utils/pricing';
import type { DeliveryMethod } from '../../types/checkout';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../utils/currency';

export function DeliveryOptions() {
  const { items } = useCart();
  const subtotal = calculateSubtotal(items);
  const isFreeStandard = subtotal >= 999;

  const { deliveryMethodId, setDeliveryMethod, setStep } = useCheckout();
  const [methods, setMethods] = useState<DeliveryMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMethods = async () => {
      try {
        const data = await checkoutService.getDeliveryMethods();
        setMethods(data);
        if (!deliveryMethodId && data.length > 0) {
          setDeliveryMethod(data[0].id);
        }
      } catch (error) {
        console.error("Failed to fetch delivery methods", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMethods();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-20 bg-secondary/20 rounded-xl"></div>
        <div className="h-20 bg-secondary/20 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {methods.map((method) => {
          const isSelected = deliveryMethodId === method.id;
          const isStandard = method.id === 'STANDARD';
          const price = (isStandard && isFreeStandard) ? 0 : method.price;

          return (
            <label 
              key={method.id}
              className={`flex items-start p-4 rounded-xl border-2 cursor-pointer transition-all ${
                isSelected ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/50'
              }`}
            >
              <div className="flex items-center h-5">
                <input 
                  type="radio" 
                  name="deliveryMethod"
                  className="w-4 h-4 text-accent focus:ring-accent border-border"
                  checked={isSelected}
                  onChange={() => setDeliveryMethod(method.id)}
                />
              </div>
              <div className="ml-3 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-foreground flex items-center gap-2">
                    <Truck className="h-4 w-4 text-muted-foreground" /> {method.name}
                  </div>
                  <div className="text-sm text-muted-foreground">{method.duration}</div>
                </div>
                <div className="font-bold text-foreground text-lg">
                  {price === 0 ? <span className="text-success">FREE</span> : formatCurrency(price)}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      <div className="pt-4 border-t border-border mt-6">
        <Button onClick={() => setStep('REVIEW')} variant="primary" className="w-full sm:w-auto">
          Continue to Review
        </Button>
      </div>
    </div>
  );
}
