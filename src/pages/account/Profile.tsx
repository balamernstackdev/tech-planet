import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CheckCircle2, User as UserIcon, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../auth/AuthContext';
import { customerService } from '../../services/customerService';

const phoneRegex = /^[6-9]\d{9}$/;

const profileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  phone: z.string().regex(phoneRegex, 'Please enter a valid 10-digit Indian mobile number').optional().or(z.literal('')),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function Profile() {
  const { user, updateUser } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    }
  });

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      setIsLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const updated = await customerService.updateProfile({
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || undefined,
      });

      updateUser(updated);
      setSuccessMsg('Profile updated successfully');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Profile Information</h2>
        <p className="text-sm text-muted-foreground mt-1">Update your personal details</p>
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center text-accent text-2xl font-bold">
          {user?.firstName?.charAt(0).toUpperCase() || <UserIcon className="h-8 w-8" />}
        </div>
        <div>
          <p className="font-semibold text-foreground">{user?.firstName} {user?.lastName}</p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <p className="text-xs text-muted mt-0.5 capitalize">{user?.role?.toLowerCase()}</p>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 bg-success/10 border border-success/20 text-success p-3 rounded-md text-sm">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-danger/10 border border-danger/20 text-danger p-3 rounded-md text-sm">{errorMsg}</div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-foreground mb-1">First Name</label>
            <input
              id="firstName"
              type="text"
              {...register('firstName')}
              className={`w-full bg-background border ${errors.firstName ? 'border-danger' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-accent/20 transition-all`}
            />
            {errors.firstName && <p className="text-xs text-danger mt-1">{errors.firstName.message}</p>}
          </div>
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-foreground mb-1">Last Name</label>
            <input
              id="lastName"
              type="text"
              {...register('lastName')}
              className={`w-full bg-background border ${errors.lastName ? 'border-danger' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-accent/20 transition-all`}
            />
            {errors.lastName && <p className="text-xs text-danger mt-1">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Email</label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full bg-secondary/20 border border-border rounded-md px-3 py-2 text-muted-foreground cursor-not-allowed"
          />
          <p className="text-xs text-muted mt-1">Email cannot be changed at this time.</p>
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1">Phone</label>
          <input
            id="phone"
            type="tel"
            {...register('phone')}
            maxLength={10}
            placeholder="9876543210"
            className={`w-full bg-background border ${errors.phone ? 'border-danger' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-accent/20 transition-all`}
          />
          {errors.phone && <p className="text-xs text-danger mt-1">{errors.phone.message}</p>}
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={isLoading || !isDirty}
          className="flex items-center gap-2"
        >
          {isLoading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
          ) : 'Save Changes'}
        </Button>
      </form>
    </div>
  );
}
