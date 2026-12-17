import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '../ui/Button';
import { CheckCircle2 } from 'lucide-react';

const upiSchema = z.object({
  upiId: z.string().min(3, 'UPI ID is required').regex(/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/, 'Invalid UPI ID format (e.g. name@bank)')
});

export function UpiForm() {
  const [verified, setVerified] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(upiSchema)
  });

  const onVerify = async (_data: any) => {
    // Mock verification
    await new Promise(resolve => setTimeout(resolve, 1000));
    setVerified(true);
  };

  return (
    <form onSubmit={handleSubmit(onVerify)} className="space-y-4 max-w-sm">
      {!verified ? (
        <>
          <div>
            <input 
              {...register('upiId')} 
              placeholder="Enter UPI ID (e.g. john@icici)"
              className={`w-full bg-background border ${errors.upiId ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} 
            />
            {errors.upiId && <p className="text-xs text-danger mt-1">{errors.upiId.message as string}</p>}
          </div>
          <Button type="submit" variant="outline" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Verifying...' : 'Verify UPI ID'}
          </Button>
        </>
      ) : (
        <div className="flex items-center gap-2 text-success font-medium bg-success/10 p-3 rounded-lg">
          <CheckCircle2 className="h-5 w-5" /> UPI ID Verified
        </div>
      )}
    </form>
  );
}
