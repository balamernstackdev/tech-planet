import { Lock } from 'lucide-react';
import { useCheckout } from '../../store/CheckoutContext';
import { CardForm } from './CardForm';
import { UpiForm } from './UpiForm';
import { NetBankingForm } from './NetBankingForm';
import type { PaymentMethodType } from '../../types/payment';

export function PaymentMethods() {
  const { paymentMethodId, setPaymentMethod } = useCheckout();
  
  // Mock standard payment types
  const methods: { id: PaymentMethodType, label: string }[] = [
    { id: 'UPI', label: 'UPI (GPay, PhonePe, etc.)' },
    { id: 'CARD', label: 'Credit / Debit Card' },
    { id: 'NET_BANKING', label: 'Net Banking' },
    { id: 'COD', label: 'Cash on Delivery' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-success bg-success/10 p-3 rounded-lg border border-success/20">
        <Lock className="h-4 w-4" />
        <span>Your payment information is encrypted and securely processed.</span>
      </div>

      <div className="space-y-4">
        {methods.map((method) => {
          const isSelected = paymentMethodId === method.id;
          
          return (
            <div 
              key={method.id}
              className={`border-2 rounded-xl transition-all overflow-hidden ${
                isSelected ? 'border-accent bg-accent/5' : 'border-border'
              }`}
            >
              <label className="flex items-center p-4 cursor-pointer">
                <input 
                  type="radio"
                  name="paymentMethod"
                  checked={isSelected}
                  onChange={() => setPaymentMethod(method.id)}
                  className="text-accent focus:ring-accent border-border"
                />
                <span className="ml-3 font-bold text-foreground">{method.label}</span>
              </label>

              {isSelected && (
                <div className="p-4 border-t border-border bg-background">
                  {method.id === 'CARD' && <CardForm />}
                  {method.id === 'UPI' && <UpiForm />}
                  {method.id === 'NET_BANKING' && <NetBankingForm />}
                  {method.id === 'COD' && (
                    <p className="text-sm text-muted-foreground">
                      Pay using cash or UPI at your doorstep. Please keep exact change ready.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
