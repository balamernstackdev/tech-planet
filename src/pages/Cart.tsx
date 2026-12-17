import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useCart } from '../store/CartContext';
import { CartItem } from '../components/cart/CartItem';
import { CartSummary } from '../components/cart/CartSummary';
import { CouponBox } from '../components/cart/CouponBox';
import { ShippingProgress } from '../components/cart/ShippingProgress';
import { EmptyCart } from '../components/cart/EmptyCart';
import { 
  calculateSubtotal, 
  calculateMrpTotal, 
  calculateProductDiscount, 
  calculateCouponDiscount, 
  calculateShipping, 
  calculateTax, 
  calculateGrandTotal, 
  calculateSavings 
} from '../utils/pricing';
import { formatCurrency } from '../utils/currency';
import { toast } from 'sonner';
import { ProductCard } from '../components/ui/ProductCard';
import { products as mockProducts } from '../mocks/products';

export function Cart() {
  const { items, updateQuantity, removeItem, appliedCoupon, applyCoupon, removeCoupon, cartCount } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-12 min-h-[60vh]">
        <EmptyCart />
      </div>
    );
  }

  // Calculations
  const subtotal = calculateSubtotal(items);
  const mrpTotal = calculateMrpTotal(items);
  const productDiscount = calculateProductDiscount(items);
  const couponDiscount = calculateCouponDiscount(subtotal, appliedCoupon);
  const shipping = calculateShipping(subtotal);
  const tax = calculateTax(subtotal, couponDiscount);
  const grandTotal = calculateGrandTotal(subtotal, couponDiscount, shipping, tax);
  const savings = calculateSavings(mrpTotal, grandTotal);

  const handleCheckoutValidation = () => {
    // Validate stock for all items
    const outOfStockItems = items.filter(item => item.stock === 0);
    const insufficientStockItems = items.filter(item => item.quantity > item.stock && item.stock > 0);
    
    if (outOfStockItems.length > 0) {
      toast.error(`Please remove ${outOfStockItems[0].productName} as it is out of stock.`);
      return;
    }
    
    if (insufficientStockItems.length > 0) {
      toast.error(`Not enough stock for ${insufficientStockItems[0].productName}. Only ${insufficientStockItems[0].stock} available.`);
      return;
    }

    // Proceed to checkout
    navigate('/checkout');
  };

  const recommendedProducts = mockProducts.slice(0, 4);

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 lg:py-12 pb-32 md:pb-24">
      <div className="flex items-center gap-2 mb-8">
        <Link to="/products" className="text-muted hover:text-foreground transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Shopping Cart</h1>
        <span className="text-muted bg-secondary/50 px-2.5 py-0.5 rounded-full text-sm font-medium ml-2">
          {cartCount} Items
        </span>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* Main Cart Area */}
        <div className="w-full lg:w-[65%] flex flex-col gap-8">
          <div className="bg-background rounded-xl">
            <div className="hidden sm:grid grid-cols-[1fr_auto_auto] gap-4 pb-4 border-b border-border text-sm font-medium text-muted">
              <div>Product Details</div>
              <div className="w-32 text-center">Quantity</div>
              <div className="w-32 text-right">Price</div>
            </div>
            
            <div className="flex flex-col">
              {items.map(item => (
                <CartItem 
                  key={item.id} 
                  item={item} 
                  onUpdateQuantity={updateQuantity} 
                  onRemove={removeItem} 
                />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Summary Area - STICKY */}
        <div className="w-full lg:w-[35%] flex flex-col gap-6 lg:sticky lg:top-28 h-fit">
          <ShippingProgress subtotal={subtotal} />
          <CouponBox 
            appliedCoupon={appliedCoupon} 
            onApply={applyCoupon} 
            onRemove={removeCoupon} 
          />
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
            onCheckout={handleCheckoutValidation}
          />
        </div>
      </div>

      {/* Recommendations */}
      <div className="mt-24 border-t border-border/50 pt-16">
        <h2 className="text-2xl font-bold text-foreground mb-8">You May Also Like</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {recommendedProducts.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>

      {/* Mobile Sticky Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-background border-t border-border p-4 z-40 shadow-[0_-8px_16px_-4px_rgba(0,0,0,0.1)]">
        <div className="flex items-center justify-between gap-4 max-w-lg mx-auto">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Total</span>
            <span className="text-xl font-bold text-foreground leading-none">{formatCurrency(grandTotal)}</span>
          </div>
          <div className="flex-1 max-w-[200px]">
            <button 
              onClick={handleCheckoutValidation}
              className="w-full h-12 bg-accent hover:bg-accent/90 text-white rounded-lg font-bold transition-colors shadow-lg shadow-accent/20"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
