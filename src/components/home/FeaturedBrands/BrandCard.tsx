
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Brand } from '../../../types/brand';

interface BrandCardProps {
  brand: Brand;
}

export function BrandCard({ brand }: BrandCardProps) {
  const productCount = brand._count?.products;

  return (
    <Link 
      to={`/products?brand=${brand.slug}`}
      className="group flex flex-col items-center justify-center p-6 bg-background rounded-[20px] border border-border hover:border-accent hover:shadow-lg transition-all duration-300 h-full min-h-[160px] relative overflow-hidden"
    >
      <div className="w-20 h-20 p-2.5 mb-4 flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-105">
        {brand.logo ? (
          <img 
            src={brand.logo} 
            alt={`${brand.name} logo`} 
            className="w-full h-full object-contain"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/images/placeholders/brand-fallback.png';
            }}
          />
        ) : (
          <img 
            src="/images/placeholders/brand-fallback.png"
            alt={`${brand.name} placeholder`}
            className="w-full h-full object-contain"
            loading="lazy"
          />
        )}
      </div>

      <h3 className="font-semibold text-foreground text-center">{brand.name}</h3>
      
      {productCount !== undefined && (
        <p className="text-sm text-muted mt-1">{productCount} {productCount === 1 ? 'Product' : 'Products'}</p>
      )}

      {/* Hover Arrow Indicator */}
      <div className="absolute bottom-4 right-4 opacity-0 transform -translate-x-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 hidden sm:block">
        <ArrowRight className="w-4 h-4 text-accent" />
      </div>
    </Link>
  );
}
