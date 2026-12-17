import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function Returns() {
  const [isLoading] = useState(false);
  const returns: any[] = []; // Placeholder for real data

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-secondary/20 rounded"></div>
        <div className="h-32 bg-secondary/20 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Returns & Refunds</h1>
          <p className="text-muted-foreground mt-1">Track your return requests and refund status.</p>
        </div>
      </div>

      {returns.length > 0 ? (
        <div className="space-y-4">
          {returns.map((_, idx) => (
            <div key={idx} className="bg-secondary/10 border border-border rounded-xl p-5">
              {/* Returns Item */}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-secondary/10 border border-border rounded-xl p-12 text-center">
          <RotateCcw className="h-16 w-16 text-muted mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">No return requests found</h2>
          <p className="text-muted-foreground mb-6">You haven't requested any returns yet.</p>
          <Link to="/account/orders">
            <Button variant="outline">View Orders</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
