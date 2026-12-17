import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag } from 'lucide-react';
import { useCart } from '../../store/CartContext';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';
import { Button } from '../ui/Button';
import { 
  calculateSubtotal, 
  calculateMrpTotal, 
  calculateProductDiscount, 
  calculateCouponDiscount, 
  calculateShipping, 
  calculateTax, 
  calculateGrandTotal, 
  calculateSavings 
} from '../../utils/pricing';
import { formatCurrency } from '../../utils/currency';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, appliedCoupon, cartCount } = useCart();
  const navigate = useNavigate();

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Calculations
  const subtotal = calculateSubtotal(items);
  const mrpTotal = calculateMrpTotal(items);
  const productDiscount = calculateProductDiscount(items);
  const couponDiscount = calculateCouponDiscount(subtotal, appliedCoupon);
  const shipping = calculateShipping(subtotal);
  const tax = calculateTax(subtotal, couponDiscount);
  const grandTotal = calculateGrandTotal(subtotal, couponDiscount, shipping, tax);
  const savings = calculateSavings(mrpTotal, grandTotal);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  const handleViewCart = () => {
    onClose();
    navigate('/cart');
  };

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[450px] bg-background shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-border/50 bg-background sticky top-0 z-10">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-accent" />
            Your Cart <span className="text-muted-foreground text-sm font-medium bg-secondary px-2 py-0.5 rounded-full">{cartCount} Items</span>
          </h2>
          <button 
            onClick={onClose}
            className="p-2 -mr-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-full transition-colors"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="h-16 w-16 bg-secondary/50 rounded-full flex items-center justify-center mb-4">
              <ShoppingBag className="h-8 w-8 text-muted" />
            </div>
            <p className="font-medium text-foreground mb-2">Your cart is empty</p>
            <p className="text-sm text-muted-foreground mb-6">Looks like you haven't added anything yet.</p>
            <Button onClick={onClose} variant="outline">Continue Shopping</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6">
              <div className="flex flex-col gap-2">
                {items.map(item => (
                  <CartItem 
                    key={item.id} 
                    item={item} 
                    onUpdateQuantity={updateQuantity} 
                    onRemove={removeItem}
                    isCompact={true}
                  />
                ))}
              </div>
            </div>

            <div className="border-t border-border/50 p-4 sm:p-6 bg-background sticky bottom-0 z-10 shadow-[0_-8px_20px_-4px_rgba(0,0,0,0.05)]">
              <CartSummary 
                subtotal={subtotal}
                productDiscount={productDiscount}
                couponDiscount={couponDiscount}
                shipping={shipping}
                tax={tax}
                grandTotal={grandTotal}
                savings={savings}
                itemCount={cartCount}
                appliedCoupon={appliedCoupon}
                isDrawer={true}
              />
              
              <div className="flex flex-col gap-3 mt-4">
                <Button variant="primary" className="w-full py-6 text-base font-bold shadow-lg shadow-accent/20" onClick={handleCheckout}>
                  Checkout • {formatCurrency(grandTotal)}
                </Button>
                <Button variant="outline" className="w-full font-semibold border-border/60 hover:bg-secondary/50" onClick={handleViewCart}>
                  View Full Cart
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
