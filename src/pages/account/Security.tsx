import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Eye, EyeOff, CheckCircle2, Loader2, Shield } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../auth/AuthContext';
import { customerService } from '../../services/customerService';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type FormValues = z.infer<typeof changePasswordSchema>;

export function Security() {
  const { logout } = useAuth();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: FormValues) => {
    try {
      setIsLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      await customerService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      });
      setSuccessMsg('Password changed successfully. Please log in again.');
      reset();
      setTimeout(() => logout(), 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to change password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Security Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your password and account security</p>
      </div>

      <div className="bg-background border border-border rounded-xl p-6 space-y-6 max-w-lg">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
            <Shield className="h-5 w-5 text-accent" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Change Password</p>
            <p className="text-xs text-muted-foreground">You will be logged out after changing your password</p>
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Current Password */}
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-foreground mb-1">Current Password</label>
            <div className="relative">
              <input
                id="currentPassword"
                type={showCurrent ? 'text' : 'password'}
                {...register('currentPassword')}
                className={`w-full bg-background border ${errors.currentPassword ? 'border-danger' : 'border-border focus:border-accent'} rounded-md px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-accent/20`}
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground">
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.currentPassword && <p className="text-xs text-danger mt-1">{errors.currentPassword.message}</p>}
          </div>

          {/* New Password */}
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-foreground mb-1">New Password</label>
            <div className="relative">
              <input
                id="newPassword"
                type={showNew ? 'text' : 'password'}
                {...register('newPassword')}
                className={`w-full bg-background border ${errors.newPassword ? 'border-danger' : 'border-border focus:border-accent'} rounded-md px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-accent/20`}
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground">
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.newPassword && <p className="text-xs text-danger mt-1">{errors.newPassword.message}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-1">Confirm New Password</label>
            <input
              id="confirmPassword"
              type="password"
              {...register('confirmPassword')}
              className={`w-full bg-background border ${errors.confirmPassword ? 'border-danger' : 'border-border focus:border-accent'} rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-accent/20`}
              placeholder="••••••••"
            />
            {errors.confirmPassword && <p className="text-xs text-danger mt-1">{errors.confirmPassword.message}</p>}
          </div>

          <Button type="submit" variant="primary" disabled={isLoading} className="flex items-center gap-2">
            {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> Changing...</> : 'Change Password'}
          </Button>
        </form>
      </div>
    </div>
  );
}
