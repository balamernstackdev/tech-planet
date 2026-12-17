import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "../ui/ProductCard";

interface TrendingProductsProps {
  title: string;
  subtitle?: string;
  products: any[];
}

export function TrendingProducts({ title, subtitle, products }: TrendingProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{title}</h2>
          {subtitle && (
            <p className="text-muted text-base">
              {subtitle}
            </p>
          )}
        </div>
        <Link 
          to={`/products`} 
          className="hidden md:flex flex-shrink-0 items-center gap-2 text-accent font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-accent rounded-md px-2 py-1"
        >
          View All <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
        {products.slice(0, 10).map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      
      {/* Mobile View All Button */}
      <div className="mt-8 md:hidden flex justify-center">
        <Link 
          to={`/products`} 
          className="flex items-center gap-2 text-accent font-medium hover:underline px-6 py-3 border border-accent rounded-md w-full justify-center focus:outline-none focus:ring-2 focus:ring-accent"
        >
          View All {title} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
