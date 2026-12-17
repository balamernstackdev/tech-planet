import { ProductCard } from '../ui/ProductCard';
import { ProductSkeleton } from './ProductSkeleton';
import type { Product } from '../../types/product';
import { Button } from '../ui/Button';

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
}

export function ProductGrid({ products, isLoading, currentPage, totalPages, onPageChange, onClearFilters }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center bg-secondary/10 rounded-lg border border-border">
        <div className="h-24 w-24 bg-secondary rounded-full flex items-center justify-center mb-6">
          <svg className="h-12 w-12 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">No products found</h3>
        <p className="text-muted mb-6 max-w-md">
          We couldn't find any products matching your selected filters. Try removing some filters or changing your search.
        </p>
        <Button onClick={onClearFilters} variant="primary">
          Clear All Filters
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <Button
            variant="outline"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 md:px-4"
          >
            ← <span className="hidden md:inline ml-1">Previous</span>
          </Button>
          
          <div className="flex items-center gap-1 md:gap-2">
            {Array.from({ length: totalPages }).map((_, i) => {
              const page = i + 1;
              // Show limited pages on mobile, all on desktop (or implement complex pagination logic)
              if (
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 1 && page <= currentPage + 1)
              ) {
                return (
                  <button
                    key={page}
                    onClick={() => onPageChange(page)}
                    className={`h-10 w-10 rounded-md font-medium text-sm transition-colors ${
                      currentPage === page
                        ? 'bg-accent text-white'
                        : 'bg-background border border-border hover:bg-secondary text-foreground'
                    }`}
                  >
                    {page}
                  </button>
                );
              }
              if (page === currentPage - 2 || page === currentPage + 2) {
                return <span key={page} className="text-muted">...</span>;
              }
              return null;
            })}
          </div>

          <Button
            variant="outline"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 md:px-4"
          >
            <span className="hidden md:inline mr-1">Next</span> →
          </Button>
        </div>
      )}
    </div>
  );
}
