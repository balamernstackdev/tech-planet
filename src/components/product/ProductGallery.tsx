import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';

interface ProductGalleryProps {
  images: Array<string | { url?: string } | null | undefined>;
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const fallbackImage = '/images/placeholders/product-fallback.png';
  const normalizedImages = (Array.isArray(images) ? images : [])
    .map((img) => (typeof img === 'string' ? img : img?.url || ''))
    .filter((url): url is string => Boolean(url && url.trim() !== ''));

  const displayImages = normalizedImages.length > 0 ? normalizedImages : [fallbackImage];

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') handlePrev();
    if (e.key === 'ArrowRight') handleNext();
    if (e.key === 'Escape') setIsFullscreen(false);
  };

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEndHandler = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe) {
      handleNext();
    }
    if (isRightSwipe) {
      handlePrev();
    }
  };

  return (
    <div className="flex flex-col md:flex-row-reverse gap-4 select-none">
      {/* Main Image */}
      <div 
        className="relative flex-1 aspect-square md:aspect-auto md:h-[500px] lg:h-[600px] bg-secondary/30 rounded-xl overflow-hidden group"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEndHandler}
      >
        <img
          src={displayImages[activeIndex]}
          alt={`${productName} - Image ${activeIndex + 1}`}
          className="w-full h-full object-contain cursor-zoom-in p-4"
          onClick={() => setIsFullscreen(true)}
        />
        
        {/* Mobile image counter */}
        <div className="absolute bottom-4 right-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium md:hidden">
          {activeIndex + 1} / {displayImages.length}
        </div>

        {/* Desktop Expand Icon */}
        <button
          onClick={() => setIsFullscreen(true)}
          className="absolute top-4 right-4 bg-background/80 backdrop-blur-md p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hidden md:block hover:bg-background"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Thumbnails */}
      <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto custom-scrollbar pb-2 md:pb-0 md:pr-2 md:w-24 lg:w-28 flex-shrink-0">
        {displayImages.map((img, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className={`relative flex-shrink-0 aspect-square w-20 md:w-full rounded-xl overflow-hidden border-2 transition-all duration-300 group ${
              activeIndex === idx ? 'border-accent shadow-md scale-[1.02]' : 'border-transparent hover:border-accent/40 bg-secondary/20 hover:bg-secondary/40'
            }`}
          >
            <img src={img} alt="" className="w-full h-full object-contain p-2 group-hover:scale-110 transition-transform duration-300" />
          </button>
        ))}
      </div>

      {/* Fullscreen Viewer Modal */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center animate-in fade-in duration-200"
          onKeyDown={handleKeyDown}
          tabIndex={0}
          autoFocus
        >
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-4 right-4 md:top-6 md:right-6 text-white/70 hover:text-white p-2 z-50 transition-colors"
          >
            <X className="h-8 w-8" />
          </button>

          <button
            onClick={handlePrev}
            className="absolute left-4 md:left-8 text-white/50 hover:text-white p-4 z-50 transition-colors"
          >
            <ChevronLeft className="h-10 w-10 md:h-16 md:w-16" />
          </button>

          <img
            src={displayImages[activeIndex]}
            alt={`${productName} - Fullscreen ${activeIndex + 1}`}
            className="max-w-[90vw] max-h-[90vh] object-contain transition-transform duration-300"
          />

          <button
            onClick={handleNext}
            className="absolute right-4 md:right-8 text-white/50 hover:text-white p-4 z-50 transition-colors"
          >
            <ChevronRight className="h-10 w-10 md:h-16 md:w-16" />
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {displayImages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 w-2 rounded-full transition-all ${
                  activeIndex === idx ? 'bg-white w-6' : 'bg-white/40 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
