import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { couponService } from '../../../services/couponService';
import type { Coupon } from '../../../types/coupon';
import { Button } from '../../../components/ui/Button';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { ArrowLeft, Edit, Calendar, TrendingDown, Users, Tag, AlertTriangle } from 'lucide-react';

export function CouponDetail() {
  const { id } = useParams<{ id: string }>();
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      couponService.getCouponById(id).then(data => {
        setCoupon(data);
        setIsLoading(false);
      });
    }
  }, [id]);

  if (isLoading) {
    return <div className="animate-pulse h-96 bg-secondary/20 rounded-xl"></div>;
  }

  if (!coupon) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold mb-4">Coupon Not Found</h2>
        <Link to="/admin/coupons">
          <Button variant="primary">Return to Coupons</Button>
        </Link>
      </div>
    );
  }

  // Mock Usage History
  const mockUsageHistory = [
    { id: 'use_1', orderId: 'ORD-1001', customerName: 'John Doe', discountAmount: 500, orderValue: 5000, usedAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 'use_2', orderId: 'ORD-1002', customerName: 'Jane Smith', discountAmount: 150, orderValue: 1500, usedAt: new Date(Date.now() - 172800000).toISOString() },
  ];

  const usageColumns: ColumnDef<any>[] = [
    { header: 'Order ID', cell: item => <Link to={`/admin/orders/${item.orderId}`} className="text-accent hover:underline font-medium">{item.orderId}</Link> },
    { header: 'Customer', cell: item => item.customerName },
    { header: 'Order Value', cell: item => `₹${item.orderValue}` },
    { header: 'Discount', cell: item => <span className="text-success font-bold">-₹{item.discountAmount}</span> },
    { header: 'Used At', cell: item => new Date(item.usedAt).toLocaleString() },
  ];

  const isActive = coupon.status === 'ACTIVE' && new Date(coupon.expiresAt) > new Date() && new Date(coupon.startsAt) <= new Date();

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Link to="/admin/coupons">
            <Button variant="outline" size="sm" className="w-10 h-10 p-0 rounded-full"><ArrowLeft className="w-5 h-5"/></Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black tracking-tight text-foreground">{coupon.code}</h1>
              <span className={`px-2 py-1 rounded text-xs font-bold ${
                isActive ? 'bg-success/10 text-success' : 
                coupon.status === 'SCHEDULED' ? 'bg-accent/10 text-accent' : 
                'bg-secondary/20 text-muted-foreground'
              }`}>
                {coupon.status}
              </span>
            </div>
            <p className="text-muted-foreground mt-1 font-medium">{coupon.name}</p>
          </div>
        </div>
        <Link to={`/admin/coupons/edit/${coupon.id}`}>
          <Button variant="primary" className="flex items-center gap-2"><Edit className="w-4 h-4"/> Edit Coupon</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><TrendingDown className="text-accent w-5 h-5"/> Coupon Details</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Discount</p>
                <p className="text-2xl font-black text-foreground mt-1">
                  {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                </p>
                {coupon.maximumDiscount && <p className="text-xs text-muted-foreground mt-1">Up to ₹{coupon.maximumDiscount}</p>}
              </div>
              
              <div>
                <p className="text-sm font-medium text-muted-foreground">Minimum Order</p>
                <p className="text-lg font-bold text-foreground mt-1">
                  {coupon.minimumOrderValue ? `₹${coupon.minimumOrderValue}` : 'None'}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Maximum Order</p>
                <p className="text-lg font-bold text-foreground mt-1">
                  {coupon.maximumOrderValue ? `₹${coupon.maximumOrderValue}` : 'None'}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <h4 className="font-bold text-sm mb-3">Rules & Eligibility</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">Scope:</span>
                  <span className="text-muted-foreground">{coupon.scope.replace('_', ' ')}</span>
                </li>
                {coupon.firstOrderOnly && (
                  <li className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                    <span className="font-medium text-foreground">Restricted to first-time customers only</span>
                  </li>
                )}
                {coupon.excludeSaleItems && (
                  <li className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                    <span className="font-medium text-foreground">Excludes items already on sale</span>
                  </li>
                )}
                <li className="flex items-center gap-2">
                  <span className="font-medium text-foreground ml-6">Combinable:</span>
                  <span className="text-muted-foreground">{coupon.allowCombination ? 'Yes' : 'No'}</span>
                </li>
              </ul>
            </div>
            
            {coupon.description && (
              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-sm font-medium text-muted-foreground mb-1">Description</p>
                <p className="text-sm">{coupon.description}</p>
              </div>
            )}
          </div>

          <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
            <h3 className="font-bold text-lg mb-4">Recent Usage History</h3>
            <AdminTable data={mockUsageHistory} columns={usageColumns} isLoading={false} />
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Calendar className="text-accent w-5 h-5"/> Validity Period</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-1">Starts</p>
                <p className="font-medium text-foreground">{new Date(coupon.startsAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-1">Expires</p>
                <p className="font-medium text-foreground">{new Date(coupon.expiresAt).toLocaleString()}</p>
              </div>
              {/* Progress bar logic if active */}
              {coupon.status !== 'DRAFT' && coupon.status !== 'DISABLED' && (
                <div className="pt-2 border-t border-border">
                  <div className="w-full bg-secondary rounded-full h-2 mt-2">
                    <div 
                      className="bg-accent h-2 rounded-full" 
                      style={{ 
                        width: Math.min(100, Math.max(0, 
                          (Date.now() - new Date(coupon.startsAt).getTime()) / 
                          (new Date(coupon.expiresAt).getTime() - new Date(coupon.startsAt).getTime()) * 100
                        )) + '%' 
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Users className="text-accent w-5 h-5"/> Usage Metrics</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Total Redeemed</p>
                  <p className="font-medium text-sm">{coupon.usageCount} {coupon.usageLimit ? `/ ${coupon.usageLimit}` : ''}</p>
                </div>
                {coupon.usageLimit && (
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-accent h-2 rounded-full" style={{ width: `${(coupon.usageCount / coupon.usageLimit) * 100}%` }}></div>
                  </div>
                )}
              </div>
              
              <div className="pt-4 border-t border-border">
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-1">Per Customer Limit</p>
                <p className="font-medium text-foreground">{coupon.perCustomerLimit || 'Unlimited'}</p>
              </div>

              {/* Analytics Mocks */}
              <div className="pt-4 border-t border-border grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-1">Revenue Generated</p>
                  <p className="font-bold text-foreground">₹24,500</p>
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-1">Total Discount Given</p>
                  <p className="font-bold text-success">-₹2,450</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
