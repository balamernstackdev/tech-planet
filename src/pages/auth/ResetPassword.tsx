import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Eye, EyeOff, Lock, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PasswordStrength } from '../../components/auth/PasswordStrength';
import { authService } from '../../services/authService';

const resetSchema = z.object({
  password: z.string()
    .min(8, 'Password must contain at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ResetFormValues = z.infer<typeof resetSchema>;

export function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' }
  });

  const passwordValue = watch('password');

  const onSubmit = async (data: ResetFormValues) => {
    if (!token) {
      setError('Invalid or missing reset token.');
      return;
    }

    try {
      setError('');
      setIsLoading(true);
      await authService.resetPassword(token, data.password);
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Unable to reset password. The link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token && !isSuccess) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <h2 className="text-2xl font-bold text-danger mb-4">Invalid Reset Link</h2>
        <p className="text-muted-foreground mb-6 max-w-md">The password reset link is invalid or missing the required token.</p>
        <Link to="/forgot-password">
          <Button variant="primary">Request New Link</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-secondary/10 border border-border rounded-xl p-8">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-accent/10 text-accent rounded-full flex items-center justify-center">
            {isSuccess ? <CheckCircle2 className="h-8 w-8 text-success" /> : <Lock className="h-8 w-8" />}
          </div>
        </div>
        
        {isSuccess ? (
          <div className="text-center space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Password Updated!</h2>
              <p className="text-muted-foreground text-sm">
                Your password has been changed successfully. You can now sign in with your new password.
              </p>
            </div>
            
            <Link to="/login" className="block w-full">
              <Button variant="primary" className="w-full">
                Login Now
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-foreground mb-2">Create New Password</h2>
              <p className="text-muted-foreground text-sm">
                Your new password must be different from previous used passwords.
              </p>
            </div>

            {error && (
              <div className="bg-danger/10 border border-danger/20 text-danger p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    className={`w-full bg-background border ${errors.password ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-md px-4 py-2.5 pr-10 outline-none focus:ring-2 transition-all`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <PasswordStrength password={passwordValue} />
                {errors.password && <p className="text-xs text-danger mt-1.5">{errors.password.message}</p>}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...register('confirmPassword')}
                    className={`w-full bg-background border ${errors.confirmPassword ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-md px-4 py-2.5 pr-10 outline-none focus:ring-2 transition-all`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-xs text-danger mt-1.5">{errors.confirmPassword.message}</p>}
              </div>

              <Button type="submit" variant="primary" className="w-full py-2.5 mt-2" disabled={isLoading}>
                {isLoading ? 'Updating...' : 'Reset Password'}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
