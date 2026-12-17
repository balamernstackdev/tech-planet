import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPassword() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordValues) => {
    try {
      setError('');
      setIsLoading(true);
      await authService.forgotPassword(data.email);
      setIsSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Unable to process request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-secondary/10 border border-border rounded-xl p-8">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-accent/10 text-accent rounded-full flex items-center justify-center">
            <KeyRound className="h-8 w-8" />
          </div>
        </div>
        
        {isSubmitted ? (
          <div className="text-center space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-success" />
                Reset Link Sent
              </h2>
              <p className="text-muted-foreground text-sm">
                If an account exists for that email, we have sent password reset instructions. Please check your inbox.
              </p>
            </div>
            
            <Link to="/login" className="block w-full">
              <Button variant="outline" className="w-full">
                Return to Login
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-foreground mb-2">Forgot Password?</h2>
              <p className="text-muted-foreground text-sm">
                Enter your email address and we'll send you instructions to reset your password.
              </p>
            </div>

            {error && (
              <div className="bg-danger/10 border border-danger/20 text-danger p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                />
                {errors.email && <p className="text-xs text-danger mt-1.5">{errors.email.message}</p>}
              </div>

              <Button type="submit" variant="primary" className="w-full py-2.5" disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>

            <div className="text-center">
              <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="h-4 w-4" /> Back to Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
