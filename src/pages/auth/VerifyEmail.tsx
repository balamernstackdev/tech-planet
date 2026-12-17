import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { useAuth } from '../../auth/AuthContext';

export function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState('');
  
  const [cooldown, setCooldown] = useState(30);
  const [isResending, setIsResending] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If there's a token, attempt verification
    if (token) {
      const verify = async () => {
        setIsVerifying(true);
        try {
          await authService.verifyEmail(token);
          setIsVerified(true);
        } catch (err: any) {
          setError(err.message || 'Verification failed. Link may be invalid or expired.');
        } finally {
          setIsVerifying(false);
        }
      };
      verify();
    }
  }, [token]);

  useEffect(() => {
    let timer: any;
    if (cooldown > 0) {
      timer = setTimeout(() => setCooldown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0) return;
    
    try {
      setIsResending(true);
      await authService.resendVerification();
      setCooldown(60); // 60s cooldown
    } catch (err: any) {
      // Mock error handling
      alert('Failed to resend email: ' + err.message);
    } finally {
      setIsResending(false);
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="h-10 w-10 border-4 border-accent border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-lg font-medium text-foreground">Verifying your email...</p>
      </div>
    );
  }

  if (isVerified) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-secondary/10 border border-border rounded-xl p-8 text-center space-y-6">
          <div className="flex justify-center">
            <CheckCircle2 className="h-16 w-16 text-success" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Email Verified!</h2>
            <p className="text-muted-foreground text-sm">
              Thank you for verifying your email address. Your account is now fully active.
            </p>
          </div>
          <Link to="/account" className="block w-full">
            <Button variant="primary" className="w-full">
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-secondary/10 border border-border rounded-xl p-8 text-center space-y-6">
          <div className="flex justify-center">
            <AlertCircle className="h-16 w-16 text-danger" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Verification Failed</h2>
            <p className="text-muted-foreground text-sm mb-4">
              {error}
            </p>
            <p className="text-xs text-muted">
              You can request a new verification link below.
            </p>
          </div>
          <Button variant="outline" className="w-full" onClick={handleResend} disabled={isResending || cooldown > 0}>
            {isResending ? 'Sending...' : cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend Verification Email'}
          </Button>
        </div>
      </div>
    );
  }

  // Default state: Prompt to check email (e.g. redirected here right after registration)
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-secondary/10 border border-border rounded-xl p-8 text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-16 w-16 bg-accent/10 text-accent rounded-full flex items-center justify-center">
            <Mail className="h-8 w-8" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Verify Your Email</h2>
          <p className="text-muted-foreground text-sm mb-2">
            We've sent a verification link to:
          </p>
          <p className="font-medium text-foreground mb-6">
            {user?.email || 'your email address'}
          </p>
          <p className="text-xs text-muted-foreground mb-6">
            Please check your inbox and click the link to activate your account.
          </p>
        </div>
        
        <div className="space-y-3">
          <Button 
            variant="primary" 
            className="w-full" 
            onClick={handleResend}
            disabled={isResending || cooldown > 0}
          >
            {isResending ? 'Sending...' : cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend Verification Email'}
          </Button>
          
          <Button variant="outline" className="w-full" onClick={() => navigate('/login')}>
            Already verified? Login
          </Button>
        </div>
      </div>
    </div>
  );
}
