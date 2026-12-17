import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useWishlist } from '../store/WishlistContext';
import { EmptyWishlist } from '../components/wishlist/EmptyWishlist';
import { ProductCard } from '../components/ui/ProductCard';
import { useAuthStore } from '../store/authStore';
import { useBatchProducts } from '../hooks/useWishlist';

export function Wishlist() {
  const { items, serverItems, isLoading } = useWishlist();
  const { isAuthenticated } = useAuthStore();

  const { data: batchProducts, isLoading: isBatchLoading } = useBatchProducts(
    isAuthenticated ? [] : items
  );

  if (isLoading || (items.length > 0 && !isAuthenticated && isBatchLoading)) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-12 min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-12 min-h-[60vh]">
        <EmptyWishlist />
      </div>
    );
  }

  const wishlistedProducts = isAuthenticated && serverItems
    ? serverItems.map(item => item.product)
    : (batchProducts || []);

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 lg:py-12 min-h-[60vh]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2">
          <Link to="/products" className="text-muted hover:text-foreground transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">My Wishlist</h1>
          <span className="text-muted bg-secondary/50 px-2.5 py-0.5 rounded-full text-sm font-medium ml-2">
            {wishlistedProducts.length} Items
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
        {wishlistedProducts.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
