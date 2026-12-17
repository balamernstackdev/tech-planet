import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Package, CreditCard, ChevronRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { orderService } from '../../services/orderService';
import type { Order } from '../../types/order';
import { formatCurrency } from '../../utils/currency';

export function OrderSuccess() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        if (!orderNumber) {
          navigate('/');
          return;
        }
        const data = await orderService.getOrderById(orderNumber);
        if (data) {
          setOrder(data);
        } else {
          // Fallback if not found (e.g., accessed randomly)
          navigate('/');
        }
      } catch (error) {
        console.error("Failed to load order", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchOrder();
  }, [orderNumber, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mb-4"></div>
        <p className="text-muted-foreground font-medium">Fetching your order details...</p>
      </div>
    );
  }

  if (!order) return null;

  // Simple mock estimated delivery date (3 days from now)
  const estDelivery = new Date(order.createdAt);
  estDelivery.setDate(estDelivery.getDate() + 3);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-success/10 text-success mb-6 border-4 border-success/20">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="text-3xl font-black text-foreground mb-4">Order Placed Successfully!</h1>
        <p className="text-lg text-muted-foreground">
          Thank you for your purchase. We've sent a confirmation email to your registered email address.
        </p>
      </div>

      <div className="bg-background rounded-2xl border border-border overflow-hidden shadow-sm">
        {/* Header summary */}
        <div className="bg-secondary/10 p-6 flex flex-col sm:flex-row justify-between gap-4 border-b border-border">
          <div>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider mb-1">Order Number</p>
            <p className="text-lg font-bold text-foreground">{order.id}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider mb-1">Estimated Delivery</p>
            <p className="text-lg font-bold text-foreground">
              {estDelivery.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="sm:text-right">
            <Link to={`/account/orders/${order.id}`}>
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                View Order Details
              </Button>
            </Link>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Status Pills */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-success/10 text-success px-3 py-1.5 rounded-md text-sm font-bold">
              <CreditCard className="h-4 w-4" /> Payment: {order.paymentStatus}
            </div>
            <div className="flex items-center gap-2 bg-accent/10 text-accent px-3 py-1.5 rounded-md text-sm font-bold">
              <Package className="h-4 w-4" /> Status: {order.status}
            </div>
          </div>

          {/* Items List */}
          <div>
            <h3 className="text-lg font-bold text-foreground mb-4 border-b border-border pb-2">Items Ordered</h3>
            <div className="space-y-4">
              {order.items.map(item => (
                <div key={item.id} className="flex gap-4">
                  <div className="h-16 w-16 bg-white rounded-md flex-shrink-0 border border-border">
                    <img src={item.image} alt={item.productName} className="h-full w-full object-contain p-1" />
                  </div>
                  <div className="flex-1">
                    <Link to={`/product/${item.productId}`} className="font-medium text-foreground hover:text-accent transition-colors line-clamp-1">
                      {item.productName}
                    </Link>
                    {item.variantAttributes && (
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {Object.values(item.variantAttributes).join(' | ')}
                      </p>
                    )}
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      <p className="font-bold text-foreground">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="bg-secondary/5 rounded-xl p-5 space-y-2 text-sm border border-border">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount</span>
                <span className="font-medium">-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-medium">{order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">GST (18%)</span>
              <span className="font-medium">{formatCurrency(order.tax)}</span>
            </div>
            <div className="pt-3 border-t border-border mt-3 flex justify-between font-black text-lg">
              <span className="text-foreground">Grand Total</span>
              <span className="text-accent">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <Link to="/products">
          <Button variant="primary" size="lg" className="flex items-center gap-2">
            Continue Shopping <ChevronRight className="h-5 w-5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
