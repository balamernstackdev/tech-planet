import { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BrandCard } from './BrandCard';
import { BrandCardSkeleton } from './BrandCardSkeleton';
import type { Brand } from '../../../types/brand';

interface BrandCarouselProps {
  brands: Brand[];
  isLoading: boolean;
}

export function BrandCarousel({ brands, isLoading }: BrandCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [brands]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.8;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
      setTimeout(checkScroll, 350); 
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={i >= 2 ? (i >= 4 ? (i >= 5 ? 'hidden xl:block' : 'hidden lg:block') : 'hidden md:block') : ''}>
            <BrandCardSkeleton />
          </div>
        ))}
      </div>
    );
  }

  if (brands.length === 0) {
    return null; // Empty state handled by parent
  }

  return (
    <div className="relative group">
      {/* Scroll Buttons - Desktop Only */}
      <button
        onClick={() => scroll('left')}
        disabled={!canScrollLeft}
        className={`absolute -left-5 top-1/2 -translate-y-1/2 z-10 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-background border border-border shadow-md text-foreground transition-all hover:text-accent hover:border-accent disabled:opacity-0 disabled:cursor-auto focus:outline-none focus:ring-2 focus:ring-accent ${canScrollLeft ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'}`}
        aria-label="Scroll left"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={() => scroll('right')}
        disabled={!canScrollRight}
        className={`absolute -right-5 top-1/2 -translate-y-1/2 z-10 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-background border border-border shadow-md text-foreground transition-all hover:text-accent hover:border-accent disabled:opacity-0 disabled:cursor-auto focus:outline-none focus:ring-2 focus:ring-accent ${canScrollRight ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'}`}
        aria-label="Scroll right"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Carousel Container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex overflow-x-auto gap-4 snap-x snap-mandatory hide-scrollbar pb-4 -mx-4 px-4 md:mx-0 md:px-0"
        style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
      >
        {brands.map((brand) => (
          <div 
            key={brand.id} 
            className="w-[45%] sm:w-[calc(33.333%-0.67rem)] md:w-[calc(25%-0.75rem)] lg:w-[calc(20%-0.8rem)] xl:w-[calc(16.666%-0.84rem)] flex-shrink-0 snap-start"
          >
            <BrandCard brand={brand} />
          </div>
        ))}
      </div>
    </div>
  );
}
