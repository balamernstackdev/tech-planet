import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { fallbackHeroSlides } from './hero.data';
import type { HeroSlide } from './hero.types';
import { HeroSlideComponent } from './HeroSlideComponent';
import { HeroControls } from './HeroControls';
import { HeroIndicators } from './HeroIndicators';

const DEFAULT_AUTOPLAY_INTERVAL = 5500;
const SWIPE_THRESHOLD = 45;

export interface HeroCarouselProps {
  banners?: any[];
  autoplayInterval?: number;
}

export function HeroCarousel({
  banners,
  autoplayInterval = DEFAULT_AUTOPLAY_INTERVAL,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const autoplayTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Respect user reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Map dynamic banners from backend/admin into HeroSlide format
  const activeBanners: HeroSlide[] = useMemo(() => {
    if (!banners || banners.length === 0) {
      return fallbackHeroSlides;
    }

    const now = Date.now();
    const eligible = banners
      .filter((b: any) => {
        if (b.isActive === false) return false;
        if (b.startDate && new Date(b.startDate).getTime() > now) return false;
        if (b.endDate && new Date(b.endDate).getTime() < now) return false;
        return Boolean(b.image);
      })
      .sort((a: any, b: any) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    if (eligible.length === 0) {
      return fallbackHeroSlides;
    }

    return eligible.map((b: any): HeroSlide => ({
      id: b.id,
      image: b.image,
      mobileImage: b.mobileImage || b.image,
      alt: b.altText || `${b.title || ''} ${b.highlightTitle || ''}`.trim() || 'Tech Planet Featured Products',
      eyebrow: b.eyebrow || 'TECH PLANET',
      headline: b.title || 'Latest Tech for',
      highlightTitle: b.highlightTitle || null,
      description: b.subtitle || null,
      ctaText: b.ctaText || 'Shop Now',
      ctaUrl: b.link || '/products',
      badge:
        b.badgeValue || b.badgeLabel
          ? {
              label: b.badgeLabel || null,
              value: b.badgeValue || null,
              subtext: b.badgeSubtext || null,
            }
          : null,
      sortOrder: b.sortOrder,
      startDate: b.startDate,
      endDate: b.endDate,
      isActive: b.isActive,
    }));
  }, [banners]);

  const totalSlides = activeBanners.length;

  // Keep activeIndex in bounds when banners list updates
  useEffect(() => {
    if (activeIndex >= totalSlides) {
      setActiveIndex(0);
    }
  }, [activeIndex, totalSlides]);

  const handleNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const handlePrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleDotClick = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  // Autoplay with hover/focus/reduced-motion pause
  const stopAutoplay = useCallback(() => {
    if (autoplayTimer.current) {
      clearInterval(autoplayTimer.current);
      autoplayTimer.current = null;
    }
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotion || totalSlides <= 1 || autoplayInterval <= 0) {
      stopAutoplay();
      return;
    }

    autoplayTimer.current = setInterval(() => {
      handleNext();
    }, autoplayInterval);

    return () => stopAutoplay();
  }, [isPaused, prefersReducedMotion, totalSlides, autoplayInterval, handleNext, stopAutoplay]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    },
    [handleNext, handlePrev]
  );

  // Touch & swipe support on mobile
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLElement>) => {
    touchEndX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diff = touchStartX.current - touchEndX.current;

    if (diff > SWIPE_THRESHOLD) {
      handleNext();
    } else if (diff < -SWIPE_THRESHOLD) {
      handlePrev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  }, [handleNext, handlePrev]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4">
      <section
        className="relative w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-sm focus:outline-none"
        aria-roledescription="carousel"
        aria-label="Featured Tech Planet Promotions"
        tabIndex={0}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative w-full overflow-hidden" aria-live={isPaused ? 'polite' : 'off'}>
          {activeBanners.map((slide, index) => (
            <HeroSlideComponent
              key={slide.id || index}
              slide={slide}
              isActive={index === activeIndex}
              isFirst={index === 0}
            />
          ))}

          <HeroControls onNext={handleNext} onPrev={handlePrev} total={totalSlides} />

          <HeroIndicators
            total={totalSlides}
            current={activeIndex}
            onChange={handleDotClick}
          />
        </div>
      </section>
    </div>
  );
}
