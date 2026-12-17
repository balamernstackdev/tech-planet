import { useState } from 'react';
import { useAdminReviews, useModerateReview } from '../../../hooks/useReviews';
import { Button } from '../../../components/ui/Button';
import { Star, CheckCircle, XCircle, EyeOff, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ReviewList() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>('');
  
  const { data, isLoading } = useAdminReviews({ page, limit: 20, status: status || undefined });
  const { mutate: moderate, isPending } = useModerateReview();

  const handleAction = (id: string, action: 'approve' | 'reject' | 'hide') => {
    if (confirm(`Are you sure you want to ${action} this review?`)) {
      moderate({ id, action });
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading reviews...</div>;
  }

  const reviews = data?.reviews || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Review Management</h1>
      </div>

      <div className="bg-background rounded-lg border border-border overflow-hidden">
        <div className="p-4 border-b border-border flex justify-between items-center bg-secondary/30">
          <div className="flex gap-2">
            <select 
              value={status} 
              onChange={e => { setStatus(e.target.value); setPage(1); }}
              className="px-3 py-1.5 rounded-md border border-border bg-background text-sm"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="HIDDEN">Hidden</option>
            </select>
          </div>
          <span className="text-sm font-medium text-muted">Total: {data?.total || 0}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Review</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reviews.map((review: any) => (
                <tr key={review.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-4 py-3 font-medium">
                    {review.user.firstName} {review.user.lastName}
                    <div className="text-xs text-muted font-normal">{review.user.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="line-clamp-2 w-48">{review.product?.name}</div>
                    <div className="text-xs text-muted">{review.product?.sku}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex text-warning">
                      {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'fill-current' : 'text-muted'}`} />)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-xs mb-1">{review.title}</div>
                    <div className="text-xs text-muted line-clamp-2 max-w-xs">{review.comment}</div>
                    <div className="text-xs text-muted mt-1">{new Date(review.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded-full ${
                      review.status === 'APPROVED' ? 'bg-success/10 text-success' :
                      review.status === 'REJECTED' ? 'bg-danger/10 text-danger' :
                      review.status === 'HIDDEN' ? 'bg-muted/10 text-muted-foreground' :
                      'bg-warning/10 text-warning'
                    }`}>
                      {review.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/admin/reviews/${review.id}`}>
                        <Button variant="outline" className="h-8 w-8 p-0" title="View details">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      {review.status !== 'APPROVED' && (
                        <Button variant="outline" className="h-8 w-8 p-0 border-success text-success" title="Approve" onClick={() => handleAction(review.id, 'approve')} disabled={isPending}>
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      {review.status !== 'REJECTED' && (
                        <Button variant="outline" className="h-8 w-8 p-0 border-danger text-danger" title="Reject" onClick={() => handleAction(review.id, 'reject')} disabled={isPending}>
                          <XCircle className="h-4 w-4" />
                        </Button>
                      )}
                      {review.status !== 'HIDDEN' && (
                        <Button variant="outline" className="h-8 w-8 p-0" title="Hide" onClick={() => handleAction(review.id, 'hide')} disabled={isPending}>
                          <EyeOff className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {reviews.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted">No reviews found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {data?.totalPages > 1 && (
          <div className="p-4 border-t border-border flex justify-between items-center">
            <Button variant="outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</Button>
            <span className="text-sm">Page {page} of {data.totalPages}</span>
            <Button variant="outline" onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages}>Next</Button>
          </div>
        )}
      </div>
    </div>
  );
}
