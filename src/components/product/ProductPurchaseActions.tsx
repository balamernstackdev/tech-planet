import { ShoppingCart } from 'lucide-react';
import { Button } from '../ui/Button';

interface ProductPurchaseActionsProps {
  onAddToCart: () => void;
  onBuyNow: () => void;
  isOutOfStock: boolean;
  className?: string;
  isMobileSticky?: boolean;
}

export function ProductPurchaseActions({ 
  onAddToCart, 
  onBuyNow, 
  isOutOfStock, 
  className = '',
  isMobileSticky = false
}: ProductPurchaseActionsProps) {
  
  if (isOutOfStock) {
    return (
      <div className={`flex w-full ${className}`}>
        <Button variant="outline" className="w-full h-12" onClick={() => alert('You will be notified when this is back in stock.')}>
          Notify Me When Available
        </Button>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 w-full ${className}`}>
      <Button 
        variant="outline" 
        className={`flex-1 h-12 flex items-center justify-center gap-2 ${isMobileSticky ? 'hidden sm:flex' : ''}`} 
        onClick={onAddToCart}
      >
        <ShoppingCart className="h-5 w-5" />
        Add to Cart
      </Button>
      <Button 
        variant="primary" 
        className="flex-1 h-12 flex items-center justify-center gap-2" 
        onClick={onBuyNow}
      >
        {isMobileSticky ? <><ShoppingCart className="h-4 w-4 sm:hidden" /> Buy Now</> : 'Buy Now'}
      </Button>
    </div>
  );
}
