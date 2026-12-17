import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { MapPin, Plus, Trash2, Edit2, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { addressService } from '../../services/addressService';
import type { Address } from '../../types/address';

const phoneRegex = /^(\+91[-\s]?)?[0]?(91)?[789]\d{9}$/;

const addressSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  phone: z.string().regex(phoneRegex, 'Please enter a valid Indian phone number'),
  addressLine1: z.string().min(5, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().length(6, 'Pincode must be exactly 6 digits').regex(/^\d+$/, 'Pincode must contain only numbers'),
  country: z.string().min(2, 'Country is required'),
  type: z.enum(['Home', 'Work', 'Other']),
  isDefault: z.boolean()
});

type AddressFormValues = z.infer<typeof addressSchema>;

export function Addresses() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: 'India', type: 'Home', isDefault: false }
  });

  const loadAddresses = async () => {
    try {
      setIsLoading(true);
      const data = await addressService.getAddresses();
      setAddresses(data);
    } catch (error) {
      console.error("Failed to load addresses", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleEdit = (address: Address) => {
    reset({
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country,
      type: address.type,
      isDefault: address.isDefault
    });
    setEditingId(address.id);
    setIsFormOpen(true);
    setFormError('');
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this address?')) {
      try {
        await addressService.deleteAddress(id);
        setAddresses(addresses.filter(a => a.id !== id));
      } catch (error) {
        console.error("Failed to delete address", error);
      }
    }
  };

  const onSubmit = async (data: AddressFormValues) => {
    try {
      setFormError('');
      if (editingId) {
        const updated = await addressService.updateAddress(editingId, data);
        setAddresses(addresses.map(a => a.id === editingId ? updated : a));
      } else {
        const added = await addressService.addAddress(data);
        setAddresses([...addresses, added]);
      }
      setIsFormOpen(false);
      reset();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save address');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-secondary/20 rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-48 bg-secondary/20 rounded-xl"></div>
          <div className="h-48 bg-secondary/20 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Saved Addresses</h1>
          <p className="text-muted-foreground mt-1">Manage your delivery addresses.</p>
        </div>
        {!isFormOpen && (
          <Button onClick={() => { reset(); setEditingId(null); setIsFormOpen(true); }} className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add New Address
          </Button>
        )}
      </div>

      {isFormOpen ? (
        <div className="bg-secondary/10 border border-border rounded-xl p-6">
          <h2 className="text-lg font-bold text-foreground mb-4">
            {editingId ? 'Edit Address' : 'Add New Address'}
          </h2>
          
          {formError && (
            <div className="bg-danger/10 text-danger p-3 rounded-md mb-4 text-sm font-medium">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Full Name</label>
                <input {...register('fullName')} className={`w-full bg-background border ${errors.fullName ? 'border-danger' : 'border-border'} rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent`} />
                {errors.fullName && <p className="text-xs text-danger mt-1">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Phone Number</label>
                <input {...register('phone')} className={`w-full bg-background border ${errors.phone ? 'border-danger' : 'border-border'} rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent`} />
                {errors.phone && <p className="text-xs text-danger mt-1">{errors.phone.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Address Line 1</label>
              <input {...register('addressLine1')} className={`w-full bg-background border ${errors.addressLine1 ? 'border-danger' : 'border-border'} rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent`} />
              {errors.addressLine1 && <p className="text-xs text-danger mt-1">{errors.addressLine1.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Address Line 2 (Optional)</label>
              <input {...register('addressLine2')} className="w-full bg-background border border-border rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">City</label>
                <input {...register('city')} className={`w-full bg-background border ${errors.city ? 'border-danger' : 'border-border'} rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent`} />
                {errors.city && <p className="text-xs text-danger mt-1">{errors.city.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">State</label>
                <input {...register('state')} className={`w-full bg-background border ${errors.state ? 'border-danger' : 'border-border'} rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent`} />
                {errors.state && <p className="text-xs text-danger mt-1">{errors.state.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Pincode</label>
                <input {...register('pincode')} maxLength={6} className={`w-full bg-background border ${errors.pincode ? 'border-danger' : 'border-border'} rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent`} />
                {errors.pincode && <p className="text-xs text-danger mt-1">{errors.pincode.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Country</label>
                <input {...register('country')} className={`w-full bg-background border ${errors.country ? 'border-danger' : 'border-border'} rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-accent`} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Address Type</label>
                <div className="flex gap-4">
                  {['Home', 'Work', 'Other'].map(type => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" value={type} {...register('type')} className="text-accent focus:ring-accent" />
                      <span className="text-sm text-foreground">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" {...register('isDefault')} className="rounded border-border text-accent focus:ring-accent" />
                  <span className="text-sm font-medium text-foreground">Set as default address</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Address'}
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map(address => (
            <div key={address.id} className={`bg-secondary/10 border ${address.isDefault ? 'border-accent' : 'border-border'} rounded-xl p-5 relative`}>
              {address.isDefault && (
                <div className="absolute top-4 right-4 flex items-center gap-1 text-xs font-bold text-accent bg-accent/10 px-2 py-1 rounded-full">
                  <CheckCircle2 className="h-3 w-3" /> Default
                </div>
              )}
              
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-secondary text-foreground text-xs font-bold px-2 py-0.5 rounded">
                  {address.type}
                </span>
                <h3 className="font-bold text-foreground">{address.fullName}</h3>
              </div>
              
              <div className="text-sm text-muted-foreground space-y-1 mb-4">
                <p>{address.addressLine1}</p>
                {address.addressLine2 && <p>{address.addressLine2}</p>}
                <p>{address.city}, {address.state} - {address.pincode}</p>
                <p>{address.country}</p>
                <p className="pt-2 text-foreground">Phone: {address.phone}</p>
              </div>
              
              <div className="flex gap-3 border-t border-border pt-4">
                <button onClick={() => handleEdit(address)} className="text-sm font-medium text-accent hover:underline flex items-center gap-1">
                  <Edit2 className="h-4 w-4" /> Edit
                </button>
                <button onClick={() => handleDelete(address.id)} className="text-sm font-medium text-danger hover:underline flex items-center gap-1">
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            </div>
          ))}
          
          {addresses.length === 0 && (
            <div className="col-span-full bg-secondary/10 border border-border rounded-xl p-8 text-center">
              <MapPin className="h-12 w-12 text-muted mx-auto mb-3" />
              <p className="font-medium text-foreground">No addresses found</p>
              <p className="text-sm text-muted-foreground mb-4">Add an address so we can deliver your orders.</p>
              <Button variant="outline" onClick={() => setIsFormOpen(true)}>Add Address</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
