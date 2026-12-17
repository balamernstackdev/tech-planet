import { useState } from 'react';
import { Star, Heart, MapPin, Truck, ShieldCheck, RefreshCw } from 'lucide-react';
import type { Product, ProductVariant } from '../../types/product';
import { PriceDisplay } from './PriceDisplay';
import { ProductVariants } from './ProductVariants';
import { QuantitySelector } from './QuantitySelector';
import { Button } from '../ui/Button';
import { EMIModal } from './EMIModal';
import { ProductPurchaseActions } from './ProductPurchaseActions';
import { useCart } from '../../store/CartContext';
import { useWishlist } from '../../store/WishlistContext';
import { formatCurrency } from '../../utils/currency';
import { ProductOffers } from './ProductOffers';

interface ProductInfoProps {
  product: Product;
  selectedVariant: ProductVariant | null;
  onVariantSelect: (v: ProductVariant) => void;
  quantity: number;
  onQuantityChange: (q: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  pincode: string;
  onPincodeChange: (p: string) => void;
  pincodeStatus: 'idle' | 'valid' | 'invalid';
  onPincodeCheck: () => void;
  currentPrice: number;
  currentMrp: number;
  currentStock: number;
  currentSku: string;
  discount: number;
}

export function ProductInfo({ 
  product, 
  selectedVariant, 
  onVariantSelect, 
  quantity, 
  onQuantityChange,
  pincode,
  onPincodeChange,
  pincodeStatus,
  onPincodeCheck,
  currentPrice,
  currentMrp,
  currentStock,
  currentSku,
  discount
}: ProductInfoProps) {
  const [isEmiModalOpen, setIsEmiModalOpen] = useState(false);
  const { addItem: addToCart } = useCart();
  const { toggleItem: toggleWishlist, isWishlisted: checkWishlist } = useWishlist();

  // Override the props logic for wishlist with actual context
  const actuallyWishlisted = checkWishlist(product.id);

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      variantId: selectedVariant?.id,
      quantity: quantity
    });
    // Normally dispatch a toast here
    // alert(`Added ${quantity} of ${product.name} to cart.`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    // Buy Now navigates to checkout directly (mocked in ProductPurchaseActions/Cart logic typically, but we do it manually or via callback if passed)
    alert(`Proceeding to checkout with ${product.name}`);
  };

  return (
    <div className="flex flex-col gap-6 w-full lg:max-w-xl">
      {/* Badges */}
      {product.badges && product.badges.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {product.badges.map((badge, idx) => (
            <span key={idx} className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-sm ${
              badge.type === 'best-seller' ? 'bg-warning text-warning-foreground' : 
              badge.type === 'new' ? 'bg-accent text-white' : 
              badge.type === 'sale' ? 'bg-danger text-white' : 
              'bg-secondary text-foreground'
            }`}>
              {badge.label}
            </span>
          ))}
        </div>
      )}

      {/* Brand and Title */}
      <div>
        <a href={`/products?brand=${typeof product.brand === 'string' ? product.brand.toLowerCase().replace(/\s+/g, '-') : (product.brand as any)?.slug || ''}`} className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity mb-2">
          <div className="text-sm font-bold text-accent uppercase tracking-wider">{typeof product.brand === 'string' ? product.brand : (product.brand as any)?.name || 'BRAND'}</div>
        </a>
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-4 leading-tight">{product.name}</h1>
        
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <a href="#reviews" className="flex items-center gap-1 hover:opacity-80 transition-opacity">
            <Star className="h-5 w-5 fill-warning text-warning" />
            <span className="font-bold text-foreground">{(product.rating || 0).toFixed(1)}</span>
            <span className="text-muted hover:underline">({product.reviewCount || 0} Reviews)</span>
          </a>
          <span className="text-muted border-l border-border pl-4">SKU: {currentSku}</span>
        </div>
      </div>

      {/* Price */}
      <PriceDisplay price={currentPrice} mrp={currentMrp} discount={discount} size="lg" />

      {/* EMI */}
      <div 
        className="text-sm text-foreground/80 font-medium bg-secondary/30 py-2 px-3 rounded border border-border/50 inline-block cursor-pointer hover:bg-secondary/50 transition-colors self-start"
        onClick={() => setIsEmiModalOpen(true)}
      >
        Starting from {formatCurrency(Math.floor((currentPrice * 1.03) / 3))}/month • <span className="text-accent hover:underline">View EMI options</span>
      </div>

      <hr className="border-border" />

      {/* Variants */}
      {product.variants && product.variants.length > 0 && (
        <ProductVariants
          variants={product.variants}
          selectedVariantId={selectedVariant?.id || ''}
          onVariantSelect={onVariantSelect}
        />
      )}

      {/* Stock Status */}
      <div className="flex items-center gap-2">
        {currentStock > 10 ? (
          <><div className="h-3 w-3 rounded-full bg-success"></div><span className="text-success font-medium">In Stock</span></>
        ) : currentStock > 0 ? (
          <><div className="h-3 w-3 rounded-full bg-warning"></div><span className="text-warning font-medium">Only {currentStock} left in stock</span></>
        ) : (
          <><div className="h-3 w-3 rounded-full bg-danger"></div><span className="text-danger font-medium">Out of Stock</span></>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {currentStock > 0 && (
          <QuantitySelector quantity={quantity} onChange={onQuantityChange} max={currentStock} />
        )}
        
        <div className="flex-1 flex gap-3 w-full">
          <ProductPurchaseActions 
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            isOutOfStock={currentStock === 0}
          />
        </div>

        <button 
          onClick={() => toggleWishlist(product.id)}
          className={`h-12 w-12 flex-shrink-0 flex items-center justify-center rounded-md border transition-colors ${
            actuallyWishlisted ? 'border-danger bg-danger/5 text-danger' : 'border-border bg-background text-muted hover:border-accent hover:text-accent'
          }`}
          aria-label="Add to Wishlist"
        >
          <Heart className={`h-6 w-6 ${actuallyWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <hr className="border-border" />

      {/* Delivery Info */}
      <div className="space-y-3">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <MapPin className="h-5 w-5 text-muted" /> Delivery Information
        </h3>
        <div className="flex gap-2 max-w-sm">
          <input 
            type="text" 
            value={pincode}
            onChange={e => onPincodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Enter Pincode"
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
          <Button variant="outline" onClick={onPincodeCheck}>Check</Button>
        </div>
        
        {pincodeStatus === 'invalid' && <p className="text-sm text-danger mt-1">Please enter a valid 6-digit pincode.</p>}
        {pincodeStatus === 'valid' && (
          <div className="text-sm space-y-1 mt-2">
            <p className="text-success font-medium flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Delivery available to {pincode}</p>
            <p className="text-muted">Estimated delivery: 2-4 days</p>
            <p className="text-muted">Free shipping on this order</p>
          </div>
        )}
      </div>

      <hr className="border-border" />

      {/* Offers */}
      {(product as any).offers && (
        <>
          <ProductOffers offers={(product as any).offers} />
          <hr className="border-border mt-6 mb-2" />
        </>
      )}

      {/* Highlights */}
      {product.highlights && product.highlights.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-foreground">Highlights</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-foreground">
            {product.highlights.map((highlight, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Trust Features */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 mt-2">
        <div className="flex flex-col items-center text-center gap-2 p-3 bg-secondary/20 rounded-lg">
          <ShieldCheck className="h-6 w-6 text-accent" />
          <span className="text-xs font-medium">Secure Payments</span>
        </div>
        <div className="flex flex-col items-center text-center gap-2 p-3 bg-secondary/20 rounded-lg">
          <Truck className="h-6 w-6 text-accent" />
          <span className="text-xs font-medium">Fast Delivery</span>
        </div>
        <div className="flex flex-col items-center text-center gap-2 p-3 bg-secondary/20 rounded-lg">
          <RefreshCw className="h-6 w-6 text-accent" />
          <span className="text-xs font-medium">7 Days Return</span>
        </div>
        <div className="flex flex-col items-center text-center gap-2 p-3 bg-secondary/20 rounded-lg">
          <Star className="h-6 w-6 text-accent" />
          <span className="text-xs font-medium">1 Year Warranty</span>
        </div>
      </div>

      {isEmiModalOpen && <EMIModal price={currentPrice} onClose={() => setIsEmiModalOpen(false)} />}
    </div>
  );
}

// Temporary CheckCircle icon since it's not exported from lucide above
function CheckCircle2({ className }: { className?: string }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
}
