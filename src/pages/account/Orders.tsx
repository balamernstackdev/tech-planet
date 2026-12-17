import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { orderService } from '../../services/orderService';
import type { Order, OrderStatus } from '../../types/order';
import { OrderCard } from '../../components/account/orders/OrderCard';
import { OrderFilters } from '../../components/account/orders/OrderFilters';

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await orderService.getCustomerOrders();
        setOrders(data);
      } catch (error) {
        console.error("Failed to load orders", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(o => 
        o.id.toLowerCase().includes(q) || 
        o.items.some(item => item.productName.toLowerCase().includes(q))
      );
    }

    if (statusFilter !== 'ALL') {
      result = result.filter(o => o.status === statusFilter);
    }

    if (dateFilter !== 'ALL') {
      const now = new Date();
      result = result.filter(o => {
        const orderDate = new Date(o.createdAt);
        const diffTime = Math.abs(now.getTime() - orderDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        switch (dateFilter) {
          case '7_DAYS': return diffDays <= 7;
          case '30_DAYS': return diffDays <= 30;
          case '3_MONTHS': return diffDays <= 90;
          case '6_MONTHS': return diffDays <= 180;
          default: return true;
        }
      });
    }

    // Sort by Latest
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, searchQuery, statusFilter, dateFilter]);

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-secondary/20 rounded"></div>
        <div className="h-32 bg-secondary/20 rounded-xl"></div>
        <div className="h-32 bg-secondary/20 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Order History</h1>
          <p className="text-muted-foreground mt-1">View and track all your recent orders.</p>
        </div>
        <div className="text-sm font-medium text-muted-foreground bg-secondary/10 px-3 py-1.5 rounded-lg border border-border">
          {filteredOrders.length} Order{filteredOrders.length !== 1 ? 's' : ''}
        </div>
      </div>

      <OrderFilters 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        dateFilter={dateFilter}
        setDateFilter={setDateFilter}
      />

      {filteredOrders.length > 0 ? (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <div className="bg-secondary/10 border border-border rounded-xl p-12 text-center">
          <Package className="h-16 w-16 text-muted mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">No orders found</h2>
          <p className="text-muted-foreground mb-6">Looks like you haven't made your first purchase yet.</p>
          <Link to="/products">
            <Button variant="primary">Start Shopping</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
