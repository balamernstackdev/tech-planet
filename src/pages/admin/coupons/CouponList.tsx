import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Edit, Trash, Eye, EyeOff } from 'lucide-react';
import { couponService, type CouponFilters } from '../../../services/couponService';
import type { Coupon } from '../../../types/coupon';
import { Button } from '../../../components/ui/Button';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { AdminSearch } from '../../../components/admin/AdminSearch';
import { ActionMenu } from '../../../components/admin/ActionMenu';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

export function CouponList() {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState<string | null>(null);

  // Pagination & Filtering
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [scopeFilter, setScopeFilter] = useState('');
  
  // Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);

  const fetchCoupons = async () => {
    setIsLoading(true);
    try {
      const filters: CouponFilters = { page: currentPage, limit: 10 };
      if (search) filters.search = search;
      if (statusFilter) filters.status = statusFilter;
      if (typeFilter) filters.type = typeFilter;
      if (scopeFilter) filters.scope = scopeFilter;
      
      const response = await couponService.getAdminCoupons(filters);
      setCoupons(response.data);
      setTotalPages(response.meta.totalPages);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [currentPage, search, statusFilter, typeFilter, scopeFilter]);

  const toggleSelectAll = () => {
    if (selectedIds.length === coupons.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(coupons.map(c => c.id));
    }
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleBulkAction = async (action: 'ACTIVE' | 'DISABLED' | 'DRAFT') => {
    if (selectedIds.length === 0) return;
    setIsBulkActionLoading(true);
    try {
      await couponService.bulkUpdateStatus(selectedIds, action as any);
      setSelectedIds([]);
      fetchCoupons();
    } catch (err: any) {
      alert(err.message || 'Bulk action failed');
    } finally {
      setIsBulkActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!couponToDelete) return;
    try {
      await couponService.deleteCoupon(couponToDelete);
      fetchCoupons();
    } catch (err: any) {
      alert(err.message || 'Failed to delete coupon');
    } finally {
      setIsDeleteModalOpen(false);
      setCouponToDelete(null);
    }
  };

  const columns: ColumnDef<Coupon>[] = [
    {
      header: <input type="checkbox" checked={selectedIds.length === coupons.length && coupons.length > 0} onChange={toggleSelectAll} className="w-4 h-4 rounded text-accent focus:ring-accent border-border" /> as any,
      accessorKey: 'id',
      cell: (item) => <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelect(item.id)} className="w-4 h-4 rounded text-accent focus:ring-accent border-border" />
    },
    {
      header: 'Code',
      cell: (item) => (
        <div>
          <Link to={`/admin/coupons/${item.id}`} className="font-bold text-accent hover:underline">{item.code}</Link>
          <p className="text-xs text-muted-foreground">{item.name}</p>
        </div>
      )
    },
    {
      header: 'Discount',
      cell: (item) => (
        <div>
          <span className="font-medium text-foreground">
            {item.discountType === 'PERCENTAGE' ? `${item.discountValue}% OFF` : `₹${item.discountValue} OFF`}
          </span>
          {item.minimumOrderValue && <p className="text-xs text-muted-foreground">Min: ₹{item.minimumOrderValue}</p>}
        </div>
      )
    },
    {
      header: 'Scope',
      cell: (item) => <span className="text-sm">{item.scope.replace('_', ' ')}</span>
    },
    {
      header: 'Usage',
      cell: (item) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium">{item.usageCount} / {item.usageLimit || '∞'}</span>
        </div>
      )
    },
    {
      header: 'Validity',
      cell: (item) => (
        <div className="text-xs">
          <p>{new Date(item.startsAt).toLocaleDateString()}</p>
          <p className="text-muted-foreground">to {new Date(item.expiresAt).toLocaleDateString()}</p>
        </div>
      )
    },
    {
      header: 'Status',
      cell: (item) => {
        const colors: Record<string, string> = {
          ACTIVE: 'bg-success/10 text-success',
          SCHEDULED: 'bg-accent/10 text-accent',
          EXPIRED: 'bg-danger/10 text-danger',
          DISABLED: 'bg-warning/10 text-warning',
          DRAFT: 'bg-secondary/10 text-muted-foreground'
        };
        return <span className={`px-2 py-1 rounded text-[10px] font-bold ${colors[item.status] || colors.DRAFT}`}>{item.status}</span>;
      }
    },
    {
      header: 'Actions',
      cell: (item) => (
        <ActionMenu items={[
          { label: 'View Details', icon: Eye, onClick: () => navigate(`/admin/coupons/${item.id}`) },
          { label: 'Edit', icon: Edit, onClick: () => navigate(`/admin/coupons/edit/${item.id}`) },
          { label: 'Delete', icon: Trash, destructive: true, onClick: () => { setCouponToDelete(item.id); setIsDeleteModalOpen(true); } }
        ]} />
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Coupons</h1>
        <Link to="/admin/coupons/create">
          <Button variant="primary" className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Coupon
          </Button>
        </Link>
      </div>

      <div className="flex flex-col xl:flex-row gap-4 mb-4">
        <div className="flex-1">
          <AdminSearch onSearch={(val) => { setSearch(val); setCurrentPage(1); }} placeholder="Search code or name..." />
        </div>
        <div className="flex flex-wrap gap-2">
          <select 
            className="bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent text-sm"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="EXPIRED">Expired</option>
            <option value="DISABLED">Disabled</option>
            <option value="DRAFT">Draft</option>
          </select>
          <select 
            className="bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent text-sm"
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="">All Types</option>
            <option value="PERCENTAGE">Percentage</option>
            <option value="FIXED">Fixed Amount</option>
          </select>
          <select 
            className="bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent text-sm"
            value={scopeFilter}
            onChange={(e) => { setScopeFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="">All Scopes</option>
            <option value="ALL_PRODUCTS">All Products</option>
            <option value="PRODUCTS">Specific Products</option>
            <option value="CATEGORIES">Specific Categories</option>
            <option value="BRANDS">Specific Brands</option>
          </select>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-secondary/10 rounded-lg border border-border">
          <span className="text-sm font-medium mr-2">{selectedIds.length} selected:</span>
          <Button variant="outline" size="sm" onClick={() => handleBulkAction('ACTIVE')} disabled={isBulkActionLoading}><Eye className="w-4 h-4 mr-1" /> Activate</Button>
          <Button variant="outline" size="sm" onClick={() => handleBulkAction('DISABLED')} disabled={isBulkActionLoading}><EyeOff className="w-4 h-4 mr-1" /> Disable</Button>
          <Button variant="outline" size="sm" onClick={() => handleBulkAction('DRAFT')} disabled={isBulkActionLoading} className="text-danger border-danger hover:bg-danger/10"><Trash className="w-4 h-4 mr-1" /> Delete</Button>
        </div>
      )}

      {/* Desktop View */}
      <div className="hidden lg:block">
        <AdminTable data={coupons} columns={columns} isLoading={isLoading} />
      </div>

      {/* Mobile View */}
      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse h-32 bg-secondary/20 rounded-xl"></div>
          ))
        ) : coupons.length === 0 ? (
          <div className="text-center py-12 bg-background rounded-xl border border-border">
            <p className="text-muted-foreground font-medium">No coupons found</p>
          </div>
        ) : (
          coupons.map(coupon => (
            <div key={coupon.id} className="bg-background p-4 rounded-xl border border-border shadow-sm flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <input type="checkbox" checked={selectedIds.includes(coupon.id)} onChange={() => toggleSelect(coupon.id)} className="w-4 h-4 rounded text-accent focus:ring-accent border-border mt-1" />
                  <div>
                    <h3 className="font-bold text-foreground leading-tight text-accent">{coupon.code}</h3>
                    <p className="text-xs text-muted-foreground font-medium mt-1">{coupon.name}</p>
                  </div>
                </div>
                <ActionMenu items={[
                  { label: 'View', icon: Eye, onClick: () => navigate(`/admin/coupons/${coupon.id}`) },
                  { label: 'Edit', icon: Edit, onClick: () => navigate(`/admin/coupons/edit/${coupon.id}`) },
                  { label: 'Delete', icon: Trash, destructive: true, onClick: () => { setCouponToDelete(coupon.id); setIsDeleteModalOpen(true); } }
                ]} />
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-border/50 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Discount</p>
                  <p className="font-medium text-foreground">{coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Usage</p>
                  <p className="font-medium text-foreground">{coupon.usageCount} / {coupon.usageLimit || '∞'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Status</p>
                  <p className="font-bold mt-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${
                      coupon.status === 'ACTIVE' ? 'bg-success/10 text-success' : 
                      coupon.status === 'SCHEDULED' ? 'bg-accent/10 text-accent' : 
                      coupon.status === 'EXPIRED' ? 'bg-danger/10 text-danger' : 
                      'bg-warning/10 text-warning'
                    }`}>{coupon.status}</span>
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Expires</p>
                  <p className="font-medium text-foreground">{new Date(coupon.expiresAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</Button>
          <div className="flex items-center px-4 font-medium text-sm">Page {currentPage} of {totalPages}</div>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</Button>
        </div>
      )}

      <ConfirmDialog 
        isOpen={isDeleteModalOpen}
        title="Delete Coupon"
        message="Are you sure you want to delete this coupon? If it has been used, it will be disabled instead."
        confirmLabel="Delete"
        isDestructive={true}
        onConfirm={() => handleDelete()}
        onCancel={() => { setIsDeleteModalOpen(false); setCouponToDelete(null); }}
      />
    </div>
  );
}
