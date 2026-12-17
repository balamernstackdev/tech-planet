import { Link } from 'react-router-dom';
import { Trash2, Heart } from 'lucide-react';
import type { CartItem as CartItemType } from '../../types/cart';
import { QuantitySelector } from '../product/QuantitySelector';
import { useWishlist } from '../../store/WishlistContext';
import { formatCurrency } from '../../utils/currency';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  isCompact?: boolean; // For drawer
}

export function CartItem({ item, onUpdateQuantity, onRemove, isCompact = false }: CartItemProps) {
  const { addItem: addToWishlist, isWishlisted } = useWishlist();
  
  const discount = item.mrp > item.price ? Math.floor(((item.mrp - item.price) / item.mrp) * 100) : 0;
  
  const handleSaveForLater = () => {
    addToWishlist(item.productId);
    onRemove(item.id);
    // Note: In a real app we'd dispatch a toast here
  };

  if (isCompact) {
    return (
      <div className="flex gap-4 py-4 border-b border-border/50 last:border-0 hover:bg-secondary/5 transition-colors p-2 rounded-xl">
        <Link to={`/product/${item.slug}`} className="block h-20 w-20 flex-shrink-0 bg-background rounded-lg p-2 border border-border/60">
          <img src={item.image || '/assets/images/fallback-product.png'} alt={item.productName} className="h-full w-full object-contain" />
        </Link>
        <div className="flex flex-col flex-1 min-w-0">
          <Link to={`/product/${item.slug}`} className="text-sm font-bold text-foreground truncate hover:text-accent transition-colors">
            {item.productName}
          </Link>
          
          {item.variantAttributes && (
            <div className="text-[10px] text-muted-foreground truncate mt-1 bg-secondary/30 w-fit px-1.5 py-0.5 rounded">
              {Object.values(item.variantAttributes).join(' / ')}
            </div>
          )}
          
          <div className="flex items-center gap-2 mt-2">
            <span className="font-bold text-foreground">{formatCurrency(item.price)}</span>
            {discount > 0 && (
              <span className="text-xs text-muted-foreground line-through">{formatCurrency(item.mrp)}</span>
            )}
          </div>
          
          <div className="flex items-center justify-between mt-auto pt-2">
            <div className="scale-75 origin-left">
              <QuantitySelector 
                quantity={item.quantity} 
                onChange={(q) => onUpdateQuantity(item.id, q)} 
                max={item.stock} 
              />
            </div>
            <button 
              onClick={() => onRemove(item.id)}
              className="text-muted hover:text-danger p-1 transition-colors"
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Full page version
  return (
    <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 py-6 border-b border-border/50 last:border-0 hover:bg-secondary/5 transition-colors p-2 rounded-xl group">
      <Link to={`/product/${item.slug}`} className="block h-24 w-24 sm:h-36 sm:w-36 flex-shrink-0 bg-background rounded-xl p-3 border border-border/60 shadow-sm group-hover:border-accent/40 transition-colors">
        <img src={item.image || '/assets/images/fallback-product.png'} alt={item.productName} className="h-full w-full object-contain" />
      </Link>
      
      <div className="flex flex-col flex-1">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-2 sm:gap-4 mb-2">
          <div>
            <div className="text-[10px] font-bold text-accent uppercase tracking-wider mb-1 bg-accent/10 w-fit px-2 py-0.5 rounded-full">{item.brand}</div>
            <Link to={`/product/${item.slug}`} className="text-base sm:text-lg font-bold text-foreground hover:text-accent transition-colors line-clamp-2 leading-tight mt-1">
              {item.productName}
            </Link>
            
            {item.variantAttributes && (
              <div className="text-sm text-muted mt-2 bg-secondary/30 w-fit px-2 py-1 rounded-md">
                {Object.values(item.variantAttributes).join(' / ')}
              </div>
            )}
            
            {item.stock > 0 && item.stock <= 5 && (
              <div className="text-xs font-semibold text-warning mt-3 flex items-center gap-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-warning opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-warning"></span>
                </span>
                Only {item.stock} left in stock
              </div>
            )}
            {item.stock === 0 && (
              <div className="text-xs font-bold text-danger mt-3">Out of Stock</div>
            )}
          </div>
          
          <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 mt-2 sm:mt-0">
            <span className="text-xl font-bold text-foreground">{formatCurrency(item.price)}</span>
            {discount > 0 && (
              <div className="flex items-center gap-2 sm:flex-col sm:items-end sm:gap-0 mt-1">
                <span className="text-sm text-muted-foreground line-through">{formatCurrency(item.mrp)}</span>
                <span className="text-xs font-bold text-success bg-success/10 px-2 py-0.5 rounded-sm mt-1">{discount}% OFF</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-wrap items-center justify-between gap-4 mt-auto pt-4 border-t border-border/30">
          <div className="flex items-center gap-4">
            <QuantitySelector 
              quantity={item.quantity} 
              onChange={(q) => onUpdateQuantity(item.id, q)} 
              max={item.stock} 
            />
            {item.quantity >= item.stock && item.stock > 0 && (
              <span className="text-xs font-medium text-warning hidden sm:inline-block">Max available quantity reached</span>
            )}
          </div>
          
          <div className="flex items-center gap-4 sm:gap-6">
            <button 
              onClick={handleSaveForLater}
              disabled={isWishlisted(item.productId)}
              className="flex items-center gap-1.5 text-sm font-medium text-muted hover:text-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed group/btn"
            >
              <Heart className={`h-4 w-4 ${isWishlisted(item.productId) ? 'fill-accent text-accent' : 'group-hover/btn:text-accent'}`} />
              <span className="hidden sm:inline-block">{isWishlisted(item.productId) ? 'Saved for Later' : 'Save for Later'}</span>
              <span className="sm:hidden">Save</span>
            </button>
            <div className="w-px h-4 bg-border"></div>
            <button 
              onClick={() => onRemove(item.id)}
              className="flex items-center gap-1.5 text-sm font-medium text-muted hover:text-danger transition-colors group/btn2"
            >
              <Trash2 className="h-4 w-4 group-hover/btn2:text-danger group-hover/btn2:scale-110 transition-transform" />
              <span className="hidden sm:inline-block">Remove</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
