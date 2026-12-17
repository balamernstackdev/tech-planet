import { Link } from "react-router-dom";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Package,
  RefreshCw,
} from "lucide-react";
import { categoryService } from "../../services/categoryService";
import { cn } from "../../lib/utils";
import {
  getCategoryCardTheme,
  getCategoryFallbackImage,
  resolveCategoryImage,
} from "./categoryCardTheme";

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  imageUrl?: string | null;
  isFeatured?: boolean;
  productCount?: number;
  _count?: {
    products?: number;
  };
}

interface CategorySectionProps {
  categories?: CategoryItem[];
}

export function CategorySection({
  categories: initialCategories,
}: CategorySectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [categories, setCategories] = useState<CategoryItem[]>(
    initialCategories || []
  );
  const [isLoading, setIsLoading] = useState(!initialCategories);
  const [error, setError] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError(false);
    try {
      const data = await categoryService.getCategories();
      setCategories((data as unknown as CategoryItem[]).slice(0, 8));
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCategories) {
      setCategories(initialCategories);
      setIsLoading(false);
    } else {
      fetchCategories();
    }
  }, [initialCategories, fetchCategories]);

  const updateScrollButtons = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [categories, isLoading, updateScrollButtons]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = Math.max(el.clientWidth * 0.75, 240);
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (error) {
    return (
      <section aria-labelledby="shop-by-category-heading" className="py-0">
        <div className="flex flex-col items-center justify-center p-8 bg-rose-50/70 rounded-[20px] border border-rose-100 text-center">
          <p className="text-rose-800 font-semibold mb-3">
            Unable to load categories right now.
          </p>
          <button
            type="button"
            onClick={fetchCategories}
            className="inline-flex items-center gap-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-medium px-4 py-2 rounded-full transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      </section>
    );
  }

  if (!isLoading && categories.length === 0) {
    return (
      <section aria-labelledby="shop-by-category-heading" className="py-0">
        <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-[20px] border border-slate-100 text-center">
          <p className="text-slate-500 font-medium">
            No active categories found.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="py-0 relative"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8">
        <div>
          <div className="inline-flex items-center gap-2.5 mb-2">
            <span
              className="w-6 h-[2.5px] rounded-full bg-[#2563EB]"
              aria-hidden="true"
            />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#2563EB]">
              Explore Products
            </span>
          </div>

          <h2
            id="shop-by-category-heading"
            className="text-3xl sm:text-[34px] md:text-[38px] font-extrabold tracking-tight text-[#0B1E3B] leading-tight"
          >
            Shop by{" "}
            <span className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] bg-clip-text text-transparent">
              Category
            </span>
          </h2>

          <p className="text-slate-500 text-sm sm:text-[15px] mt-1.5">
            Explore technology and gear for work, gaming and everyday life.
          </p>
        </div>

        <Link
          to="/products"
          className="hidden md:inline-flex shrink-0 items-center gap-2 rounded-full border border-[#2563EB]/70 bg-white px-5 py-2.5 text-sm font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white hover:border-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 transition-all duration-200 shadow-xs"
        >
          <span>View All Categories</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Category Cards Horizontal Carousel */}
      <div className="relative group/catnav">
        <div
          ref={scrollContainerRef}
          onScroll={updateScrollButtons}
          className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-3.5 sm:gap-4 pb-2 -mx-1 px-1"
        >
          {isLoading
            ? Array.from({ length: 7 }).map((_, i) => (
                <CategoryCardSkeleton key={`cat-skeleton-${i}`} />
              ))
            : categories.map((category, index) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  index={index}
                />
              ))}
        </div>

        {/* Accessible Horizontal Scroll Controls */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll("left")}
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -ml-4 w-10 h-10 rounded-full bg-white shadow-lg border border-slate-200/80 items-center justify-center text-[#0B1E3B] hover:text-[#1D4ED8] hover:border-[#2563EB]/40 hover:scale-105 transition-all duration-200 z-10 cursor-pointer"
            aria-label="Scroll categories left"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll("right")}
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 -mr-4 w-10 h-10 rounded-full bg-white shadow-lg border border-slate-200/80 items-center justify-center text-[#0B1E3B] hover:text-[#1D4ED8] hover:border-[#2563EB]/40 hover:scale-105 transition-all duration-200 z-10 cursor-pointer"
            aria-label="Scroll categories right"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Mobile View All Button */}
      <div className="mt-5 md:hidden flex justify-center">
        <Link
          to="/products"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2563EB]/70 bg-white px-6 py-2.5 text-sm font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white transition-colors w-full sm:w-auto"
        >
          <span>View All Categories</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function CategoryCard({
  category,
  index,
}: {
  category: CategoryItem;
  index: number;
}) {
  const fallbackSrc = getCategoryFallbackImage(category);
  const initialSrc = resolveCategoryImage(category);
  const [imgSrc, setImgSrc] = useState(initialSrc);

  useEffect(() => {
    setImgSrc(resolveCategoryImage(category));
  }, [category]);

  const theme = getCategoryCardTheme(index);

  const count =
    typeof category.productCount === "number"
      ? category.productCount
      : typeof category._count?.products === "number"
      ? category._count.products
      : 0;

  // Use blend mode for clean studio PNGs on light pastel cards
  const isStudioPng = imgSrc.endsWith(".png") && !theme.isDark;

  return (
    <Link
      to={`/category/${category.slug}`}
      aria-label={`Browse ${category.name} (${count} ${count === 1 ? "product" : "products"})`}
      className={cn(
        "group snap-start shrink-0 flex flex-col justify-between rounded-[20px] border p-3.5 sm:p-4 transition-all duration-300 hover:-translate-y-1.5 shadow-[0_4px_14px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_28px_rgba(15,23,42,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2",
        // Mobile: ~1.5-2 cards | Tablet: 3-4 cards | Small desktop: 5-6 cards | Desktop: 7 cards
        "w-[62vw] min-w-[178px] max-w-[220px] sm:w-[205px] md:w-[calc((100%-3*16px)/4)] md:max-w-none lg:w-[calc((100%-5*16px)/6)] xl:w-[calc((100%-6*16px)/7)]",
        theme.cardBg
      )}
    >
      {/* Product Image */}
      <div
        className={cn(
          "w-full h-[124px] sm:h-[132px] flex items-center justify-center mb-3 overflow-hidden rounded-xl",
          theme.isDark && "bg-[#08152B]/60"
        )}
      >
        <img
          src={imgSrc}
          alt={category.name}
          loading="lazy"
          decoding="async"
          onError={() => {
            if (imgSrc !== fallbackSrc) {
              setImgSrc(fallbackSrc);
            }
          }}
          className={cn(
            "transition-transform duration-300 ease-out group-hover:scale-105",
            theme.isDark
              ? "w-full h-full object-cover rounded-xl"
              : isStudioPng
              ? "max-h-[118px] sm:max-h-[124px] w-auto object-contain mix-blend-multiply"
              : "w-full h-full object-cover rounded-xl"
          )}
        />
      </div>

      {/* Category Info & Circular Arrow */}
      <div className="mt-auto">
        <h3
          title={category.name}
          className={cn(
            "font-bold text-[14px] xl:text-[14.5px] leading-snug tracking-tight truncate",
            theme.titleColor
          )}
        >
          {category.name}
        </h3>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap",
              theme.countColor
            )}
          >
            <Package className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
            <span>
              {count} {count === 1 ? "Product" : "Products"}
            </span>
          </span>

          <span
            aria-hidden="true"
            className={cn(
              "w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 group-hover:translate-x-0.5",
              theme.arrowClasses
            )}
          >
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function CategoryCardSkeleton() {
  return (
    <div className="snap-start shrink-0 rounded-[20px] border border-slate-100 bg-slate-50/90 p-4 flex flex-col justify-between animate-pulse w-[62vw] min-w-[178px] max-w-[220px] sm:w-[205px] md:w-[calc((100%-3*16px)/4)] md:max-w-none lg:w-[calc((100%-5*16px)/6)] xl:w-[calc((100%-6*16px)/7)]">
      <div className="w-full h-[124px] sm:h-[132px] rounded-xl bg-slate-200/70 mb-3" />
      <div>
        <div className="h-4 bg-slate-200/80 rounded w-3/4 mb-3" />
        <div className="flex items-center justify-between">
          <div className="h-3.5 bg-slate-200/70 rounded w-1/2" />
          <div className="w-7 h-7 rounded-full bg-slate-200/80" />
        </div>
      </div>
    </div>
  );
}
