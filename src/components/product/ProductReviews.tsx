import { useState } from 'react';
import { Star, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { WriteReviewModal } from './WriteReviewModal';
import { useProductReviews, useProductRatingSummary, useReviewEligibility } from '../../hooks/useReviews';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'sonner';

interface ProductReviewsProps {
  productId: string;
}

export function ProductReviews({ productId }: ProductReviewsProps) {
  const [filter, setFilter] = useState<'All' | '5' | '4' | '3' | '2' | '1'>('All');
  const [sortBy, setSortBy] = useState<'relevant' | 'newest' | 'highest' | 'lowest'>('relevant');
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { isAuthenticated } = useAuthStore();
  
  const { data: summaryData, isLoading: summaryLoading } = useProductRatingSummary(productId);
  const { data: reviewsData, isLoading: reviewsLoading } = useProductReviews(productId, {
    page,
    limit: 10,
    sort: sortBy
  });
  
  const { data: eligibilityData } = useReviewEligibility(productId);

  const handleWriteReviewClick = () => {
    if (!isAuthenticated) {
      toast.error('Please login to write a review');
      return;
    }
    if (!eligibilityData) {
      toast.error('Only customers who purchased this product can review it');
      return;
    }
    setIsWriteModalOpen(true);
  };

  const rating = summaryData?.averageRating || 0;
  const reviewCount = summaryData?.totalReviews || 0;
  
  // Fallback if no distribution
  const dist = summaryData?.distribution || { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  
  const distribution = [5, 4, 3, 2, 1].map(stars => {
    const count = dist[stars] || 0;
    const pct = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;
    return { stars, count, pct };
  });

  const reviews = reviewsData?.reviews || [];
  
  // Client-side filtering by star since API might not support star filtering directly (or we can add it later)
  const displayedReviews = filter === 'All' 
    ? reviews 
    : reviews.filter((r: any) => r.rating.toString() === filter);

  if (summaryLoading) return <div className="py-12 flex justify-center"><div className="w-8 h-8 rounded-full border-4 border-accent/20 border-t-accent animate-spin" /></div>;

  return (
    <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 w-full">
      {/* Summary Left Column */}
      <div className="w-full lg:w-[300px] xl:w-[320px] shrink-0 space-y-6">
        <div className="flex flex-col items-center justify-center p-8 bg-secondary/30 rounded-xl border border-border">
          <div className="text-5xl font-bold text-foreground mb-2">{rating.toFixed(1)}</div>
          <div className="flex items-center text-warning mb-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className={`h-6 w-6 ${s <= Math.round(rating) ? 'fill-current' : 'text-muted/30'}`} />
            ))}
          </div>
          <div className="text-muted font-medium">{reviewCount} Reviews</div>
        </div>

        <div className="space-y-3">
          {distribution.map((d) => (
            <div key={d.stars} className="flex items-center gap-4 text-sm cursor-pointer group" onClick={() => setFilter(d.stars.toString() as any)}>
              <div className="flex items-center gap-1 w-12 text-foreground font-medium group-hover:text-accent transition-colors">
                {d.stars} <Star className="h-3 w-3 fill-current" />
              </div>
              <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-warning" style={{ width: `${d.pct}%` }} />
              </div>
              <div className="w-10 text-right text-muted">{d.count}</div>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-border">
          <h4 className="font-bold mb-2">Review this product</h4>
          <p className="text-sm text-muted mb-4">Share your thoughts with other customers</p>
          <Button variant="outline" className="w-full" onClick={handleWriteReviewClick}>
            Write a Review
          </Button>
        </div>
      </div>

      {/* Reviews Right Column */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {['All', '5', '4', '3', '2', '1'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  filter === f ? 'bg-accent text-white' : 'bg-secondary text-foreground hover:bg-secondary/70'
                }`}
              >
                {f === 'All' ? 'All Reviews' : `${f} ${f === '1' ? 'Star' : 'Stars'}`}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-sm text-muted font-medium">Sort by:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-secondary/50 border border-border text-foreground text-sm rounded-md px-3 py-1.5 outline-none focus:border-accent"
            >
              <option value="relevant">Most Relevant</option>
              <option value="newest">Newest</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
            </select>
          </div>
        </div>

        <div className="space-y-8">
          {reviewsLoading ? (
             <div className="flex justify-center py-8"><div className="w-6 h-6 rounded-full border-2 border-accent/20 border-t-accent animate-spin" /></div>
          ) : displayedReviews.length === 0 ? (
            <p className="text-muted text-center py-8">No reviews match the selected filter.</p>
          ) : (
            displayedReviews.map((review: any) => (
              <div key={review.id} className="flex flex-col gap-2 pb-8 border-b border-border/50 last:border-0">
                <div className="flex items-center gap-2 text-warning mb-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={`h-4 w-4 ${s <= review.rating ? 'fill-current' : 'text-muted/30'}`} />
                  ))}
                  <span className="text-foreground font-bold ml-2 text-base">{review.title}</span>
                </div>
                
                <p className="text-foreground leading-relaxed text-sm md:text-base">{review.comment}</p>
                
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm">
                  <span className="font-medium text-foreground">{review.user.firstName} {review.user.lastName}</span>
                  <span className="flex items-center gap-1 text-success font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    Verified Purchase
                  </span>
                  <span className="text-muted ml-auto">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}

          {reviewsData?.totalPages > page && (
            <div className="flex justify-center mt-8">
              <Button variant="outline" className="text-sm" onClick={() => setPage(p => p + 1)}>Load More Reviews</Button>
            </div>
          )}
        </div>
      </div>

      {isWriteModalOpen && (
        <WriteReviewModal 
          productId={productId}
          onClose={() => setIsWriteModalOpen(false)} 
        />
      )}
    </div>
  );
}
