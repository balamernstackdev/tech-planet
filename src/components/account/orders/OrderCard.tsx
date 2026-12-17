import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle2, XCircle, RefreshCcw } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { Order } from '../../../types/order';
import { formatCurrency } from '../../../utils/currency';

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  const getStatusDisplay = () => {
    switch (order.status) {
      case 'DELIVERED':
        return { icon: <CheckCircle2 className="h-4 w-4" />, color: 'text-success', bg: 'bg-success/10' };
      case 'CANCELLED':
        return { icon: <XCircle className="h-4 w-4" />, color: 'text-danger', bg: 'bg-danger/10' };
      case 'REFUNDED':
      case 'RETURNED':
        return { icon: <RefreshCcw className="h-4 w-4" />, color: 'text-muted-foreground', bg: 'bg-secondary' };
      case 'PENDING':
      case 'PENDING_PAYMENT':
        return { icon: <Clock className="h-4 w-4" />, color: 'text-warning', bg: 'bg-warning/10' };
      default:
        // Processing, Shipped, Out for delivery
        return { icon: <Package className="h-4 w-4" />, color: 'text-accent', bg: 'bg-accent/10' };
    }
  };

  const statusDisplay = getStatusDisplay();

  return (
    <div className="bg-secondary/10 border border-border rounded-xl p-5 flex flex-col gap-5">
      {/* Order Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div>
            <span className="text-muted-foreground">Order </span>
            <span className="font-bold text-foreground">#{order.id}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Placed: </span>
            <span className="font-medium text-foreground">
              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric'
              })}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Total: </span>
            <span className="font-bold text-foreground">{formatCurrency(order.total)}</span>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold ${statusDisplay.bg} ${statusDisplay.color}`}>
          {statusDisplay.icon}
          <span>{order.status === 'DELIVERED' ? '✓ Delivered' : order.status.replace(/_/g, ' ')}</span>
        </div>
      </div>
      
      {/* Order Items */}
      <div className="space-y-4">
        {order.items.map((item) => (
          <div key={item.id} className="flex gap-4 items-center">
            <div className="h-16 w-16 bg-white rounded-md overflow-hidden flex-shrink-0 border border-border">
              <img src={item.image} alt={item.productName} className="h-full w-full object-contain p-1" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-foreground line-clamp-1">{item.productName}</h3>
              <p className="text-sm text-muted-foreground mt-1">Qty: {item.quantity}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
          <Link to={`/account/orders/${order.id}/tracking`}>
            <Button variant="outline" size="sm" className="border-accent text-accent hover:bg-accent/10">Track Order</Button>
          </Link>
        )}
        <Link to={`/account/orders/${order.id}`}>
          <Button variant="primary" size="sm">View Details</Button>
        </Link>
      </div>
    </div>
  );
}
