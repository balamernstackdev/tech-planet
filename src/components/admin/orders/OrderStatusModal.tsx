import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { OrderStatus } from '../../../types/order';

interface OrderStatusModalProps {
  currentStatus: OrderStatus;
  newStatus: OrderStatus;
  onClose: () => void;
  onConfirm: (status: OrderStatus, trackingInfo?: { trackingNumber: string; courier: string; trackingUrl: string }) => Promise<void>;
}

export function OrderStatusModal({ currentStatus, newStatus, onClose, onConfirm }: OrderStatusModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [courier, setCourier] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [error, setError] = useState('');

  const isShipped = newStatus === 'SHIPPED';

  const handleSubmit = async () => {
    setError('');
    
    if (isShipped && !trackingNumber.trim()) {
      setError('Tracking number is required when marking as shipped.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onConfirm(newStatus, isShipped ? { trackingNumber, courier, trackingUrl } : undefined);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="bg-background border border-border rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-bold text-foreground">Update Order Status</h2>
          <button onClick={onClose} className="p-1 rounded-md text-muted-foreground hover:bg-secondary/20 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Current Status:</span>
            <span className="font-bold text-foreground px-2 py-1 rounded bg-secondary/10">{currentStatus.replace('_', ' ')}</span>
          </div>
          
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">New Status:</span>
            <span className="font-bold text-accent px-2 py-1 rounded bg-accent/10">{newStatus.replace('_', ' ')}</span>
          </div>

          {isShipped && (
            <div className="pt-4 border-t border-border space-y-4">
              <p className="text-sm font-bold text-foreground">Tracking Information (Required)</p>
              
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Tracking Number *</label>
                <input 
                  type="text" 
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="e.g. TRK123456789"
                />
              </div>
              
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Courier (Optional)</label>
                <input 
                  type="text" 
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                  className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="e.g. FedEx"
                />
              </div>
              
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Tracking URL (Optional)</label>
                <input 
                  type="url" 
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                  className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="https://..."
                />
              </div>
            </div>
          )}

          {error && <p className="text-sm text-danger">{error}</p>}
        </div>

        <div className="p-4 border-t border-border bg-secondary/5 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Updating...' : 'Update Status'}
          </Button>
        </div>
      </div>
    </div>
  );
}
