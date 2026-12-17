import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Eye, EyeOff, Laptop } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PasswordStrength } from '../../components/auth/PasswordStrength';
import { authService } from '../../services/authService';
import { useAuth } from '../../auth/AuthContext';

const phoneRegex = /^[6-9]\d{9}$/; // 10-digit Indian mobile number

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  phone: z.string().regex(phoneRegex, 'Please enter a valid 10-digit Indian mobile number'),
  password: z.string()
    .min(8, 'Password must contain at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
  agreeTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the terms and conditions' })
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' }
  });

  const passwordValue = watch('password');

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      setError('');
      setIsLoading(true);
      await authService.register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        password: data.password
      });
      // Auto-login after registration
      await login(data.email, data.password);
      navigate('/account');
    } catch (err: any) {
      if (err.status === 409) {
        setError('An account with this email already exists. Please sign in instead.');
      } else {
        setError(err.message || 'Unable to register. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex">
      {/* Visual Side (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-secondary/30 relative overflow-hidden flex-col items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent"></div>
        <div className="relative z-10 text-center max-w-md">
          <Laptop className="h-16 w-16 text-accent mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-foreground mb-4">Join the Tech Revolution</h2>
          <p className="text-lg text-muted-foreground">
            Create an account to unlock exclusive deals, early access to new products, and a personalized experience.
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:text-left">
            <h1 className="text-3xl font-bold text-foreground">Create Account</h1>
            <p className="text-muted-foreground mt-2">Enter your details to get started</p>
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger p-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-foreground mb-1">First Name</label>
                <input
                  id="firstName"
                  type="text"
                  {...register('firstName')}
                  className={`w-full bg-background border ${errors.firstName ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-md px-4 py-2.5 outline-none focus:ring-2 transition-all`}
                  placeholder="John"
                />
                {errors.firstName && <p className="text-xs text-danger mt-1.5">{errors.firstName.message}</p>}
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-foreground mb-1">Last Name</label>
                <input
                  id="lastName"
                  type="text"
                  {...register('lastName')}
                  className={`w-full bg-background border ${errors.lastName ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-md px-4 py-2.5 outline-none focus:ring-2 transition-all`}
                  placeholder="Doe"
                />
                {errors.lastName && <p className="text-xs text-danger mt-1.5">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">Email</label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className={`w-full bg-background border ${errors.email ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-md px-4 py-2.5 outline-none focus:ring-2 transition-all`}
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-xs text-danger mt-1.5">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1">Phone Number</label>
              <input
                id="phone"
                type="tel"
                {...register('phone')}
                className={`w-full bg-background border ${errors.phone ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-md px-4 py-2.5 outline-none focus:ring-2 transition-all`}
                placeholder="9876543210"
                maxLength={10}
              />
              {errors.phone && <p className="text-xs text-danger mt-1.5">{errors.phone.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className={`w-full bg-background border ${errors.password ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-md px-4 py-2.5 pr-10 outline-none focus:ring-2 transition-all`}
                  placeholder="••••••••••••"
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
                  placeholder="••••••••••••"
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

            <div className="pt-2">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('agreeTerms')}
                  className="rounded border-border text-accent focus:ring-accent mt-1"
                />
                <span className="text-sm text-muted-foreground">
                  I agree to the <a href="#" className="text-accent hover:underline">Terms of Service</a> and <a href="#" className="text-accent hover:underline">Privacy Policy</a>
                </span>
              </label>
              {errors.agreeTerms && <p className="text-xs text-danger mt-1.5">{errors.agreeTerms.message}</p>}
            </div>

            <Button type="submit" variant="primary" className="w-full py-2.5 mt-2" disabled={isLoading}>
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link to="/login" className="font-medium text-accent hover:underline">
              Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
