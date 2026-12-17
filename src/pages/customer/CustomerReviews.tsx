import { useCustomerReviews, useDeleteReview } from '../../hooks/useReviews';
import { Button } from '../../components/ui/Button';
import { Star, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export function CustomerReviews() {
  const { data: reviews, isLoading } = useCustomerReviews();
  const { mutate: deleteReview, isPending: isDeleting } = useDeleteReview();

  if (isLoading) {
    return <div className="p-8">Loading your reviews...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Reviews</h1>
      </div>

      {!reviews || reviews.length === 0 ? (
        <div className="bg-secondary/30 rounded-lg p-8 text-center border border-border">
          <h3 className="text-lg font-medium mb-2">No reviews yet</h3>
          <p className="text-muted mb-4">You haven't reviewed any products yet.</p>
          <Link to="/customer/orders">
            <Button variant="outline">View Orders</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((review: any) => (
            <div key={review.id} className="bg-background rounded-lg border border-border p-6 flex flex-col sm:flex-row gap-6">
              <div className="w-full sm:w-1/4 shrink-0">
                <Link to={`/products/${review.product?.slug}`} className="group block">
                  <div className="aspect-square bg-secondary/50 rounded-md flex items-center justify-center p-2 mb-3">
                    {review.product?.images?.[0] ? (
                      <img src={review.product.images[0].url} alt={review.product.name} className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-16 h-16 bg-muted/20 rounded-md" />
                    )}
                  </div>
                  <h3 className="font-bold text-sm line-clamp-2 group-hover:text-accent transition-colors">{review.product?.name}</h3>
                </Link>
              </div>

              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex text-warning mb-1">
                      {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'fill-current' : 'text-muted'}`} />)}
                    </div>
                    <h4 className="font-bold">{review.title}</h4>
                  </div>
                  <span className={`px-2 py-1 text-xs uppercase font-bold rounded-full ${
                    review.status === 'APPROVED' ? 'bg-success/10 text-success' :
                    review.status === 'REJECTED' ? 'bg-danger/10 text-danger' :
                    review.status === 'HIDDEN' ? 'bg-muted/10 text-muted-foreground' :
                    'bg-warning/10 text-warning'
                  }`}>
                    {review.status}
                  </span>
                </div>

                <p className="text-muted-foreground text-sm whitespace-pre-wrap">{review.comment}</p>

                <div className="flex justify-between items-center pt-4 border-t border-border">
                  <span className="text-xs text-muted">Submitted on {new Date(review.createdAt).toLocaleDateString()}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" className="h-8 text-xs border-danger text-danger hover:bg-danger hover:text-white" disabled={isDeleting} onClick={() => {
                      if(confirm('Delete this review?')) deleteReview(review.id);
                    }}>
                      <Trash2 className="w-3 h-3 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
