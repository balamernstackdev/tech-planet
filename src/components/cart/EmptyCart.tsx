import { Link } from 'react-router-dom';

import { Button } from '../ui/Button';

export function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="h-32 w-32 bg-gradient-to-tr from-secondary/40 to-secondary/10 rounded-full flex items-center justify-center mb-8 shadow-inner border border-border/50">
        <span className="text-5xl">🛒</span>
      </div>
      <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4">Your cart is empty</h2>
      <p className="text-muted-foreground mb-8 max-w-md text-lg">
        Looks like you haven't added anything yet.
      </p>
      <Link to="/products" className="mb-16">
        <Button variant="primary" size="lg" className="shadow-lg shadow-accent/20">
          Continue Shopping
        </Button>
      </Link>

      <div className="w-full max-w-4xl border-t border-border/50 pt-12">
        <h3 className="text-xl font-bold text-foreground mb-6 text-left">Popular Categories</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Laptops', icon: '💻', link: '/products?category=laptops' },
            { name: 'Gaming', icon: '🎮', link: '/products?category=gaming' },
            { name: 'Accessories', icon: '🎧', link: '/products?category=accessories' },
            { name: 'Monitors', icon: '🖥️', link: '/products?category=monitors' }
          ].map((cat) => (
            <Link 
              key={cat.name} 
              to={cat.link}
              className="flex flex-col items-center justify-center p-6 bg-secondary/10 hover:bg-secondary/30 border border-border/50 rounded-xl transition-colors group"
            >
              <span className="text-3xl mb-3 group-hover:scale-110 transition-transform">{cat.icon}</span>
              <span className="font-semibold text-sm text-foreground">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
