import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const cardSchema = z.object({
  cardNumber: z.string().regex(/^\d{16}$/, 'Card number must be 16 digits'),
  cardHolder: z.string().min(3, 'Name on card is required'),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Invalid expiry (MM/YY)'),
  cvv: z.string().regex(/^\d{3,4}$/, 'Invalid CVV')
});

export function CardForm() {
  const { register, formState: { errors } } = useForm({
    resolver: zodResolver(cardSchema)
  });

  // Just standard HTML validation UI, the actual submit is handled by the Place Order button
  // We use react-hook-form for instant feedback but don't strictly block if Place Order is clicked (mocking only)

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1">Card Number</label>
        <input 
          {...register('cardNumber')} 
          placeholder="XXXX XXXX XXXX XXXX"
          maxLength={16}
          className={`w-full bg-background border ${errors.cardNumber ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} 
        />
        {errors.cardNumber && <p className="text-xs text-danger mt-1">{errors.cardNumber.message as string}</p>}
      </div>
      
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1">Name on Card</label>
        <input 
          {...register('cardHolder')} 
          placeholder="John Doe"
          className={`w-full bg-background border ${errors.cardHolder ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} 
        />
        {errors.cardHolder && <p className="text-xs text-danger mt-1">{errors.cardHolder.message as string}</p>}
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">Expiry (MM/YY)</label>
          <input 
            {...register('expiry')} 
            placeholder="MM/YY"
            maxLength={5}
            className={`w-full bg-background border ${errors.expiry ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} 
          />
          {errors.expiry && <p className="text-xs text-danger mt-1">{errors.expiry.message as string}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">CVV</label>
          <input 
            {...register('cvv')} 
            type="password"
            placeholder="XXX"
            maxLength={4}
            className={`w-full bg-background border ${errors.cvv ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} 
          />
          {errors.cvv && <p className="text-xs text-danger mt-1">{errors.cvv.message as string}</p>}
        </div>
      </div>
    </div>
  );
}
