import { useState, useEffect } from 'react';
import { ProductCard } from '../ui/ProductCard';
import type { Product } from '../../types/product';

interface RecentlyViewedProps {
  currentProductId: string;
}

export function RecentlyViewed({ currentProductId }: RecentlyViewedProps) {
  const [recent, setRecent] = useState<Product[]>([]);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    try {
      // Get recently viewed from local storage
      const stored = localStorage.getItem('ecommerce_recently_viewed');
      if (stored) {
        const parsed = JSON.parse(stored);
        const otherRecentlyViewed = parsed
          .filter((p: any) => p.id !== currentProductId)
          .slice(0, 4);
        
        setRecent(otherRecentlyViewed);
      }
      setHasError(false);
    } catch (error) {
      console.error("Failed to load recently viewed products:", error);
      setHasError(true);
    }
  }, [currentProductId]);

  if (hasError || recent.length === 0) {
    return null; // Fail gracefully
  }

  return (
    <div className="border-t border-border pt-12">
      <h2 className="text-2xl font-bold text-foreground mb-6">Recently Viewed</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {recent.map((p: Product) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
