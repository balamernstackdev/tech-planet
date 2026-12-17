import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, Star } from 'lucide-react';
import { Button } from '../ui/Button';
import { useCreateReview } from '../../hooks/useReviews';

const reviewSchema = z.object({
  rating: z.number().min(1, 'Please select a rating').max(5),
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title is too long'),
  comment: z.string().min(20, 'Review must be at least 20 characters').max(2000, 'Review is too long'),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

interface WriteReviewModalProps {
  productId: string;
  onClose: () => void;
}

export function WriteReviewModal({ productId, onClose }: WriteReviewModalProps) {
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      title: '',
      comment: '',
    }
  });

  const { mutate: createReview, isPending } = useCreateReview(productId);
  const [hoveredRating, setHoveredRating] = useState(0);
  const selectedRating = watch('rating');

  const onFormSubmit = (data: ReviewFormValues) => {
    createReview(data, {
      onSuccess: () => {
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div 
        className="relative w-full max-w-lg bg-background rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-xl font-bold text-foreground">Write a Review</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full transition-colors">
            <X className="h-5 w-5 text-foreground" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar">
          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            
            {/* Rating Field */}
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">Overall Rating *</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star 
                    key={star} 
                    className={`h-8 w-8 cursor-pointer transition-colors ${
                      star <= (hoveredRating || selectedRating) 
                        ? 'fill-warning text-warning' 
                        : 'text-muted/30 hover:text-warning'
                    }`}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => setValue('rating', star, { shouldValidate: true })}
                  />
                ))}
              </div>
              {errors.rating && <p className="text-danger text-sm mt-1">{errors.rating.message}</p>}
            </div>

            {/* Title Field */}
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">Review Title *</label>
              <input 
                {...register('title')}
                type="text" 
                className={`w-full rounded-md border ${errors.title ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2`} 
                placeholder="Summarize your review" 
              />
              {errors.title && <p className="text-danger text-sm mt-1">{errors.title.message}</p>}
            </div>

            {/* Text Field */}
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">Review *</label>
              <textarea 
                {...register('comment')}
                className={`w-full rounded-md border ${errors.comment ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20'} bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 min-h-[120px] resize-y`} 
                placeholder="What did you like or dislike?" 
              />
              {errors.comment && <p className="text-danger text-sm mt-1">{errors.comment.message}</p>}
            </div>

            {/* Submit */}
            <div className="pt-4 flex gap-3 border-t border-border mt-6">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={isPending}>Cancel</Button>
              <Button type="submit" variant="primary" className="flex-1" disabled={isPending}>
                {isPending ? 'Submitting...' : 'Submit Review'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
