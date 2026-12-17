import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { orderService } from '../../services/orderService';
import type { Order, TrackingInfo } from '../../types/order';

interface TrackingEvent {
  status: string;
  date?: string;
  completed: boolean;
}

export function OrderTracking() {
  const { id } = useParams<{ id: string }>();
  
  const [order, setOrder] = useState<Order | null>(null);
  const [tracking, setTracking] = useState<TrackingInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTracking = async () => {
      if (!id) return;
      try {
        const [orderData, trackingData] = await Promise.all([
          orderService.getOrderById(id),
          orderService.getTrackingInfo(id)
        ]);
        setOrder(orderData || null);
        setTracking(trackingData || null);
      } catch (error) {
        console.error("Failed to load tracking data", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchTracking();
  }, [id]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-secondary/20 rounded"></div>
        <div className="h-64 bg-secondary/20 rounded-xl"></div>
      </div>
    );
  }

  if (!order || !tracking) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-foreground mb-4">Unable to load tracking details.</h2>
        <Link to="/account/orders"><Button variant="outline">Back to Orders</Button></Link>
      </div>
    );
  }

  // Define tracking events type and usage
  const events: TrackingEvent[] = (tracking as any).events || [
    { status: 'Order Placed', date: order.createdAt, completed: true },
    { status: 'Processing', date: order.createdAt, completed: true },
    { status: 'Shipped', date: new Date(new Date(order.createdAt).getTime() + 86400000).toISOString(), completed: order.status === 'SHIPPED' || order.status === 'OUT_FOR_DELIVERY' || order.status === 'DELIVERED' },
    { status: 'Out for Delivery', date: new Date(new Date(order.createdAt).getTime() + 172800000).toISOString(), completed: order.status === 'OUT_FOR_DELIVERY' || order.status === 'DELIVERED' },
    { status: 'Delivered', date: new Date(new Date(order.createdAt).getTime() + 200000000).toISOString(), completed: order.status === 'DELIVERED' },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link to={`/account/orders/${order.id}`} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Order
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Track Shipment</h1>
        <p className="text-muted-foreground mt-1">Order #{order.id}</p>
      </div>

      <div className="bg-secondary/10 border border-border rounded-xl p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-6 border-b border-border">
          <div>
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Carrier</p>
            <p className="font-medium text-foreground">{tracking.courier}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Tracking Number</p>
            <p className="font-medium text-foreground">{tracking.trackingNumber}</p>
          </div>
          <div className="col-span-2 md:text-right">
             {tracking.trackingUrl && (
              <a href={tracking.trackingUrl} target="_blank" rel="noopener noreferrer" className="inline-block">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  Track on Carrier <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            )}
          </div>
        </div>

        <div className="pt-8 pl-4">
          <div className="relative border-l-2 border-secondary space-y-8">
            {events.map((event: TrackingEvent, index: number) => (
              <div key={index} className="relative pl-6">
                <div className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 ${
                  event.completed ? 'bg-accent border-accent' : 'bg-background border-secondary'
                }`}>
                  {event.completed && (
                    <svg className="h-full w-full text-white p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div>
                  <h3 className={`font-bold ${event.completed ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {event.status}
                  </h3>
                  {event.completed && event.date && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(event.date).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="bg-secondary/10 border border-border rounded-xl p-6">
        <h3 className="font-bold text-foreground mb-4">Shipment Items</h3>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 items-center">
              <div className="h-16 w-16 bg-white rounded-md overflow-hidden flex-shrink-0 border border-border">
                <img src={item.image} alt={item.productName} className="h-full w-full object-contain p-1" />
              </div>
              <div>
                <p className="font-medium text-foreground">{item.productName}</p>
                <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
