import { X, Star, ShoppingCart } from 'lucide-react';
import type { Product } from '../../types/product';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';

interface QuickViewProps {
  product: Product;
  onClose: () => void;
}

export function QuickView({ product, onClose }: QuickViewProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div 
        className="relative w-full max-w-4xl bg-background rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-background/80 hover:bg-muted rounded-full transition-colors"
        >
          <X className="h-5 w-5 text-foreground" />
        </button>

        {/* Image Section */}
        <div className="w-full md:w-1/2 bg-secondary/30 p-8 flex items-center justify-center min-h-[300px]">
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-contain max-h-[400px]"
          />
        </div>

        {/* Content Section */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col">
          <div className="text-sm text-accent font-medium mb-2 uppercase tracking-wider">{product.brand}</div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">{product.name}</h2>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1">
              <Star className="h-5 w-5 fill-warning text-warning" />
              <span className="font-bold">{product.rating}</span>
            </div>
            <span className="text-muted">({product.reviews} reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-foreground">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.mrp > product.price && (
              <span className="text-lg text-muted line-through">
                ₹{product.mrp.toLocaleString("en-IN")}
              </span>
            )}
            {product.discount > 0 && (
              <span className="text-sm font-bold text-danger">
                {product.discount}% OFF
              </span>
            )}
          </div>

          <div className="space-y-4 flex-1">
            <h3 className="font-medium text-foreground">Key Specifications:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {product.processor && <li>• Processor: {product.processor}</li>}
              {product.ram && <li>• RAM: {product.ram}</li>}
              {product.storage && <li>• Storage: {product.storage}</li>}
              {product.gpu && product.gpu !== 'Integrated' && <li>• Graphics: {product.gpu}</li>}
              {product.displaySize && <li>• Display: {product.displaySize} {product.refreshRate && `(${product.refreshRate})`}</li>}
            </ul>
          </div>

          <div className="mt-8 flex gap-4">
            <Button variant="primary" className="flex-1 flex items-center justify-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Add to Cart
            </Button>
            <Link to={`/product/${product.slug}`} className="flex-1">
              <Button variant="outline" className="w-full h-full" onClick={onClose}>
                Full Details
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
