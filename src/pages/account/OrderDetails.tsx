import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Download, RefreshCw, ExternalLink, ShoppingBag, Headset } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { orderService } from '../../services/orderService';
import type { Order, OrderTimelineEvent, TrackingInfo } from '../../types/order';
import { OrderTimeline } from '../../components/account/orders/OrderTimeline';
import { formatCurrency } from '../../utils/currency';
import { useCart } from '../../store/CartContext';

export function OrderDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  
  const [order, setOrder] = useState<Order | null>(null);
  const [timeline, setTimeline] = useState<OrderTimelineEvent[]>([]);
  const [tracking, setTracking] = useState<TrackingInfo | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  const fetchOrderData = async (showRefreshLoader = false) => {
    if (!id) return;
    try {
      if (showRefreshLoader) setIsRefreshing(true);
      
      const [orderData, timelineData, trackingData] = await Promise.all([
        orderService.getOrderById(id),
        orderService.getOrderTimeline(id),
        orderService.getTrackingInfo(id)
      ]);
      
      setOrder(orderData || null);
      setTimeline(timelineData || []);
      setTracking(trackingData || null);
    } catch (error) {
      console.error("Failed to load order data", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrderData();
  }, [id]);

  const handleCancel = async () => {
    if (!order || !id) return;
    if (confirm('Cancel this order?\nThis action may not be reversible.')) {
      try {
        setIsCancelling(true);
        await orderService.cancelOrder(id);
        // Optimistic update
        setOrder({ ...order, status: 'CANCELLED' });
        fetchOrderData(); // refresh timeline
        alert('Order cancelled successfully.');
      } catch (error: any) {
        alert(error.message || 'Failed to cancel order');
      } finally {
        setIsCancelling(false);
      }
    }
  };

  const handleBuyAgain = async () => {
    if (!order) return;
    setIsReordering(true);
    try {
      // Re-add eligible products to cart
      order.items.forEach(item => {
        addItem({
          productId: item.productId,
          variantId: item.variantId ?? null,
          quantity: item.quantity,
        });
      });
      navigate('/cart');
    } finally {
      setIsReordering(false);
    }
  };

  if (isLoading) {
    return <div className="animate-pulse space-y-6">
      <div className="h-8 w-48 bg-secondary/20 rounded"></div>
      <div className="h-64 bg-secondary/20 rounded-xl"></div>
    </div>;
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-foreground mb-4">Unable to load this order.</h2>
        <Link to="/account/orders"><Button variant="outline">Back to Orders</Button></Link>
      </div>
    );
  }

  const isCancelled = order.status === 'CANCELLED';
  const isRefunded = order.status === 'REFUNDED';
  const canCancel = ['PENDING', 'PENDING_PAYMENT', 'CONFIRMED', 'PROCESSING'].includes(order.status);
  
  // Use mock address if order.shippingAddress snapshot isn't available yet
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/account/orders" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Orders
        </Link>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => fetchOrderData(true)} 
          disabled={isRefreshing}
          className="text-xs py-1 h-auto flex items-center gap-1.5"
        >
          <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} /> Refresh Status
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Order #{order.id}</h1>
          <p className="text-muted-foreground mt-1">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="flex items-center gap-2" onClick={() => alert(`Downloading Invoice for ${order.id}...`)}>
            <Download className="h-4 w-4" /> Invoice
          </Button>
          <Button variant="outline" size="sm" className="flex items-center gap-2" onClick={() => navigate(`/account/support/create?orderId=${order.id}`)}>
            <Headset className="h-4 w-4" /> Need Help?
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Column: Timeline & Items */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Status Timeline */}
          <div className="bg-secondary/10 border border-border rounded-xl p-6">
            <div className="flex justify-between items-start mb-6">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                {isCancelled ? <span className="text-danger">Order Cancelled</span> : 
                 isRefunded ? <span className="text-muted-foreground">Order Refunded</span> :
                 order.status === 'DELIVERED' ? <span className="text-success">Delivered</span> :
                 <span className="text-warning">In Progress</span>}
              </h3>
              {canCancel && (
                <Button variant="outline" size="sm" onClick={handleCancel} disabled={isCancelling} className="text-danger border-danger/30 hover:bg-danger/10">
                  {isCancelling ? 'Cancelling...' : 'Cancel Order'}
                </Button>
              )}
            </div>
            
            <OrderTimeline events={timeline} currentStatus={order.status} />

            {/* Tracking Info if available */}
            {tracking && tracking.trackingNumber && !isCancelled && !isRefunded && (
              <div className="mt-6 pt-6 border-t border-border bg-secondary/5 -mx-6 -mb-6 p-6 rounded-b-xl flex flex-wrap gap-6 justify-between items-center">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Logistics Partner</p>
                  <p className="font-medium text-foreground">{tracking.courier}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Tracking Number</p>
                  <p className="font-medium text-foreground">{tracking.trackingNumber}</p>
                </div>
                {tracking.trackingUrl && (
                  <div>
                    <a href={tracking.trackingUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        Track Shipment <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Products */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-foreground">Items in this order</h2>
              <Button variant="primary" size="sm" onClick={handleBuyAgain} disabled={isReordering} className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" /> Buy Again
              </Button>
            </div>
            <div className="bg-secondary/10 border border-border rounded-xl overflow-hidden divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="p-4 flex gap-4">
                  <div className="h-20 w-20 bg-white rounded-md flex-shrink-0 border border-border">
                    <img src={item.image} alt={item.productName} className="h-full w-full object-contain p-2" />
                  </div>
                  <div className="flex-1 flex flex-col sm:flex-row justify-between gap-4">
                    <div>
                      <Link to={`/product/${item.productId}`} className="font-medium text-foreground hover:text-accent transition-colors line-clamp-1">
                        {item.productName}
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1">SKU: {item.productId.substring(0, 8)}</p>
                      {item.variantAttributes && (
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {Object.entries(item.variantAttributes).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground mt-0.5">Qty: {item.quantity}</p>
                      {order.status === 'DELIVERED' && (
                        <Link to={`/product/${item.productId}#reviews`} className="text-sm text-accent hover:underline mt-2 inline-block font-medium">
                          Write a Review
                        </Link>
                      )}
                    </div>
                    <div className="font-bold text-foreground whitespace-nowrap text-right">
                      <div className="text-sm text-muted-foreground font-normal mb-1">{formatCurrency(item.price)} × {item.quantity}</div>
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Order Details Sidebar */}
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-secondary/10 border border-border rounded-xl p-5">
            <h3 className="font-bold text-foreground mb-4">Price Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium text-foreground">{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="font-medium text-success">-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium text-foreground">{order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span className="font-medium text-foreground">{formatCurrency(order.tax)}</span>
              </div>
              <div className="pt-3 border-t border-border flex justify-between font-bold text-lg">
                <span className="text-foreground">Total</span>
                <span className="text-accent">{formatCurrency(order.total)}</span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">Payment Information</p>
              <div className="flex justify-between items-center mt-2">
                <p className="font-medium text-foreground">{order.paymentMethod}</p>
                <span className={`text-xs px-2 py-0.5 rounded font-bold ${order.paymentStatus === 'PAID' ? 'bg-success/10 text-success' : order.paymentStatus === 'REFUNDED' ? 'bg-secondary text-muted-foreground' : 'bg-warning/10 text-warning'}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Info Snapshot */}
          <div className="bg-secondary/10 border border-border rounded-xl p-5 space-y-4">
            <div>
              <h3 className="font-bold text-foreground flex items-center gap-2 mb-3">
                <MapPin className="h-4 w-4" /> Delivery Address
              </h3>
              <div className="text-sm text-muted-foreground ml-6 space-y-0.5">
                <p className="font-bold text-foreground mb-1">{address.fullName}</p>
                <p>{address.addressLine1}</p>
                {address.addressLine2 && <p>{address.addressLine2}</p>}
                <p>{address.city}, {address.state} - {address.postalCode}</p>
                <p className="mt-2">Phone: {address.phone}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
