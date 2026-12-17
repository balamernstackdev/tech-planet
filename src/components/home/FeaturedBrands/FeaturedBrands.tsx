import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandCarousel } from './BrandCarousel';

interface FeaturedBrandsProps {
  brands: any[];
}

export function FeaturedBrands({ brands }: FeaturedBrandsProps) {
  if (!brands || brands.length === 0) {
    return null;
  }

  return (
    <section className="py-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Shop by Brand</h2>
          <p className="text-muted text-base">
            Shop from trusted technology brands.
          </p>
        </div>
        <Link 
          to="/brands" 
          className="hidden md:flex flex-shrink-0 items-center gap-2 text-accent font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-accent rounded-md px-2 py-1"
        >
          View All Brands <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <BrandCarousel brands={brands} isLoading={false} />

      <div className="mt-8 md:hidden flex justify-center">
        <Link 
          to="/brands" 
          className="flex items-center gap-2 text-accent font-medium hover:underline px-6 py-3 border border-accent rounded-md w-full justify-center bg-background focus:outline-none focus:ring-2 focus:ring-accent"
        >
          View All Brands <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
