import { Star } from "lucide-react";
import type { Product } from "../../types/product";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/currency";
import { useState } from "react";

export function DealProductCard({ product }: { product: Product }) {
  const currentPrice = (product as any).sellingPrice || product.price || 0;
  const currentMrp = product.mrp || 0;
  const discount = currentMrp > currentPrice ? Math.floor(((currentMrp - currentPrice) / currentMrp) * 100) : 0;
  const savings = currentMrp - currentPrice;
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const getImageUrl = (p: any) => {
    if (p.image) return p.image;
    if (p.images && p.images.length > 0) {
      return typeof p.images[0] === 'string' ? p.images[0] : p.images[0].url;
    }
    return null;
  };

  return (
    <div className="flex flex-col bg-white rounded-2xl shadow-[0_4px_16px_rgba(15,23,42,0.05)] border border-slate-200/80 overflow-hidden h-full relative group transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(15,23,42,0.10)] hover:border-accent/30">
      {/* Discount Badge */}
      <div className="absolute top-3 left-3 z-10 bg-danger text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
        -{discount}%
      </div>

      {/* Flush Edge-to-Edge Image */}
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
          {!imageLoaded && (
            <div className="absolute inset-0 bg-secondary/30 animate-pulse flex items-center justify-center">
              <span className="sr-only">Loading image...</span>
            </div>
          )}
        </Link>
      </div>

      <div className="p-3.5 flex flex-col flex-1">
        <div className="text-[11px] text-muted font-semibold mb-1.5 uppercase tracking-wider truncate">
          {typeof (product as any).brand === 'object' ? ((product as any).brand as any)?.name : ((product as any).brand || product.category)}
        </div>
        <Link 
          to={`/product/${product.slug}`} 
          className="font-semibold text-sm text-foreground hover:text-accent line-clamp-2 mb-2 leading-snug focus:outline-none focus:underline"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-1 mb-3 text-xs">
          <Star className="h-3.5 w-3.5 fill-warning text-warning" />
          <span className="font-semibold text-foreground">{product.rating || 0}</span>
        </div>

        <div className="mt-auto flex flex-col gap-3">
          <div className="flex flex-col">
            <span className="text-base font-bold text-foreground">
              {formatCurrency(currentPrice)}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-medium text-muted line-through">
                {formatCurrency(currentMrp)}
              </span>
              <span className="text-[11px] font-bold text-success bg-success/10 px-2 py-0.5 rounded-sm">
                Save {formatCurrency(savings)}
              </span>
            </div>
          </div>

          <div>
            <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
              <div className="bg-danger h-full" style={{ width: '80%' }}></div>
            </div>
            <div className="text-[11px] font-semibold text-danger mt-1">Only {Math.floor(Math.random() * 10) + 1} left in stock - Order soon</div>
          </div>

          <Link 
            to={`/product/${product.slug}`}
            className="w-full h-10 inline-flex items-center justify-center rounded-lg text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 bg-accent text-white hover:bg-accent/90 shadow-sm"
          >
            View Deal
          </Link>
        </div>
      </div>
    </div>
  );
}
