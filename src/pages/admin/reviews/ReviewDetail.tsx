import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { Star, ArrowLeft, CheckCircle, XCircle, EyeOff } from 'lucide-react';
import { reviewService } from '../../../services/reviewService';
import { toast } from 'sonner';

export function ReviewDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [review, setReview] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      reviewService.getAdminReviewById(id).then(data => {
        setReview(data);
        setIsLoading(false);
      }).catch(() => {
        toast.error('Failed to load review');
        navigate('/admin/reviews');
      });
    }
  }, [id, navigate]);

  const handleAction = async (action: 'approve' | 'reject' | 'hide') => {
    try {
      const updated = await reviewService.moderateReview(review.id, action);
      setReview(updated);
      toast.success(`Review ${action}d successfully`);
    } catch (e) {
      toast.error('Action failed');
    }
  };

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!review) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/admin/reviews')} className="h-10 w-10 p-0 rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Review Details</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-lg font-bold mb-4">Customer Information</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Name</span>
                <span className="font-medium">{review.user.firstName} {review.user.lastName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Email</span>
                <span className="font-medium">{review.user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Customer ID</span>
                <span className="font-medium font-mono text-xs">{review.user.id}</span>
              </div>
            </div>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-lg font-bold mb-4">Product Information</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Name</span>
                <span className="font-medium line-clamp-1">{review.product.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">SKU</span>
                <span className="font-medium font-mono text-xs">{review.product.sku}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Product ID</span>
                <span className="font-medium font-mono text-xs">{review.product.id}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-background rounded-lg border border-border p-6 space-y-6">
          <div className="flex justify-between items-start">
            <h2 className="text-lg font-bold">Review Content</h2>
            <span className={`px-2 py-1 text-xs uppercase font-bold rounded-full ${
              review.status === 'APPROVED' ? 'bg-success/10 text-success' :
              review.status === 'REJECTED' ? 'bg-danger/10 text-danger' :
              review.status === 'HIDDEN' ? 'bg-muted/10 text-muted-foreground' :
              'bg-warning/10 text-warning'
            }`}>
              {review.status}
            </span>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="text-xs text-muted mb-1">Rating</div>
              <div className="flex text-warning">
                {[1,2,3,4,5].map(s => <Star key={s} className={`w-5 h-5 ${s <= review.rating ? 'fill-current' : 'text-muted'}`} />)}
              </div>
            </div>
            
            <div>
              <div className="text-xs text-muted mb-1">Title</div>
              <div className="font-medium">{review.title || 'No Title'}</div>
            </div>
            
            <div>
              <div className="text-xs text-muted mb-1">Comment</div>
              <div className="text-sm bg-secondary/30 p-3 rounded-md whitespace-pre-wrap">{review.comment}</div>
            </div>

            <div>
              <div className="text-xs text-muted mb-1">Submitted On</div>
              <div className="text-sm font-medium">{new Date(review.createdAt).toLocaleString()}</div>
            </div>
          </div>

          <div className="pt-6 border-t border-border flex flex-col gap-3">
            <h3 className="text-sm font-bold">Moderation Actions</h3>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1 border-success text-success hover:bg-success hover:text-white" 
                disabled={review.status === 'APPROVED'}
                onClick={() => handleAction('approve')}
              >
                <CheckCircle className="w-4 h-4 mr-2" /> Approve
              </Button>
              <Button 
                variant="outline" 
                className="flex-1 border-danger text-danger hover:bg-danger hover:text-white" 
                disabled={review.status === 'REJECTED'}
                onClick={() => handleAction('reject')}
              >
                <XCircle className="w-4 h-4 mr-2" /> Reject
              </Button>
              <Button 
                variant="outline" 
                className="flex-1" 
                disabled={review.status === 'HIDDEN'}
                onClick={() => handleAction('hide')}
              >
                <EyeOff className="w-4 h-4 mr-2" /> Hide
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
