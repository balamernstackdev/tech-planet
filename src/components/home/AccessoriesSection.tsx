import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "../ui/ProductCard";

interface AccessoriesSectionProps {
  products: any[];
}

export function AccessoriesSection({ products }: AccessoriesSectionProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-accent mb-1.5">
            Accessories
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            Complete Your Setup
          </h2>
          <p className="text-muted text-sm sm:text-base mt-1">
            Find the perfect accessories to complement your tech.
          </p>
        </div>

        <Link
          to="/category/accessories"
          className="hidden md:inline-flex shrink-0 items-center gap-2 rounded-full border border-accent/60 bg-white px-5 py-2.5 text-sm font-semibold text-accent hover:bg-accent hover:text-white hover:border-accent transition-all duration-200"
        >
          <span>Shop Accessories</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="mt-6 md:hidden flex justify-center">
        <Link
          to="/category/accessories"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-accent/60 bg-white px-6 py-2.5 text-sm font-semibold text-accent hover:bg-accent hover:text-white transition-colors w-full sm:w-auto"
        >
          <span>Shop Accessories</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
