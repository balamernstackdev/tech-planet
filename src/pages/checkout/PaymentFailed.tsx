import { useNavigate } from 'react-router-dom';
import { XCircle, RefreshCcw, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function PaymentFailed() {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-danger/10 text-danger mb-6 border-4 border-danger/20">
        <XCircle className="h-12 w-12" />
      </div>
      
      <h1 className="text-3xl font-black text-foreground mb-4">Payment Failed</h1>
      
      <p className="text-lg text-muted-foreground mb-8">
        We're sorry, but your payment could not be processed. This could be due to a network issue, 
        insufficient funds, or a declined transaction by your bank.
      </p>

      <div className="bg-secondary/10 rounded-2xl p-6 border border-border mb-8 text-left">
        <h3 className="font-bold text-foreground mb-3">What happens next?</h3>
        <ul className="space-y-3 text-sm text-muted-foreground list-disc pl-5 marker:text-danger">
          <li><strong>Your cart is safe:</strong> All items in your cart have been preserved.</li>
          <li><strong>No money was deducted:</strong> If you received a deduction message from your bank, the amount will be auto-refunded within 3-5 business days.</li>
          <li><strong>Try another method:</strong> You can attempt the payment again using a different card or UPI.</li>
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button 
          variant="primary" 
          size="lg" 
          onClick={() => navigate('/checkout')}
          className="w-full sm:w-auto flex items-center justify-center gap-2"
        >
          <RefreshCcw className="h-5 w-5" /> Try Payment Again
        </Button>
        <Button 
          variant="outline" 
          size="lg"
          onClick={() => navigate('/cart')}
          className="w-full sm:w-auto flex items-center justify-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" /> Return to Cart
        </Button>
      </div>
    </div>
  );
}
