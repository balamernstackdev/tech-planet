import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '../ui/Button';
import { addressService } from '../../services/addressService';
import type { Address } from '../../types/address';
import { useCheckout } from '../../store/CheckoutContext';

const phoneRegex = /^(\+91[\-\s]?)?[0]?(91)?[789]\d{9}$/;

const addressSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  phone: z.string().regex(phoneRegex, 'Please enter a valid Indian mobile number'),
  addressLine1: z.string().min(5, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().length(6, 'Enter a valid 6-digit postal code.').regex(/^\d+$/, 'Enter a valid 6-digit postal code.'),
  country: z.string().min(2, 'Country is required'),
  type: z.enum(['Home', 'Work', 'Other']),
});

type AddressFormValues = z.infer<typeof addressSchema>;

interface AddressFormProps {
  initialData?: Address;
  onCancel: () => void;
  onSuccess: () => void;
}

export function AddressForm({ initialData, onCancel, onSuccess }: AddressFormProps) {
  const { setAddress } = useCheckout();
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: initialData ? {
      fullName: initialData.fullName,
      phone: initialData.phone,
      addressLine1: initialData.addressLine1,
      addressLine2: initialData.addressLine2 || '',
      city: initialData.city,
      state: initialData.state,
      pincode: initialData.pincode,
      country: initialData.country,
      type: initialData.type,
    } : {
      country: 'India',
      type: 'Home'
    }
  });

  const onSubmit = async (data: AddressFormValues) => {
    try {
      if (initialData) {
        await addressService.updateAddress(initialData.id, data);
        setAddress(initialData.id);
      } else {
        const added = await addressService.addAddress({ ...data, isDefault: false });
        setAddress(added.id);
      }
      onSuccess();
    } catch (err) {
      console.error(err);
      alert('Failed to save address');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Full Name</label>
          <input {...register('fullName')} className={`w-full bg-background border ${errors.fullName ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} />
          {errors.fullName && <p className="text-xs text-danger mt-1">{errors.fullName.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Mobile Number</label>
          <input {...register('phone')} className={`w-full bg-background border ${errors.phone ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} />
          {errors.phone && <p className="text-xs text-danger mt-1">{errors.phone.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Address Line 1</label>
        <input {...register('addressLine1')} className={`w-full bg-background border ${errors.addressLine1 ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} />
        {errors.addressLine1 && <p className="text-xs text-danger mt-1">{errors.addressLine1.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Address Line 2 / Landmark (Optional)</label>
        <input {...register('addressLine2')} className="w-full bg-background border border-border focus:border-accent rounded-md px-3 py-2 outline-none focus:ring-2" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">City</label>
          <input {...register('city')} className={`w-full bg-background border ${errors.city ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} />
          {errors.city && <p className="text-xs text-danger mt-1">{errors.city.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">State</label>
          <input {...register('state')} className={`w-full bg-background border ${errors.state ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} />
          {errors.state && <p className="text-xs text-danger mt-1">{errors.state.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Pincode</label>
          <input {...register('pincode')} maxLength={6} className={`w-full bg-background border ${errors.pincode ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2`} />
          {errors.pincode && <p className="text-xs text-danger mt-1">{errors.pincode.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Country</label>
          <input {...register('country')} className="w-full bg-secondary/50 border border-border text-muted-foreground rounded-md px-3 py-2 outline-none cursor-not-allowed" readOnly />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Address Type</label>
        <div className="flex gap-4">
          {['Home', 'Work', 'Other'].map(type => (
            <label key={type} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value={type} {...register('type')} className="text-accent focus:ring-accent" />
              <span className="text-sm font-medium text-foreground">{type}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Address'}
        </Button>
      </div>
    </form>
  );
}
