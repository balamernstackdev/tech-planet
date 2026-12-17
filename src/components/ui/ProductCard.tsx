import { Heart, Star, Eye } from "lucide-react";
import type { Product } from "../../types/product";
import { Button } from "./Button";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../../store/WishlistContext";
import { QuickViewModal } from "../product/QuickViewModal";
import { formatCurrency } from "../../utils/currency";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  
  // Real Server State
  const { addItem: toggleWishlist, isWishlisted } = useWishlist();

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const currentPrice = (product as any).sellingPrice || product.price || 0;
  const currentMrp = product.mrp || 0;
  const discount = currentMrp > currentPrice ? Math.floor(((currentMrp - currentPrice) / currentMrp) * 100) : 0;

  const getImageUrl = (p: any) => {
    if (p.image) return p.image;
    if (p.images && p.images.length > 0) {
      return typeof p.images[0] === 'string' ? p.images[0] : p.images[0].url;
    }
    return null;
  };

  // Render Badges
  const renderBadge = () => {
    if (product.badges && product.badges.length > 0) {
      const b = product.badges[0];
      let bg = "bg-primary";
      if (b.type === 'sale') bg = "bg-danger";
      if (b.type === 'best-seller') bg = "bg-warning text-warning-foreground";
      if (b.type === 'limited-stock') bg = "bg-warning";
      return <span className={`absolute left-3 top-3 z-10 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs ${bg}`}>{b.label}</span>;
    }
    if (discount > 0) {
      return <span className="absolute left-3 top-3 z-10 rounded-full bg-danger px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">-{discount}%</span>;
    }
    return null;
  };

  return (
    <>
      <div className="group relative flex flex-col rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-[0_4px_16px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(15,23,42,0.10)] hover:border-accent/30 h-full">
        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className="absolute right-3 top-3 z-10 rounded-full bg-white/85 backdrop-blur-xs p-1.5 text-muted hover:bg-white hover:text-danger transition-colors shadow-xs focus:outline-none focus:ring-2 focus:ring-accent"
          aria-label={isWishlisted(product.id) ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`h-4 w-4 transition-colors ${isWishlisted(product.id) ? "fill-danger text-danger" : ""}`} />
        </button>

        {renderBadge()}

        {/* Image Area — Flush Edge-to-Edge */}
        <div className="relative w-full overflow-hidden aspect-[4/3] flex items-center justify-center group/image flex-shrink-0">
          <Link to={`/product/${product.slug}`} className="block w-full h-full relative" tabIndex={-1}>
            <img
              src={
                imageError
                  ? '/images/placeholders/product-fallback.png'
                  : getImageUrl(product) || '/images/placeholders/product-fallback.png'
              }
              alt={`${product.name} product image`}
              className={`h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                setImageError(true);
                setImageLoaded(true);
              }}
            />
            
            {/* Skeleton */}
            {!imageLoaded && (
              <div className="absolute inset-0 bg-secondary/30 animate-pulse flex items-center justify-center">
                <span className="sr-only">Loading image...</span>
              </div>
            )}
          </Link>
          
          {/* Quick View Overlay (Desktop Hover) */}
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 hidden md:flex items-center justify-center pointer-events-none">
            <Button 
              variant="outline" 
              className="bg-background text-foreground border-border hover:bg-accent hover:text-white hover:border-accent pointer-events-auto flex items-center gap-2 transform translate-y-4 group-hover/image:translate-y-0 transition-transform duration-300 shadow-sm"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsQuickViewOpen(true); }}
            >
              <Eye className="w-4 h-4" /> Quick View
            </Button>
          </div>
          
          {/* Quick View Mobile Button */}
          <button 
            className="absolute bottom-2 right-2 md:hidden bg-background/90 text-foreground p-2 rounded-full shadow-sm border border-border hover:text-accent"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsQuickViewOpen(true); }}
            aria-label="Quick view"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-3.5 flex flex-col flex-1">
          <div className="text-[11px] text-muted font-semibold mb-1.5 uppercase tracking-wider truncate">
            {typeof product.brand === 'object' ? (product.brand as any)?.name : (product.brand || product.category)}
          </div>
          <Link 
            to={`/product/${product.slug}`} 
            className="font-semibold text-sm text-foreground hover:text-accent line-clamp-2 mb-2 leading-snug focus:outline-none focus:underline"
            title={product.name}
          >
            {product.name}
          </Link>
          
          <div className="flex items-center gap-1 mb-3 text-xs">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" />
            <span className="font-semibold text-foreground">{product.rating || 0}</span>
            <span className="text-muted">({product.reviewCount || product.reviews || 0})</span>
          </div>

          {/* Price & Actions Container */}
          <div className="mt-auto flex flex-col gap-3">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-base font-bold text-foreground">
                {formatCurrency(currentPrice)}
              </span>
              {currentMrp > currentPrice && (
                <span className="text-xs font-medium text-muted line-through">
                  {formatCurrency(currentMrp)}
                </span>
              )}
            </div>
            <Link 
              to={`/product/${product.slug}`}
              className="w-full h-10 inline-flex items-center justify-center rounded-lg text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 bg-secondary text-foreground hover:bg-accent hover:text-white"
              tabIndex={-1}
            >
              View Details
            </Link>
          </div>
        </div>
      </div>

      <QuickViewModal 
        product={product} 
        isOpen={isQuickViewOpen} 
        onClose={() => setIsQuickViewOpen(false)} 
      />
    </>
  );
}
