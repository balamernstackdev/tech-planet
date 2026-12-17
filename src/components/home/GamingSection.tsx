import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "../ui/ProductCard";

interface GamingSectionProps {
  products: any[];
}

export function GamingSection({ products }: GamingSectionProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="rounded-2xl bg-[#07132f] text-white relative overflow-hidden p-5 sm:p-6 md:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-600/20 blur-3xl"
      />

      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-block px-3 py-1 bg-cyan-400/15 text-cyan-300 border border-cyan-400/30 font-bold text-[11px] rounded-full tracking-wider uppercase mb-2.5">
              Pro Level Gear
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              Built for Gaming
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-1">
              High performance. High refresh rates. Zero compromise.
            </p>
          </div>

          <Link
            to="/category/gaming-laptops"
            className="hidden md:inline-flex shrink-0 items-center gap-2 rounded-full bg-accent hover:bg-accent/90 text-white px-5 py-2.5 text-sm font-semibold shadow-md transition-colors"
          >
            <span>Explore Gaming</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 text-foreground">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-6 md:hidden flex justify-center">
          <Link
            to="/category/gaming-laptops"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent hover:bg-accent/90 text-white px-6 py-2.5 text-sm font-semibold w-full sm:w-auto"
          >
            <span>Explore Gaming</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
