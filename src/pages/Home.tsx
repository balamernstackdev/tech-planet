import { useQuery } from "@tanstack/react-query";
import { HeroCarousel } from "../components/home/HeroCarousel/HeroCarousel";
import { CategorySection } from "../components/home/CategorySection";
import { BestSellersSection } from "../components/home/BestSellersSection";
import { TrendingProducts } from "../components/home/TrendingProducts";
import { GamingSection } from "../components/home/GamingSection";
import { AccessoriesSection } from "../components/home/AccessoriesSection";
import { DealsSection } from "../components/home/DealsSection";
import { FeaturedBrands } from "../components/home/FeaturedBrands/FeaturedBrands";
import { CustomerReviews } from "../components/home/CustomerReviews";
import { Newsletter } from "../components/home/Newsletter";
import { homepageService } from "../services/homepageService";

const HOMEPAGE_CACHE_KEY = "tp_homepage_cache_v1";

function readCachedHomepage() {
  try {
    const raw = sessionStorage.getItem(HOMEPAGE_CACHE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function Home() {
  const { data, isLoading } = useQuery({
    queryKey: ["homepage-data"],
    queryFn: async () => {
      const result = await homepageService.getHomepageData();
      try {
        sessionStorage.setItem(HOMEPAGE_CACHE_KEY, JSON.stringify(result));
      } catch {
        // Ignore storage quota errors
      }
      return result;
    },
    initialData: readCachedHomepage,
    staleTime: 2 * 60 * 1000, // 2 minutes fresh
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  if (isLoading && !data) {
    return (
      <main className="min-h-screen flex flex-col gap-10 md:gap-12 pb-12 overflow-x-hidden">
        <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 pt-4 md:pt-5">
          <div className="h-[260px] sm:h-[360px] md:h-[420px] bg-slate-100 rounded-2xl animate-pulse w-full" />
        </div>
        <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 flex flex-col gap-10 md:gap-12">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-48 bg-slate-100 rounded-[20px] animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 bg-slate-100 rounded-[20px] animate-pulse" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        Failed to load homepage
      </div>
    );
  }

  return (
    <main className="min-h-screen flex flex-col gap-10 md:gap-12 pb-12 overflow-x-hidden">
      <HeroCarousel banners={data.heroBanners} />

      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 flex flex-col gap-10 md:gap-12">
        {data.popularCategories?.length > 0 && (
          <CategorySection categories={data.popularCategories} />
        )}

        {data.bestSellers?.length > 0 && (
          <BestSellersSection products={data.bestSellers} />
        )}

        {data.deals?.length > 0 && (
          <DealsSection deals={data.deals} />
        )}

        {data.featuredProducts?.length > 0 && (
          <TrendingProducts title="Featured Products" subtitle="Handpicked technology for you" products={data.featuredProducts} />
        )}

        {data.brands?.length > 0 && (
          <FeaturedBrands brands={data.brands} />
        )}

        {data.newArrivals?.length > 0 && (
          <TrendingProducts title="New Arrivals" subtitle="The latest in technology" products={data.newArrivals} />
        )}

        {data.gamingProducts?.length > 0 && (
          <GamingSection products={data.gamingProducts} />
        )}

        {data.accessories?.length > 0 && (
          <AccessoriesSection products={data.accessories} />
        )}
      </div>

      <CustomerReviews />

      <Newsletter />
    </main>
  );
}
