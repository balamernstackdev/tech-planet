import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, UserX, UserCheck, Users, DollarSign, ShoppingBag, AlertTriangle } from 'lucide-react';
import { adminCustomerService, type AdminCustomer } from '../../../services/customerService';
import type { CustomerFilters, CustomerStatus } from '../../../types/customer';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { AdminSearch } from '../../../components/admin/AdminSearch';
import { ActionMenu } from '../../../components/admin/ActionMenu';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { Button } from '../../../components/ui/Button';

interface DashboardStats {
  totalCustomers: number;
  activeCustomers: number;
  inactiveCustomers: number;
  suspendedCustomers: number;
  totalRevenue: number;
  avgOrderValue: number;
}

export function CustomerList() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | ''>('');
  const [sort, setSort] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);

  // Bulk actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkLoading, setIsBulkLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{ open: boolean; action?: CustomerStatus; label?: string }>({ open: false });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const filters: CustomerFilters = { page: currentPage, limit: 20, sort };
      if (search) filters.search = search;
      if (statusFilter) filters.status = statusFilter;

      const [response, stats] = await Promise.all([
        adminCustomerService.getCustomers(filters),
        currentPage === 1 ? adminCustomerService.getDashboardStats() : Promise.resolve(null),
      ]);

      setCustomers(response.data);
      setTotalPages(response.meta.totalPages);
      setTotalCustomers(response.meta.total);
      if (stats) setDashboardStats(stats);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, search, statusFilter, sort]);

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const toggleSelectAll = () =>
    setSelectedIds(selectedIds.length === customers.length ? [] : customers.map(c => c.id));

  const handleBulkAction = async (status: CustomerStatus) => {
    setIsBulkLoading(true);
    try {
      await adminCustomerService.bulkUpdateStatus(selectedIds, status);
      setSelectedIds([]);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    } finally {
      setIsBulkLoading(false);
      setConfirmModal({ open: false });
    }
  };

  const statusColors: Record<string, string> = {
    ACTIVE: 'bg-success/10 text-success',
    INACTIVE: 'bg-secondary/20 text-muted-foreground',
    SUSPENDED: 'bg-danger/10 text-danger',
  };

  const columns: ColumnDef<AdminCustomer>[] = [
    {
      header: <input type="checkbox" checked={selectedIds.length === customers.length && customers.length > 0} onChange={toggleSelectAll} className="w-4 h-4 rounded text-accent border-border" /> as any,
      accessorKey: 'id',
      cell: (item) => <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelect(item.id)} className="w-4 h-4 rounded text-accent border-border" />
    },
    {
      header: 'Customer',
      cell: (item) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center font-bold text-accent text-sm shrink-0">
            {item.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <Link to={`/admin/customers/${item.id}`} className="font-bold text-sm text-foreground hover:text-accent transition-colors">
              {item.name}
            </Link>
            <p className="text-xs text-muted-foreground">{item.email}</p>
            {item.phone && <p className="text-xs text-muted-foreground">{item.phone}</p>}
          </div>
        </div>
      )
    },
    {
      header: 'Orders',
      cell: (item) => <span className="font-medium text-sm">{item.ordersCount}</span>
    },
    {
      header: 'Total Spent',
      cell: (item) => <span className="font-bold text-sm">₹{item.totalSpent.toLocaleString('en-IN')}</span>
    },
    {
      header: 'Last Order',
      cell: (item) => item.lastOrderDate
        ? <span className="text-sm">{new Date(item.lastOrderDate).toLocaleDateString('en-IN')}</span>
        : <span className="text-muted-foreground text-sm">—</span>
    },
    {
      header: 'Joined',
      cell: (item) => <span className="text-sm">{new Date(item.createdAt).toLocaleDateString('en-IN')}</span>
    },
    {
      header: 'Status',
      cell: (item) => (
        <span className={`px-2 py-1 rounded text-[10px] font-bold ${statusColors[item.status] || statusColors.INACTIVE}`}>
          {item.status}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (item) => (
        <ActionMenu items={[
          { label: 'View Profile', icon: Eye, onClick: () => navigate(`/admin/customers/${item.id}`) },
          item.status !== 'ACTIVE'
            ? { label: 'Activate', icon: UserCheck, onClick: async () => { await adminCustomerService.updateCustomerStatus(item.id, 'ACTIVE'); fetchData(); } }
            : { label: 'Suspend', icon: UserX, destructive: true, onClick: async () => { await adminCustomerService.updateCustomerStatus(item.id, 'SUSPENDED'); fetchData(); } },
        ]} />
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Customers</h1>
        <div className="text-sm text-muted-foreground font-medium">
          {totalCustomers > 0 && `${totalCustomers} total customers`}
        </div>
      </div>

      {/* Stats Cards */}
      {dashboardStats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total', value: dashboardStats.totalCustomers, icon: Users, color: 'text-accent' },
            { label: 'Active', value: dashboardStats.activeCustomers, icon: UserCheck, color: 'text-success' },
            { label: 'Inactive', value: dashboardStats.inactiveCustomers, icon: UserX, color: 'text-muted-foreground' },
            { label: 'Suspended', value: dashboardStats.suspendedCustomers, icon: AlertTriangle, color: 'text-danger' },
            { label: 'Revenue', value: `₹${Math.round(dashboardStats.totalRevenue / 1000)}K`, icon: DollarSign, color: 'text-success' },
            { label: 'Avg. Order', value: `₹${dashboardStats.avgOrderValue.toLocaleString('en-IN')}`, icon: ShoppingBag, color: 'text-accent' },
          ].map(stat => (
            <div key={stat.label} className="bg-background rounded-xl border border-border p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <p className="text-xl font-black text-foreground">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col xl:flex-row gap-4">
        <div className="flex-1">
          <AdminSearch onSearch={(val) => { setSearch(val); setCurrentPage(1); }} placeholder="Search by name, email or phone..." />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value as CustomerStatus | ''); setCurrentPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
          <select
            className="bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
            value={sort}
            onChange={(e) => { setSort(e.target.value); setCurrentPage(1); }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="spent_desc">Highest Spend</option>
            <option value="spent_asc">Lowest Spend</option>
            <option value="orders_desc">Most Orders</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 p-3 bg-secondary/10 rounded-lg border border-border">
          <span className="text-sm font-medium mr-2">{selectedIds.length} selected:</span>
          <Button variant="outline" size="sm" onClick={() => setConfirmModal({ open: true, action: 'ACTIVE', label: 'Activate' })} disabled={isBulkLoading}>
            <UserCheck className="w-4 h-4 mr-1" /> Activate
          </Button>
          <Button variant="outline" size="sm" onClick={() => setConfirmModal({ open: true, action: 'INACTIVE', label: 'Deactivate' })} disabled={isBulkLoading}>
            <UserX className="w-4 h-4 mr-1" /> Deactivate
          </Button>
          <Button variant="outline" size="sm" onClick={() => setConfirmModal({ open: true, action: 'SUSPENDED', label: 'Suspend' })} disabled={isBulkLoading} className="text-danger border-danger hover:bg-danger/10">
            <AlertTriangle className="w-4 h-4 mr-1" /> Suspend
          </Button>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden lg:block">
        <AdminTable data={customers} columns={columns} isLoading={isLoading} />
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 bg-secondary/20 rounded-xl animate-pulse" />)
        ) : customers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">No customers found</div>
        ) : (
          customers.map(customer => (
            <div key={customer.id} className="bg-background rounded-xl border border-border p-4 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <input type="checkbox" checked={selectedIds.includes(customer.id)} onChange={() => toggleSelect(customer.id)} className="w-4 h-4 rounded text-accent border-border" />
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-bold text-accent">
                  {customer.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/admin/customers/${customer.id}`} className="font-bold text-foreground hover:text-accent transition-colors block truncate">
                    {customer.name}
                  </Link>
                  <p className="text-xs text-muted-foreground truncate">{customer.email}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${statusColors[customer.status]}`}>{customer.status}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm border-t border-border/50 pt-3">
                <div><p className="text-xs text-muted-foreground">Orders</p><p className="font-bold">{customer.ordersCount}</p></div>
                <div><p className="text-xs text-muted-foreground">Spent</p><p className="font-bold">₹{Math.round(customer.totalSpent / 1000)}K</p></div>
                <div className="text-right"><button onClick={() => navigate(`/admin/customers/${customer.id}`)} className="text-accent text-xs font-bold hover:underline">View →</button></div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</Button>
          <span className="flex items-center px-4 text-sm font-medium">Page {currentPage} of {totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</Button>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmModal.open}
        title={`${confirmModal.label} ${selectedIds.length} customer${selectedIds.length !== 1 ? 's' : ''}?`}
        message={`Are you sure you want to ${confirmModal.label?.toLowerCase()} the selected customers?`}
        confirmLabel={confirmModal.label || 'Confirm'}
        isDestructive={confirmModal.action === 'SUSPENDED'}
        onConfirm={() => confirmModal.action && handleBulkAction(confirmModal.action)}
        onCancel={() => setConfirmModal({ open: false })}
      />
    </div>
  );
}
