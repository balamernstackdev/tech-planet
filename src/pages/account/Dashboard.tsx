import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Heart, MapPin, ChevronRight, Award, MessageSquare, Settings, Truck } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { useWishlist } from '../../store/WishlistContext';
import { orderService } from '../../services/orderService';
import { addressService } from '../../services/addressService';
import type { Order } from '../../types/order';
import type { Address } from '../../types/address';
import { Button } from '../../components/ui/Button';

export function Dashboard() {
  const { user } = useAuth();
  const { items: wishlistItems } = useWishlist();
  
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [orders, addresses] = await Promise.all([
          orderService.getCustomerOrders(),
          addressService.getAddresses()
        ]);
        // Only show up to 3 recent orders
        setRecentOrders(orders.slice(0, 3));
        setSavedAddresses(addresses);
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-secondary/20 rounded-xl"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="h-24 bg-secondary/20 rounded-xl"></div>
          <div className="h-24 bg-secondary/20 rounded-xl"></div>
          <div className="h-24 bg-secondary/20 rounded-xl"></div>
          <div className="h-24 bg-secondary/20 rounded-xl"></div>
        </div>
        <div className="h-64 bg-secondary/20 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-border">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
          Hello, {user?.firstName} <span className="text-2xl">👋</span>
        </h1>
        <p className="text-muted-foreground text-lg">Manage your Tech Planet account</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link to="/account/orders" className="bg-secondary/10 border border-border rounded-xl p-5 flex flex-col items-center justify-center gap-3 hover:border-accent hover:shadow-sm transition-all group">
          <div className="h-12 w-12 bg-accent/10 text-accent rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Package className="h-6 w-6" />
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-foreground">{recentOrders.length}</div>
            <div className="text-sm text-muted-foreground font-medium">Orders</div>
          </div>
        </Link>
        
        <Link to="/account/wishlist" className="bg-secondary/10 border border-border rounded-xl p-5 flex flex-col items-center justify-center gap-3 hover:border-accent hover:shadow-sm transition-all group">
          <div className="h-12 w-12 bg-danger/10 text-danger rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Heart className="h-6 w-6" />
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-foreground">{wishlistItems.length}</div>
            <div className="text-sm text-muted-foreground font-medium">Wishlist</div>
          </div>
        </Link>

        <Link to="/account/rewards" className="bg-secondary/10 border border-border rounded-xl p-5 flex flex-col items-center justify-center gap-3 hover:border-accent hover:shadow-sm transition-all group">
          <div className="h-12 w-12 bg-warning/10 text-warning rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Award className="h-6 w-6" />
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-foreground">2,500 pts</div>
            <div className="text-sm text-muted-foreground font-medium">Rewards</div>
          </div>
        </Link>
        
        <Link to="/account/addresses" className="bg-secondary/10 border border-border rounded-xl p-5 flex flex-col items-center justify-center gap-3 hover:border-accent hover:shadow-sm transition-all group">
          <div className="h-12 w-12 bg-success/10 text-success rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <MapPin className="h-6 w-6" />
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-foreground">{savedAddresses.length}</div>
            <div className="text-sm text-muted-foreground font-medium">Addresses</div>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Recent Orders</h2>
            <Link to="/account/orders" className="text-sm font-medium text-accent hover:underline flex items-center">
              View All <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
          
          {recentOrders.length > 0 ? (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="bg-secondary/10 border border-border rounded-xl p-5 hover:border-accent/50 transition-colors">
                  <div className="flex flex-col sm:flex-row gap-5">
                    {/* Only show the first item image for the dashboard card */}
                    <div className="h-24 w-24 bg-white rounded-md flex-shrink-0 border border-border p-2">
                      <img src={order.items[0]?.image} alt={order.items[0]?.productName} className="h-full w-full object-contain" />
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-bold text-foreground line-clamp-1">{order.items[0]?.productName}</h3>
                          <span className={`text-xs px-2 py-1 rounded font-bold whitespace-nowrap ${
                            order.status === 'DELIVERED' ? 'bg-success/10 text-success' : 
                            order.status === 'CANCELLED' ? 'bg-danger/10 text-danger' : 'bg-warning/10 text-warning'
                          }`}>
                            {order.status === 'DELIVERED' ? '✓ Delivered' : order.status.replace('_', ' ')}
                          </span>
                        </div>
                        {order.items.length > 1 && (
                          <p className="text-sm text-muted-foreground mb-2">
                            + {order.items.length - 1} more item{order.items.length - 1 !== 1 ? 's' : ''}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground mb-2">Order #{order.id}</p>
                        <p className="font-bold text-foreground text-lg">₹{order.total.toLocaleString('en-IN')}</p>
                      </div>
                      
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Link to={`/account/orders/${order.id}`}>
                          <Button variant="primary" size="sm">View Order</Button>
                        </Link>
                        {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                          <Link to={`/account/orders/${order.id}/tracking`}>
                            <Button variant="outline" size="sm">Track Order</Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-secondary/10 border border-border rounded-xl p-8 text-center h-[200px] flex flex-col justify-center items-center">
              <Package className="h-12 w-12 text-muted mx-auto mb-3" />
              <p className="font-medium text-foreground">You haven't placed any orders yet.</p>
              <Link to="/products" className="mt-4">
                <Button variant="primary">Start Shopping</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions Sidebar */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Quick Actions</h2>
          <div className="bg-secondary/10 border border-border rounded-xl overflow-hidden divide-y divide-border">
            <Link to="/account/orders" className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors group">
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="font-medium text-foreground">Track Order</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link to="/account/orders" className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors group">
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="font-medium text-foreground">View Orders</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link to="/account/addresses" className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors group">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="font-medium text-foreground">Manage Addresses</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link to="/account/wishlist" className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors group">
              <div className="flex items-center gap-3">
                <Heart className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="font-medium text-foreground">Wishlist</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link to="/account/support" className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors group">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="font-medium text-foreground">Contact Support</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link to="/account/security" className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors group">
              <div className="flex items-center gap-3">
                <Settings className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="font-medium text-foreground">Account Settings</span>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
