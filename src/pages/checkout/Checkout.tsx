import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useCart } from '../../store/CartContext';
import { useCheckout, CheckoutProvider } from '../../store/CheckoutContext';
import { calculateSubtotal } from '../../utils/pricing';
import { checkoutService } from '../../services/checkoutService';

import { CheckoutStepper } from '../../components/checkout/CheckoutStepper';
import { ContactInformation } from '../../components/checkout/ContactInformation';
import { AddressSelector } from '../../components/checkout/AddressSelector';
import { DeliveryOptions } from '../../components/checkout/DeliveryOptions';
import { PincodeChecker } from '../../components/checkout/PincodeChecker';
import { OrderReview } from '../../components/checkout/OrderReview';
import { PaymentMethods } from '../../components/checkout/PaymentMethods';
import { CheckoutSummary } from '../../components/checkout/CheckoutSummary';
import { CheckoutFooterBar } from '../../components/checkout/CheckoutFooterBar';
import { MockGatewayDialog } from '../../components/checkout/MockGatewayDialog';
import { Button } from '../../components/ui/Button';
import { mockPaymentProvider } from '../../services/paymentService';
import type { PaymentSession, PaymentStatus } from '../../services/paymentService';
import { orderService } from '../../services/orderService';

function CheckoutContent() {
  const navigate = useNavigate();
  const { items, appliedCoupon, clearCart } = useCart();
  const { 
    currentStep, selectedAddressId, deliveryMethodId, paymentMethodId, 
    termsAccepted, setTermsAccepted, pincodeVerified, contactInfo,
    loyaltyPointsToRedeem
  } = useCheckout();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  
  // Payment Session & Dialog State
  const [paymentSession, setPaymentSession] = useState<PaymentSession | null>(null);
  const [isGatewayOpen, setIsGatewayOpen] = useState(false);

  // Calculate Total for the Mock Gateway
  const [deliveryCost, setDeliveryCost] = useState(0);
  const subtotal = calculateSubtotal(items);
  const isFreeStandard = subtotal >= 999;
  const discountAmount = appliedCoupon ? (appliedCoupon as any).discountAmount : 0;
  // Note: we can't accurately calculate loyalty discount frontend if we don't have the conversion rate available,
  // but we can pass the points to backend. For demo purposes we assume 10 points = 1 Rs if applied.
  const loyaltyDiscount = loyaltyPointsToRedeem ? (loyaltyPointsToRedeem / 100) * 10 : 0;
  
  const taxableAmount = Math.max(0, subtotal - discountAmount - loyaltyDiscount);
  const tax = Math.round(taxableAmount * 0.18);
  const total = taxableAmount + tax + deliveryCost;

  useEffect(() => {
    const fetchCost = async () => {
      if (deliveryMethodId) {
        const methods = await checkoutService.getDeliveryMethods();
        const method = methods.find(m => m.id === deliveryMethodId);
        if (method) setDeliveryCost((method.id === 'std' && isFreeStandard) ? 0 : method.price);
      }
    };
    fetchCost();
  }, [deliveryMethodId, isFreeStandard]);

  // Protect Checkout route logic (redirects if empty)
  useEffect(() => {
    if (items.length === 0 && !isProcessing) {
      navigate('/cart', { replace: true });
    }
  }, [items, navigate, isProcessing]);

  const handlePlaceOrder = async () => {
    if (isProcessing || isGatewayOpen) return; // Prevent double submission
    if (!contactInfo || !selectedAddressId || !deliveryMethodId || !paymentMethodId || !termsAccepted) {
      setError('Please complete all required steps and accept the terms.');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      // 1. Create order payload
      const orderPayload = {
        addressId: selectedAddressId,
        deliveryMethod: deliveryMethodId,
        couponCode: (appliedCoupon as any)?.code,
        loyaltyPoints: loyaltyPointsToRedeem,
        paymentMethod: paymentMethodId,
      };

      const idempotencyKey = crypto.randomUUID(); // Optional deduplication
      
      // 2. Create the PENDING_PAYMENT order on the backend
      const newOrder = await orderService.createOrder(orderPayload, idempotencyKey);

      // 3. Create the payment session
      const session = await mockPaymentProvider.createPaymentSession(newOrder.id);
      
      // Update session with the frontend-calculated amount for display purposes
      // Note: Real gateways would send back the amount calculated by the backend
      session.amount = total; 

      // 4. Open Gateway
      setPaymentSession(session);
      setIsGatewayOpen(true);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred while placing the order.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGatewayComplete = async (status: PaymentStatus) => {
    setIsGatewayOpen(false);
    
    if (!paymentSession) return;
    
    if (status === 'CANCELLED') {
      setError('Payment cancelled. Your cart has been preserved.');
      return;
    }
    
    if (status === 'FAILED') {
      navigate('/checkout/payment-failed', { replace: true });
      return;
    }

    // 5. Backend Verification (Simulated)
    try {
      setIsProcessing(true); // Show "Verifying..." state on main UI
      const verification = await mockPaymentProvider.verifyPayment(paymentSession.id);
      
      if (verification.status === 'SUCCESS') {
        // 6. Success -> Clear Cart -> Redirect
        clearCart();
        navigate(`/order-success/${paymentSession.orderId}`, { replace: true });
      } else {
        navigate('/checkout/payment-failed', { replace: true });
      }
    } catch (err: any) {
      setError('Payment verification failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'ADDRESS':
        return (
          <div className="space-y-6">
            <ContactInformation />
            
            <div className={`${!contactInfo ? 'opacity-50 pointer-events-none' : 'opacity-100 transition-opacity'}`}>
              <h2 className="text-xl font-bold text-foreground mb-6">Select Delivery Address</h2>
              <AddressSelector />
            </div>
          </div>
        );
      case 'DELIVERY':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-foreground">Delivery Options</h2>
            <PincodeChecker />
            {pincodeVerified ? (
              <DeliveryOptions />
            ) : (
              <p className="text-muted-foreground text-sm">Please verify your pincode to see available delivery options.</p>
            )}
          </div>
        );
      case 'REVIEW':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-foreground">Review Your Order</h2>
            <OrderReview />
          </div>
        );
      case 'PAYMENT':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-foreground">Select Payment Method</h2>
            <PaymentMethods />
            
            <div className="pt-6 border-t border-border">
              <label className="flex items-start gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-border text-accent focus:ring-accent"
                />
                <span className="text-sm text-muted-foreground">
                  I agree to the <a href="#" className="text-accent hover:underline">Terms & Conditions</a>, <a href="#" className="text-accent hover:underline">Privacy Policy</a>, and <a href="#" className="text-accent hover:underline">Return Policy</a>.
                </span>
              </label>
            </div>

            {error && (
              <div className="bg-danger/10 text-danger p-3 rounded-lg text-sm font-medium">
                {error}
              </div>
            )}

            <div className="pt-6 hidden sm:block">
              <Button 
                variant="primary" 
                size="lg" 
                className="w-full flex items-center justify-center gap-2"
                disabled={!termsAccepted || !paymentMethodId || isProcessing}
                onClick={handlePlaceOrder}
              >
                {isProcessing ? 'Processing Order...' : 'Place Order securely'} <ShieldCheck className="h-5 w-5" />
              </Button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 sm:mb-8">
      <h1 className="text-2xl sm:text-3xl font-black text-foreground mb-8">Secure Checkout</h1>
      
      <CheckoutStepper />

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-2/3">
          <div className="bg-background rounded-2xl shadow-sm border border-border p-6 sm:p-8">
            {renderStepContent()}
          </div>
        </div>
        <div className="w-full lg:w-1/3">
          <CheckoutSummary />
        </div>
      </div>

      <CheckoutFooterBar onPlaceOrder={handlePlaceOrder} isProcessing={isProcessing} />

      <MockGatewayDialog 
        isOpen={isGatewayOpen}
        session={paymentSession}
        onClose={() => handleGatewayComplete('CANCELLED')}
        onComplete={handleGatewayComplete}
      />
    </div>
  );
}

export function Checkout() {
  return (
    <CheckoutProvider>
      <CheckoutContent />
    </CheckoutProvider>
  );
}
