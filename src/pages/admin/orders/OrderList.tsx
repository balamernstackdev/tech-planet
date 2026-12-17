import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, CheckCircle, Package, Truck, XCircle } from 'lucide-react';
import { adminOrderService } from '../../../services/adminOrderService';
import type { Order } from '../../../types/order';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { AdminSearch } from '../../../components/admin/AdminSearch';
import { ActionMenu } from '../../../components/admin/ActionMenu';
import { formatCurrency } from '../../../utils/currency';
import { Button } from '../../../components/ui/Button';

export function OrderList() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await adminOrderService.getOrders();
        setOrders(data);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    let result = orders;
    
    if (search) {
      const q = search.toLowerCase();
      // Search by ID or mocked customer name/email (since we don't have full customer objects here yet)
      result = result.filter(o => 
        o.id.toLowerCase().includes(q) || 
        o.userId.toLowerCase().includes(q)
      );
    }
    
    if (statusFilter) {
      result = result.filter(o => o.status === statusFilter);
    }
    
    return result;
  }, [orders, search, statusFilter]);

  const columns: ColumnDef<Order>[] = [
    {
      header: 'Order ID',
      cell: (item) => <span className="font-bold text-foreground">{item.id}</span>
    },
    {
      header: 'Date',
      cell: (item) => <span className="text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</span>
    },
    {
      header: 'Total',
      cell: (item) => <span className="font-bold">{formatCurrency(item.total)}</span>
    },
    {
      header: 'Payment',
      cell: (item) => (
        <span className={`px-2 py-1 rounded text-xs font-bold ${
          item.paymentStatus === 'PAID' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
        }`}>
          {item.paymentStatus}
        </span>
      )
    },
    {
      header: 'Status',
      cell: (item) => {
        let color = 'bg-secondary/20 text-muted-foreground';
        if (item.status === 'DELIVERED') color = 'bg-success/10 text-success';
        if (item.status === 'SHIPPED') color = 'bg-accent/10 text-accent';
        if (item.status === 'PROCESSING') color = 'bg-warning/10 text-warning';
        if (item.status === 'CANCELLED') color = 'bg-danger/10 text-danger';

        return (
          <span className={`px-2 py-1 rounded text-xs font-bold ${color}`}>
            {item.status.replace('_', ' ')}
          </span>
        );
      }
    },
    {
      header: 'Actions',
      cell: (item) => (
        <ActionMenu items={[
          { label: 'View Details', icon: Eye, onClick: () => navigate(`/admin/orders/${item.id}`) },
          { label: 'Mark Processing', icon: Package, onClick: () => console.log('process') },
          { label: 'Mark Shipped', icon: Truck, onClick: () => console.log('ship') },
          { label: 'Mark Delivered', icon: CheckCircle, onClick: () => console.log('deliver') },
          { label: 'Cancel Order', icon: XCircle, destructive: true, onClick: () => console.log('cancel') }
        ]} />
      )
    }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black tracking-tight text-foreground">Orders</h1>

      <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex gap-4">
        <AdminSearch onSearch={setSearch} placeholder="Search ID or Customer..." />
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="hidden sm:block text-sm bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PENDING_PAYMENT">Pending Payment</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PROCESSING">Processing</option>
          <option value="SHIPPED">Shipped</option>
          <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>

      <div className="hidden md:block">
        <AdminTable data={filteredOrders} columns={columns} isLoading={isLoading} />
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-40 bg-secondary/20 rounded-xl border border-border"></div>
            ))}
          </div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map(order => (
            <div key={order.id} className="bg-background rounded-xl border border-border p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-foreground">{order.id}</p>
                  <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-bold ${
                  order.status === 'DELIVERED' ? 'bg-success/10 text-success' : 
                  order.status === 'CANCELLED' ? 'bg-danger/10 text-danger' : 
                  order.status === 'SHIPPED' ? 'bg-accent/10 text-accent' : 
                  'bg-warning/10 text-warning'
                }`}>
                  {order.status.replace('_', ' ')}
                </span>
              </div>
              
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Customer:</span>
                <span className="font-medium text-foreground">{order.userId}</span>
              </div>
              
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Total:</span>
                <span className="font-bold text-foreground">{formatCurrency(order.total)}</span>
              </div>
              
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Payment:</span>
                <span className={`font-bold ${order.paymentStatus === 'PAID' ? 'text-success' : 'text-warning'}`}>
                  {order.paymentStatus}
                </span>
              </div>

              <div className="pt-4 border-t border-border">
                <Button variant="outline" className="w-full" onClick={() => navigate(`/admin/orders/${order.id}`)}>
                  View Order Details
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-background rounded-xl border border-border p-8 text-center shadow-sm">
            <Package className="h-12 w-12 text-muted mx-auto mb-3" />
            <p className="font-bold text-foreground mb-1">No orders found</p>
            <p className="text-sm text-muted-foreground">Adjust your filters to see more results.</p>
          </div>
        )}
      </div>
    </div>
  );
}
