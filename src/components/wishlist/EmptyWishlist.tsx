import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Button } from '../ui/Button';

export function EmptyWishlist() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="h-24 w-24 bg-secondary/50 rounded-full flex items-center justify-center mb-6">
        <Heart className="h-10 w-10 text-muted" />
      </div>
      <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">Your Wishlist is Empty</h2>
      <p className="text-muted-foreground mb-8 max-w-md">
        Save products you love and find them here later. Explore our catalog to discover amazing tech.
      </p>
      <Link to="/products">
        <Button variant="primary" size="lg">
          Continue Shopping
        </Button>
      </Link>
    </div>
  );
}
