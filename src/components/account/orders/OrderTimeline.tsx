import { CheckCircle2, Clock, Package, Truck, Home, XCircle, RefreshCcw } from 'lucide-react';
import type { OrderTimelineEvent, OrderStatus } from '../../../types/order';

interface OrderTimelineProps {
  events: OrderTimelineEvent[];
  currentStatus: OrderStatus;
}

export function OrderTimeline({ events, currentStatus }: OrderTimelineProps) {
  
  const getIconForStatus = (status: OrderStatus, completed: boolean) => {
    if (!completed) return <div className="h-2 w-2 rounded-full bg-muted-foreground" />;
    
    switch (status) {
      case 'DELIVERED':
        return <Home className="h-4 w-4" />;
      case 'OUT_FOR_DELIVERY':
      case 'SHIPPED':
        return <Truck className="h-4 w-4" />;
      case 'PACKED':
      case 'PROCESSING':
        return <Package className="h-4 w-4" />;
      case 'CANCELLED':
        return <XCircle className="h-4 w-4 text-white" />;
      case 'REFUNDED':
        return <RefreshCcw className="h-4 w-4 text-white" />;
      default:
        return <CheckCircle2 className="h-4 w-4" />;
    }
  };

  const getColorClass = (status: OrderStatus, completed: boolean) => {
    if (status === 'CANCELLED' || status === 'REFUNDED') return 'bg-danger text-white border-danger';
    if (!completed) return 'bg-background text-muted-foreground border-border';
    if (status === 'DELIVERED') return 'bg-success text-white border-success';
    return 'bg-accent text-white border-accent';
  };

  const isCancelledFlow = currentStatus === 'CANCELLED' || currentStatus === 'REFUNDED';

  return (
    <div className="relative space-y-6">
      {events.map((event, index) => {
        const isLast = index === events.length - 1;
        const colorClass = getColorClass(event.status, event.completed);
        
        return (
          <div key={event.id} className="relative flex gap-4 items-start">
            {!isLast && (
              <div 
                className={`absolute left-4 top-8 bottom-[-24px] w-0.5 -ml-px ${
                  event.completed && !isCancelledFlow ? 'bg-accent' : 'bg-border'
                }`}
              />
            )}
            
            <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 flex-shrink-0 ${colorClass}`}>
              {getIconForStatus(event.status, event.completed)}
            </div>
            
            <div className="flex-1 pt-1">
              <h4 className={`text-sm font-bold ${event.completed ? 'text-foreground' : 'text-muted-foreground'}`}>
                {event.title}
              </h4>
              {event.description && (
                <p className="text-xs text-muted-foreground mt-0.5">{event.description}</p>
              )}
              {event.timestamp && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {new Date(event.timestamp).toLocaleString('en-IN', {
                    day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'
                  })}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
