import { useState } from 'react';
import { CreditCard, X, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import type { PaymentSession, PaymentStatus } from '../../services/paymentService';
import { formatCurrency } from '../../utils/currency';

interface MockGatewayDialogProps {
  isOpen: boolean;
  session: PaymentSession | null;
  onClose: () => void;
  onComplete: (status: PaymentStatus) => void;
}

export function MockGatewayDialog({ isOpen, session, onClose, onComplete }: MockGatewayDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !session) return null;

  const handleSimulate = async (status: PaymentStatus) => {
    setIsProcessing(true);
    // Simulate slight network delay of gateway process
    await new Promise(r => setTimeout(r, 600));
    setIsProcessing(false);
    onComplete(status);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-background rounded-2xl shadow-2xl overflow-hidden border border-border">
        {/* Header */}
        <div className="bg-secondary/10 px-6 py-4 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-2 text-foreground font-bold">
            <ShieldCheck className="h-5 w-5 text-success" />
            <span>Mock Payment Gateway</span>
          </div>
          <button 
            onClick={onClose}
            disabled={isProcessing}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-foreground">Complete Payment</h3>
            <p className="text-muted-foreground text-sm">
              You are in test mode. No real money will be charged.
            </p>
          </div>

          <div className="bg-secondary/5 rounded-xl p-4 border border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-accent/10 rounded-full flex items-center justify-center text-accent">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Amount to Pay</p>
                <p className="text-lg font-black text-foreground">{formatCurrency(session.amount)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Order ID</p>
              <p className="text-sm font-medium text-foreground">{session.orderId}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <Button 
              variant="primary" 
              className="w-full relative" 
              onClick={() => handleSimulate('SUCCESS')}
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Simulate Success'}
            </Button>
            
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="w-full border-danger/30 text-danger hover:bg-danger/5" 
                onClick={() => handleSimulate('FAILED')}
                disabled={isProcessing}
              >
                Simulate Failure
              </Button>
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={() => handleSimulate('CANCELLED')}
                disabled={isProcessing}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
