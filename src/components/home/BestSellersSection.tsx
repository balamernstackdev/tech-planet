import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Heart,
  ShoppingCart,
  Star,
  Check,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useWishlist } from "../../store/WishlistContext";
import { useCart } from "../../store/CartContext";
import { formatCurrency } from "../../utils/currency";
import { cn } from "../../lib/utils";
import {
  getBrandLogo,
  getBrandName,
  getProductFallbackImage,
  getValidProductImages,
} from "../../utils/productImage";

export interface BestSellerProduct {
  id: string;
  name: string;
  slug: string;
  price?: number;
  sellingPrice?: number;
  mrp?: number;
  discountPercentage?: number;
  rating?: number;
  averageRating?: number;
  reviewCount?: number;
  reviews?: number;
  inStock?: boolean;
  stockQuantity?: number;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  defaultVariantId?: string | null;
  image?: string | null;
  images?: Array<string | { url?: string | null; isPrimary?: boolean; sortOrder?: number }> | null;
  brand?: string | { id?: string; name?: string; slug?: string; logo?: string | null } | null;
  category?: string | { id?: string; name?: string; slug?: string } | null;
  variants?: Array<{ id: string; inventory?: { quantity?: number } | null }>;
}

interface BestSellersSectionProps {
  products?: BestSellerProduct[];
  isLoading?: boolean;
}

export function BestSellersSection({
  products = [],
  isLoading = false,
}: BestSellersSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [products, isLoading, updateScrollButtons]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.78, 280);
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  if (!isLoading && products.length === 0) {
    return (
      <section aria-labelledby="best-sellers-heading" className="py-0">
        <div className="rounded-[28px] bg-gradient-to-br from-[#F3F8FF] via-[#F9FBFF] to-[#EAF2FF] border border-blue-100/80 p-8 text-center">
          <p className="text-slate-600 font-medium">
            No best-selling products available right now. Check back soon!
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="best-sellers-heading"
      className="relative"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5 md:mb-6">
        <div>
          <div className="inline-flex items-center gap-2 mb-2">
            <Crown
              className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0"
              aria-hidden="true"
            />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#2563EB]">
              Best Sellers
            </span>
            <span
              className="w-8 h-[1.5px] rounded-full bg-[#2563EB]/35"
              aria-hidden="true"
            />
          </div>

          <h2
            id="best-sellers-heading"
            className="text-2xl sm:text-3xl md:text-[36px] font-extrabold tracking-tight text-[#0B1E3B] leading-tight"
          >
            Our Most{" "}
            <span className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] bg-clip-text text-transparent">
              Popular Products
            </span>
          </h2>

          <p className="text-slate-500 text-sm sm:text-[15px] mt-1.5">
            Top-rated and best-selling tech, trusted by our customers.
          </p>
        </div>

        <Link
          to="/products"
          className="hidden md:inline-flex shrink-0 items-center gap-2 rounded-full border border-[#2563EB]/60 bg-white px-5 py-2.5 text-sm font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white hover:border-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 transition-all duration-200 shadow-xs"
        >
          <span>View All Products</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Product Cards Row / Carousel */}
      <div className="relative z-10">
        <div
          ref={scrollRef}
          onScroll={updateScrollButtons}
          className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-4 md:gap-5 pb-2 -mx-1 px-1"
        >
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <BestSellerCardSkeleton key={`bs-skeleton-${i}`} />
              ))
            : products.map((product) => (
                <BestSellerCard key={product.id} product={product} />
              ))}
        </div>

        {/* Carousel Navigation Arrows */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Scroll best sellers left"
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -ml-4 w-10 h-10 rounded-full bg-white shadow-lg border border-slate-200/80 items-center justify-center text-[#0B1E3B] hover:text-[#1D4ED8] hover:border-[#2563EB]/40 hover:scale-105 transition-all duration-200 z-20 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll best sellers right"
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 -mr-4 w-10 h-10 rounded-full bg-white shadow-lg border border-slate-200/80 items-center justify-center text-[#0B1E3B] hover:text-[#1D4ED8] hover:border-[#2563EB]/40 hover:scale-105 transition-all duration-200 z-20 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Mobile View All Button */}
      <div className="relative z-10 mt-5 md:hidden flex justify-center">
        <Link
          to="/products"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2563EB]/60 bg-white px-6 py-2.5 text-sm font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white transition-colors w-full sm:w-auto"
        >
          <span>View All Products</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function BestSellerCard({ product }: { product: BestSellerProduct }) {
  const { toggleItem, isWishlisted } = useWishlist();
  const { addItem } = useCart();

  const validImages = getValidProductImages(product);
  const fallbackImage = getProductFallbackImage(product);
  const [imageIndex, setImageIndex] = useState(0);
  const [useFallback, setUseFallback] = useState(validImages.length === 0);
  const [brandLogoFailed, setBrandLogoFailed] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product.id);

  const sellingPrice = Number(product.sellingPrice ?? product.price ?? 0);
  const mrp = Number(product.mrp ?? 0);
  const discount =
    typeof product.discountPercentage === "number" && product.discountPercentage > 0
      ? product.discountPercentage
      : mrp > sellingPrice && sellingPrice > 0
      ? Math.round(((mrp - sellingPrice) / mrp) * 100)
      : 0;

  const rating = Number(product.rating ?? product.averageRating ?? 0);
  const reviewCount = Number(product.reviewCount ?? product.reviews ?? 0);

  const primaryVariantId =
    product.defaultVariantId ??
    (Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants[0].id
      : null);

  const computedStock =
    typeof product.stockQuantity === "number"
      ? product.stockQuantity
      : Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants.reduce(
          (sum, v) => sum + Number(v.inventory?.quantity ?? 0),
          0
        )
      : 1;

  const isInStock =
    typeof product.inStock === "boolean" ? product.inStock : computedStock > 0;

  const brandName = getBrandName(product);
  const brandLogo = !brandLogoFailed ? getBrandLogo(product) : null;

  const currentImageSrc = useFallback
    ? fallbackImage
    : validImages[imageIndex] || fallbackImage;

  const handleImageError = () => {
    if (!useFallback && imageIndex + 1 < validImages.length) {
      setImageIndex((prev) => prev + 1);
    } else {
      setUseFallback(true);
    }
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem(product.id);
    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isInStock || isAddingToCart) return;

    setIsAddingToCart(true);
    try {
      await addItem({
        productId: product.id,
        variantId: primaryVariantId,
        quantity: 1,
      });
      setJustAdded(true);
      toast.success(`Added ${product.name} to cart`);
      window.setTimeout(() => setJustAdded(false), 1800);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Could not add item to cart";
      toast.error(msg);
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <article
      className={cn(
        "group snap-start shrink-0 flex flex-col bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_4px_16px_rgba(15,23,42,0.05)] hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(15,23,42,0.10)] transition-all duration-300",
        // Mobile: 1.5-2 cards | Tablet: 2-3 cards | Desktop: 4 cards per row
        "w-[72vw] min-w-[232px] max-w-[280px] sm:w-[calc((100%-16px)/2)] sm:max-w-none md:w-[calc((100%-2*20px)/3)] lg:w-[calc((100%-3*20px)/4)]"
      )}
    >
      {/* Product Image — Flush Edge-to-Edge */}
      <div className="relative w-full aspect-[4/3] overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <img
            src={currentImageSrc}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
            className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Floating Discount / Bestseller Badges */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 flex-wrap pointer-events-none">
          {discount > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E11D48] text-white text-[11px] font-bold tracking-wide shadow-xs">
              -{discount}%
            </span>
          )}
          {product.isBestSeller && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#6D28D9] text-white text-[11px] font-bold tracking-wide shadow-xs">
              <Crown className="w-3 h-3 fill-white" aria-hidden="true" />
              Bestseller
            </span>
          )}
        </div>

        {/* Floating Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
          className={cn(
            "absolute top-3 right-3 z-10 inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/85 backdrop-blur-xs shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]",
            wishlisted
              ? "text-rose-600 bg-rose-50 hover:bg-rose-100"
              : "text-slate-600 hover:text-rose-600 hover:bg-white"
          )}
        >
          <Heart
            className={cn("w-4 h-4", wishlisted && "fill-rose-600")}
          />
        </button>

        {!isInStock && (
          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-semibold uppercase tracking-wide">
            Out of Stock
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-3.5 flex flex-col flex-1">

      {/* Brand */}
      {brandName && (
        <div className="flex items-center gap-1.5 mb-1.5 min-h-[18px]">
          {brandLogo && (
            <img
              src={brandLogo}
              alt=""
              aria-hidden="true"
              onError={() => setBrandLogoFailed(true)}
              className="h-3.5 w-auto max-w-[44px] object-contain opacity-85"
            />
          )}
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
            {brandName}
          </span>
        </div>
      )}

      {/* Product Title */}
      <Link
        to={`/product/${product.slug}`}
        title={product.name}
        className="font-bold text-[15px] sm:text-base text-[#0B1E3B] hover:text-[#1D4ED8] transition-colors line-clamp-2 leading-snug mb-2 focus-visible:outline-none focus-visible:underline"
      >
        {product.name}
      </Link>

      {/* Rating & Review Count */}
      <div className="flex items-center gap-1.5 text-xs mb-2.5">
        <Star
          className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0"
          aria-hidden="true"
        />
        <span className="font-bold text-slate-800">
          {rating > 0 ? rating.toFixed(1) : "New"}
        </span>
        <span className="text-slate-400">
          ({reviewCount} {reviewCount === 1 ? "Review" : "Reviews"})
        </span>
      </div>

      {/* Price & Add to Cart */}
      <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
          <span className="text-base sm:text-lg font-extrabold text-[#0B1E3B] whitespace-nowrap">
            {formatCurrency(sellingPrice)}
          </span>
          {mrp > sellingPrice && (
            <span className="text-xs font-medium text-slate-400 line-through whitespace-nowrap">
              {formatCurrency(mrp)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!isInStock || isAddingToCart}
          aria-label={
            isInStock
              ? `Add ${product.name} to cart`
              : `${product.name} is out of stock`
          }
          title={isInStock ? "Add to Cart" : "Out of Stock"}
          className={cn(
            "inline-flex items-center justify-center w-10 h-10 rounded-xl shrink-0 text-white shadow-sm transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
            justAdded
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-95"
          )}
        >
          {isAddingToCart ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : justAdded ? (
            <Check className="w-4 h-4" />
          ) : (
            <ShoppingCart className="w-4 h-4" />
          )}
        </button>
      </div>
      </div>
    </article>
  );
}

function BestSellerCardSkeleton() {
  return (
    <div className="snap-start shrink-0 flex flex-col bg-white rounded-[20px] border border-slate-100 p-4 animate-pulse w-[72vw] min-w-[232px] max-w-[280px] sm:w-[calc((100%-16px)/2)] sm:max-w-none md:w-[calc((100%-2*20px)/3)] lg:w-[calc((100%-3*20px)/4)]">
      <div className="flex justify-between items-center mb-3">
        <div className="h-5 w-12 rounded-full bg-slate-200" />
        <div className="h-7 w-7 rounded-full bg-slate-200" />
      </div>
      <div className="w-full h-[180px] sm:h-[196px] rounded-xl bg-slate-100 mb-4" />
      <div className="h-3 w-16 rounded bg-slate-200 mb-2" />
      <div className="h-4 w-5/6 rounded bg-slate-200 mb-2" />
      <div className="h-3.5 w-24 rounded bg-slate-200 mb-4" />
      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
        <div className="h-5 w-24 rounded bg-slate-200" />
        <div className="h-10 w-10 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}
