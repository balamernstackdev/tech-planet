import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Edit, UserX, UserCheck, ShoppingBag, DollarSign,
  MapPin, Tag, FileText, Clock, Ticket, Trash2, Send
} from 'lucide-react';
import { adminCustomerService } from '../../../services/customerService';
import type { AdminCustomer } from '../../../types/customer';
import type {
  CustomerStatistics, CustomerNote, CustomerOrderSummary,
  CustomerAddressSummary, CustomerCouponUsage
} from '../../../types/customer';
import { Button } from '../../../components/ui/Button';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';

type TabId = 'overview' | 'orders' | 'addresses' | 'coupons' | 'notes';

export function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState<AdminCustomer | null>(null);
  const [stats, setStats] = useState<CustomerStatistics | null>(null);
  const [orders, setOrders] = useState<CustomerOrderSummary[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddressSummary[]>([]);
  const [coupons, setCoupons] = useState<CustomerCouponUsage[]>([]);
  const [notes, setNotes] = useState<CustomerNote[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  // Status change
  const [statusModal, setStatusModal] = useState<{ open: boolean; status?: string; label?: string; destructive?: boolean }>({ open: false });

  // Notes
  const [newNote, setNewNote] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setIsLoading(true);
      try {
        const [cust, st, ords, addrs, cpns, nts] = await Promise.all([
          adminCustomerService.getCustomerById(id),
          adminCustomerService.getCustomerStats(id),
          adminCustomerService.getCustomerOrders(id),
          adminCustomerService.getCustomerAddresses(id),
          adminCustomerService.getCustomerCoupons(id),
          adminCustomerService.getNotes(id),
        ]);
        setCustomer(cust);
        setStats(st);
        setOrders(ords);
        setAddresses(addrs);
        setCoupons(cpns);
        setNotes(nts);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  const handleStatusChange = async () => {
    if (!id || !statusModal.status) return;
    await adminCustomerService.updateCustomerStatus(id, statusModal.status as any);
    const updated = await adminCustomerService.getCustomerById(id);
    setCustomer(updated);
    setStatusModal({ open: false });
  };

  const handleAddNote = async () => {
    if (!id || !newNote.trim()) return;
    setIsSavingNote(true);
    try {
      const note = await adminCustomerService.createNote(id, newNote.trim(), 'Admin');
      setNotes(prev => [note, ...prev]);
      setNewNote('');
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    setDeletingNoteId(noteId);
    try {
      await adminCustomerService.deleteNote(noteId);
      setNotes(prev => prev.filter(n => n.id !== noteId));
    } finally {
      setDeletingNoteId(null);
    }
  };

  const statusColors: Record<string, string> = {
    ACTIVE: 'bg-success/10 text-success',
    INACTIVE: 'bg-secondary/20 text-muted-foreground',
    SUSPENDED: 'bg-danger/10 text-danger',
  };

  const orderColumns: ColumnDef<CustomerOrderSummary>[] = [
    { header: 'Order ID', cell: item => <Link to={`/admin/orders/${item.id}`} className="font-medium text-accent hover:underline">{item.id}</Link> },
    { header: 'Date', cell: item => new Date(item.createdAt).toLocaleDateString('en-IN') },
    { header: 'Items', cell: item => `${item.itemCount} item${item.itemCount !== 1 ? 's' : ''}` },
    { header: 'Total', cell: item => `₹${item.total.toLocaleString('en-IN')}` },
    { header: 'Payment', cell: item => <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-success/10 text-success">{item.paymentStatus}</span> },
    {
      header: 'Status',
      cell: item => {
        const colors: Record<string, string> = { DELIVERED: 'bg-success/10 text-success', PROCESSING: 'bg-accent/10 text-accent', CANCELLED: 'bg-danger/10 text-danger' };
        return <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${colors[item.status] || 'bg-secondary/20 text-muted-foreground'}`}>{item.status}</span>;
      }
    },
    { header: '', cell: item => <Link to={`/admin/orders/${item.id}`} className="text-sm text-accent hover:underline font-medium">View</Link> },
  ];

  const couponColumns: ColumnDef<CustomerCouponUsage>[] = [
    { header: 'Coupon Code', cell: item => <span className="font-mono font-bold text-accent">{item.couponCode}</span> },
    { header: 'Order ID', cell: item => <Link to={`/admin/orders/${item.orderId}`} className="text-accent hover:underline">{item.orderId}</Link> },
    { header: 'Order Value', cell: item => `₹${item.orderValue.toLocaleString('en-IN')}` },
    { header: 'Discount', cell: item => <span className="text-success font-bold">-₹{item.discountAmount}</span> },
    { header: 'Used At', cell: item => new Date(item.usedAt).toLocaleDateString('en-IN') },
  ];

  const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: ShoppingBag },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'coupons', label: 'Coupons', icon: Ticket },
    { id: 'notes', label: `Notes (${notes.length})`, icon: FileText },
  ];

  if (isLoading) return (
    <div className="space-y-6 animate-pulse max-w-6xl mx-auto">
      <div className="h-10 w-48 bg-secondary/20 rounded-lg" />
      <div className="h-40 bg-secondary/20 rounded-xl" />
      <div className="h-96 bg-secondary/20 rounded-xl" />
    </div>
  );

  if (!customer) return (
    <div className="text-center py-24">
      <h2 className="text-2xl font-bold mb-4">Customer Not Found</h2>
      <Link to="/admin/customers"><Button variant="primary">Back to Customers</Button></Link>
    </div>
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-secondary/20 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center font-black text-accent text-lg">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-black text-foreground">{customer.name}</h1>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${statusColors[customer.status]}`}>{customer.status}</span>
              </div>
              <p className="text-muted-foreground text-sm">{customer.email}{customer.phone ? ` · ${customer.phone}` : ''}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/admin/customers/${id}/edit`}>
            <Button variant="outline" size="sm"><Edit className="w-4 h-4 mr-1" /> Edit</Button>
          </Link>
          {customer.status === 'ACTIVE' ? (
            <Button variant="outline" size="sm" onClick={() => setStatusModal({ open: true, status: 'SUSPENDED', label: 'Suspend Customer', destructive: true })} className="text-danger border-danger hover:bg-danger/10">
              <UserX className="w-4 h-4 mr-1" /> Suspend
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setStatusModal({ open: true, status: 'ACTIVE', label: 'Activate Customer', destructive: false })}>
              <UserCheck className="w-4 h-4 mr-1" /> Activate
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
            { label: 'Completed', value: stats.completedOrders, icon: UserCheck },
            { label: 'Total Spent', value: `₹${stats.totalSpent.toLocaleString('en-IN')}`, icon: DollarSign },
            { label: 'Avg. Order Value', value: `₹${stats.averageOrderValue.toLocaleString('en-IN')}`, icon: Tag },
          ].map(s => (
            <div key={s.label} className="bg-background rounded-xl border border-border p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
                <s.icon className="w-4 h-4 text-accent" />
              </div>
              <p className="text-xl font-black text-foreground">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="flex overflow-x-auto border-b border-border">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'text-accent border-b-2 border-accent bg-accent/5'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-lg mb-4">Profile Information</h3>
                  <dl className="space-y-3">
                    {[
                      { label: 'Full Name', value: customer.name },
                      { label: 'Email', value: customer.email },
                      { label: 'Phone', value: customer.phone || '—' },
                      { label: 'Customer ID', value: customer.id },
                      { label: 'Joined', value: new Date(customer.createdAt).toLocaleDateString('en-IN') },
                      { label: 'Last Login', value: customer.lastLoginAt ? new Date(customer.lastLoginAt).toLocaleString('en-IN') : '—' },
                    ].map(item => (
                      <div key={item.label} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                        <dt className="text-sm text-muted-foreground">{item.label}</dt>
                        <dd className="text-sm font-medium text-foreground">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-4">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {customer.tags && customer.tags.length > 0 ? customer.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium">{tag}</span>
                    )) : <p className="text-muted-foreground text-sm">No tags assigned</p>}
                  </div>

                  {stats && (
                    <>
                      <h3 className="font-bold text-lg mt-6 mb-4">Order Breakdown</h3>
                      <div className="space-y-2">
                        {[
                          { label: 'Completed', value: stats.completedOrders, color: 'bg-success' },
                          { label: 'Cancelled', value: stats.cancelledOrders, color: 'bg-danger' },
                          { label: 'Returned', value: stats.returnedOrders, color: 'bg-warning' },
                        ].map(item => (
                          <div key={item.label} className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${item.color}`} />
                            <span className="text-sm text-muted-foreground flex-1">{item.label}</span>
                            <span className="text-sm font-bold">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Activity Timeline */}
              <div>
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-accent" /> Recent Activity</h3>
                <div className="space-y-3">
                  {orders.slice(0, 3).map(order => (
                    <div key={order.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/10">
                      <div className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">Order <Link to={`/admin/orders/${order.id}`} className="text-accent hover:underline">{order.id}</Link> placed — ₹{order.total.toLocaleString('en-IN')}</p>
                        <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  ))}
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/10">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Customer registered</p>
                      <p className="text-xs text-muted-foreground">{new Date(customer.createdAt).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div>
              {orders.length === 0
                ? <p className="text-center py-12 text-muted-foreground">This customer has no orders yet.</p>
                : <AdminTable data={orders} columns={orderColumns} isLoading={false} />}
            </div>
          )}

          {/* ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <div>
              {addresses.length === 0
                ? <p className="text-center py-12 text-muted-foreground">No saved addresses.</p>
                : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map(addr => (
                      <div key={addr.id} className="border border-border rounded-xl p-4 relative">
                        {addr.isDefault && (
                          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-bold">DEFAULT</span>
                        )}
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-4 h-4 text-accent" />
                          <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">{addr.type}</span>
                        </div>
                        <p className="font-bold text-foreground">{addr.fullName}</p>
                        <p className="text-sm text-muted-foreground">{addr.addressLine1}</p>
                        <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} — {addr.pincode}</p>
                        <p className="text-sm text-muted-foreground mt-1">{addr.phone}</p>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          )}

          {/* COUPONS TAB */}
          {activeTab === 'coupons' && (
            <div>
              {stats && (
                <div className="flex gap-6 mb-6 p-4 bg-secondary/10 rounded-lg">
                  <div><p className="text-xs text-muted-foreground">Coupons Used</p><p className="font-bold text-lg">{coupons.length}</p></div>
                  <div><p className="text-xs text-muted-foreground">Total Savings</p><p className="font-bold text-lg text-success">₹{coupons.reduce((s, c) => s + c.discountAmount, 0).toLocaleString('en-IN')}</p></div>
                </div>
              )}
              {coupons.length === 0
                ? <p className="text-center py-12 text-muted-foreground">No coupon usage history.</p>
                : <AdminTable data={coupons} columns={couponColumns} isLoading={false} />}
            </div>
          )}

          {/* NOTES TAB */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="bg-secondary/10 rounded-xl p-4">
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-2">Add Internal Note</p>
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  rows={3}
                  placeholder="Write a private note about this customer..."
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent resize-none"
                />
                <div className="flex justify-end mt-2">
                  <Button variant="primary" size="sm" onClick={handleAddNote} disabled={isSavingNote || !newNote.trim()}>
                    <Send className="w-4 h-4 mr-1" /> {isSavingNote ? 'Saving...' : 'Save Note'}
                  </Button>
                </div>
              </div>

              {notes.length === 0
                ? <p className="text-center py-8 text-muted-foreground text-sm">No internal notes yet.</p>
                : notes.map(note => (
                  <div key={note.id} className="flex gap-3 p-4 bg-background border border-border rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center font-bold text-accent text-sm shrink-0">A</div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-sm font-bold text-foreground">{note.createdBy}</p>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-muted-foreground">{new Date(note.createdAt).toLocaleString('en-IN')}</p>
                          <button onClick={() => handleDeleteNote(note.id)} disabled={deletingNoteId === note.id} className="text-muted-foreground hover:text-danger transition-colors ml-2">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-foreground whitespace-pre-wrap">{note.note}</p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={statusModal.open}
        title={statusModal.label || 'Change Status'}
        message={`This will change the customer's account status. Suspended customers cannot place new orders or log in.`}
        confirmLabel={statusModal.label || 'Confirm'}
        isDestructive={statusModal.destructive}
        onConfirm={handleStatusChange}
        onCancel={() => setStatusModal({ open: false })}
      />
    </div>
  );
}
