import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Truck, Settings } from 'lucide-react';
import { adminOrderService, VALID_STATUS_TRANSITIONS } from '../../../services/adminOrderService';
import { orderService } from '../../../services/orderService';
import type { Order, OrderStatus, OrderTimelineEvent } from '../../../types/order';
import { OrderTimeline } from '../../../components/account/orders/OrderTimeline';
import { OrderStatusModal } from '../../../components/admin/orders/OrderStatusModal';
import { formatCurrency } from '../../../utils/currency';
import { Button } from '../../../components/ui/Button';

export function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [timeline, setTimeline] = useState<OrderTimelineEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal State
  const [targetStatus, setTargetStatus] = useState<OrderStatus | null>(null);

  const fetchOrderData = async () => {
    if (!id) return;
    try {
      const [orderData, timelineData] = await Promise.all([
        adminOrderService.getOrder(id),
        orderService.getOrderTimeline(id)
      ]);
      setOrder(orderData);
      setTimeline(timelineData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderData();
  }, [id]);

  const handleStatusChange = async (newStatus: OrderStatus, trackingInfo?: any) => {
    if (!order) return;
    await adminOrderService.updateOrderStatus(order.id, newStatus, trackingInfo);
    // Refresh to get new timeline and status
    await fetchOrderData();
  };

  if (isLoading) return <div className="animate-pulse h-96 bg-secondary/20 rounded-xl"></div>;
  if (!order) return <div className="p-8 text-center"><p className="font-bold text-lg">Order not found</p></div>;

  const validTransitions = VALID_STATUS_TRANSITIONS[order.status] || [];
  
  const address = order.shippingAddress || {
    fullName: 'Rahul Kumar',
    phone: '+91 9876543210',
    addressLine1: '123 Main Street',
    city: 'Madurai',
    state: 'Tamil Nadu',
    postalCode: '625001',
    country: 'India'
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24">
      {targetStatus && (
        <OrderStatusModal 
          currentStatus={order.status}
          newStatus={targetStatus}
          onClose={() => setTargetStatus(null)}
          onConfirm={handleStatusChange}
        />
      )}

      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-4">
          <Link to="/admin/orders" className="p-2 rounded-full hover:bg-secondary/20 text-muted-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-3">
              Order {order.id}
              <span className={`px-2 py-1 rounded text-xs font-bold ${
                order.status === 'DELIVERED' ? 'bg-success/10 text-success' : 
                order.status === 'CANCELLED' ? 'bg-danger/10 text-danger' : 
                'bg-accent/10 text-accent uppercase'
              }`}>
                {order.status.replace('_', ' ')}
              </span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Placed on {new Date(order.createdAt).toLocaleString()}</p>
          </div>
        </div>
        
        {/* Admin Actions */}
        <div className="flex items-center gap-2">
          {validTransitions.map(newStatus => (
            <Button 
              key={newStatus} 
              size="sm" 
              variant={newStatus === 'CANCELLED' ? 'outline' : 'primary'}
              className={newStatus === 'CANCELLED' ? 'text-danger border-danger/30 hover:bg-danger/10' : ''}
              onClick={() => setTargetStatus(newStatus)}
            >
              Mark as {newStatus.replace('_', ' ')}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-background rounded-xl border border-border p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-lg text-foreground border-b border-border pb-2">Order Items</h3>
            <div className="space-y-4">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="h-16 w-16 bg-white rounded-md flex-shrink-0 border border-border">
                    <img src={item.image} alt={item.productName} className="h-full w-full object-contain p-1" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground line-clamp-1">{item.productName}</p>
                    <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-foreground">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="border-t border-border pt-4 space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{formatCurrency(order.shipping)}</span></div>
              <div className="flex justify-between"><span>GST</span><span>{formatCurrency(order.tax)}</span></div>
              <div className="flex justify-between font-bold text-foreground text-base pt-2">
                <span>Total</span><span className="text-accent">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-background rounded-xl border border-border p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-lg text-foreground border-b border-border pb-2 flex items-center gap-2">
              <Truck className="h-5 w-5 text-accent" /> Timeline
            </h3>
            <div className="pt-2">
              <OrderTimeline events={timeline} currentStatus={order.status} />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-background rounded-xl border border-border p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-lg text-foreground border-b border-border pb-2">Customer & Shipping</h3>
            <div className="text-sm text-muted-foreground space-y-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider mb-1">Customer ID</p>
                <p className="font-medium text-foreground">{order.userId}</p>
              </div>
              
              <div className="pt-2">
                <p className="text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-accent" /> Delivery Address
                </p>
                <div className="space-y-0.5 mt-1">
                  <p className="font-bold text-foreground">{address.fullName}</p>
                  <p>{address.addressLine1}</p>
                  {address.addressLine2 && <p>{address.addressLine2}</p>}
                  <p>{address.city}, {address.state} - {address.postalCode}</p>
                  <p className="mt-1 font-medium text-foreground">{address.phone}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-background rounded-xl border border-border p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-lg text-foreground border-b border-border pb-2 flex items-center gap-2">
              <Settings className="h-5 w-5 text-accent" /> Payment Information
            </h3>
            <div className="text-sm text-muted-foreground space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-xs font-bold uppercase tracking-wider">Method</p>
                <p className="font-medium text-foreground">{order.paymentMethod}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-xs font-bold uppercase tracking-wider">Status</p>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  order.paymentStatus === 'PAID' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
