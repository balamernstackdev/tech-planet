import { X, Heart, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { Product } from '../../types/product';
import { Button } from '../ui/Button';
import { QuantitySelector } from './QuantitySelector';
import { useWishlist } from '../../store/WishlistContext';
import { useAddCartItem } from '../../hooks/useCart';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';

interface QuickViewModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem: toggleWishlist, isWishlisted } = useWishlist();
  const { mutate: addToCart, isPending: isAdding } = useAddCartItem();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  // Reset state when opened
  useEffect(() => {
    if (isOpen) setQuantity(1);
  }, [isOpen]);

  if (!isOpen) return null;

  const currentPrice = product.price;
  const currentMrp = product.mrp;
  const currentStock = product.stock;
  const inStock = product.inStock && currentStock > 0;

  const handleAddToCart = () => {
    if (!inStock) return;
    addToCart(
      { productId: product.id, quantity },
      {
        onSuccess: () => {
          toast.success('Added to cart');
          onClose();
        },
        onError: () => {
          toast.error('Failed to add to cart. Please try again.');
        }
      }
    );
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.info('Please log in to save items to your wishlist');
      onClose();
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    toggleWishlist(product.id);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`quick-view-title-${product.id}`}
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-background rounded-lg shadow-xl flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 p-2 bg-background/90 backdrop-blur-sm text-foreground hover:bg-secondary rounded-full shadow-md transition-colors border border-border/50"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image Section */}
        <div className="w-full md:w-1/2 p-6 md:p-10 bg-secondary/20 flex items-center justify-center">
          <img 
            src={product.image} 
            alt={product.name} 
            className="max-h-[300px] md:max-h-[500px] object-contain mix-blend-multiply"
          />
        </div>

        {/* Details Section */}
        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col">
          <span className="text-sm font-semibold text-accent uppercase tracking-wider mb-2">
            {product.brand}
          </span>
          <h2 id={`quick-view-title-${product.id}`} className="text-2xl font-bold text-foreground mb-4">
            {product.name}
          </h2>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1">
              <Star className="w-5 h-5 fill-warning text-warning" />
              <span className="font-medium">{product.rating}</span>
            </div>
            <span className="text-muted text-sm border-l border-border pl-4">
              {product.reviewCount} reviews
            </span>
          </div>

          <div className="flex items-end gap-3 mb-6">
            <span className="text-3xl font-bold text-foreground">
              ₹{currentPrice.toLocaleString('en-IN')}
            </span>
            {currentMrp > currentPrice && (
              <span className="text-lg text-muted line-through mb-1">
                ₹{currentMrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div className="flex-1">
            <div className="prose prose-sm dark:prose-invert mb-6 line-clamp-3 text-muted">
              {product.shortDescription || product.description}
            </div>

            {/* Quick Highlights */}
            {product.highlights && product.highlights.length > 0 && (
              <ul className="list-disc list-inside text-sm text-muted mb-6 space-y-1">
                {product.highlights.slice(0, 3).map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-4 pt-6 border-t border-border mt-auto">
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${inStock ? 'text-success' : 'text-danger'}`}>
                {inStock ? (currentStock <= 5 ? `Only ${currentStock} left in stock` : 'In Stock') : 'Out of Stock'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              {inStock && (
                <div className="w-full sm:w-32 flex-shrink-0">
                  <QuantitySelector
                    quantity={quantity}
                    onChange={setQuantity}
                    max={currentStock}
                  />
                </div>
              )}
              
              <div className="flex flex-1 gap-4">
                <Button 
                  variant="primary" 
                  className="flex-1"
                  disabled={!inStock || isAdding}
                  onClick={handleAddToCart}
                >
                  {isAdding ? 'Adding...' : (inStock ? 'Add to Cart' : 'Out of Stock')}
                </Button>
                
                <button
                  onClick={handleWishlist}
                  className="p-3 border border-border rounded-md hover:bg-secondary hover:text-danger transition-colors flex-shrink-0"
                  aria-label={isWishlisted(product.id) ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart className={`w-5 h-5 ${isWishlisted(product.id) ? 'fill-danger text-danger' : 'text-muted'}`} />
                </button>
              </div>
            </div>

            <Link 
              to={`/product/${product.slug}`}
              className="block text-center text-sm font-medium text-accent hover:underline pt-2"
              onClick={onClose}
            >
              View Full Details & Variants →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
