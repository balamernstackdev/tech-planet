import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Eye, EyeOff, Laptop } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../auth/AuthContext';


const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').min(8, 'Password must contain at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get redirect url from query params if exists
  const searchParams = new URLSearchParams(location.search);
  const redirect = searchParams.get('redirect') || '/account';

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false }
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      setError('');
      setIsLoading(true);
      const loggedInUser = await login(data.email, data.password);

      // Role-based redirect: admins → /admin, customers → /account
      const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF'];
      const isAdmin = loggedInUser && ADMIN_ROLES.includes(loggedInUser.role?.toUpperCase());

      if (isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        // Honour explicit redirect param for customer routes only
        const safeRedirect = redirect.startsWith('/account') ? redirect : '/account';
        navigate(safeRedirect, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Unable to sign in. Please check your details and try again.');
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
          <h2 className="text-4xl font-bold text-foreground mb-4">Power Your Performance</h2>
          <p className="text-lg text-muted-foreground">
            Sign in to access your saved items, track orders, and experience faster checkout.
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h1 className="text-3xl font-bold text-foreground">Welcome Back</h1>
            <p className="text-muted-foreground mt-2">Sign in to your account to continue</p>
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger p-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className={`w-full bg-background border ${errors.email ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} rounded-md px-4 py-2.5 outline-none focus:ring-2 transition-all`}
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <p id="email-error" className="text-xs text-danger mt-1.5">{errors.email.message}</p>
              )}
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
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="text-xs text-danger mt-1.5">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                  className="rounded border-border text-accent focus:ring-accent"
                />
                <span className="text-sm text-foreground">Remember me</span>
              </label>
              
              <Link to="/forgot-password" className="text-sm font-medium text-accent hover:underline">
                Forgot Password?
              </Link>
            </div>

            <Button type="submit" variant="primary" className="w-full py-2.5" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Login'}
            </Button>
          </form>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Don't have an account? </span>
            <Link to="/register" className="font-medium text-accent hover:underline">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
