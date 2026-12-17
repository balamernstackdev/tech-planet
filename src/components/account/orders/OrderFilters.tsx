import { Search, Filter, Calendar } from 'lucide-react';
import type { OrderStatus } from '../../../types/order';

interface OrderFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: OrderStatus | 'ALL';
  setStatusFilter: (status: OrderStatus | 'ALL') => void;
  dateFilter: string;
  setDateFilter: (date: string) => void;
}

export function OrderFilters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  dateFilter,
  setDateFilter
}: OrderFiltersProps) {
  
  const statuses: { value: OrderStatus | 'ALL', label: string }[] = [
    { value: 'ALL', label: 'All Orders' },
    { value: 'PENDING_PAYMENT', label: 'Pending Payment' },
    { value: 'CONFIRMED', label: 'Confirmed' },
    { value: 'PROCESSING', label: 'Processing' },
    { value: 'SHIPPED', label: 'Shipped' },
    { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
    { value: 'DELIVERED', label: 'Delivered' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'REFUNDED', label: 'Refunded' }
  ];

  const dateOptions = [
    { value: 'ALL', label: 'All Time' },
    { value: '7_DAYS', label: 'Last 7 days' },
    { value: '30_DAYS', label: 'Last 30 days' },
    { value: '3_MONTHS', label: 'Last 3 months' },
    { value: '6_MONTHS', label: 'Last 6 months' }
  ];

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6 p-4 bg-secondary/5 rounded-xl border border-border">
      {/* Search */}
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <input 
          type="text" 
          placeholder="Search by Order ID or Product Name..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'ALL')}
            className="pl-9 pr-8 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent appearance-none cursor-pointer"
          >
            {statuses.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select 
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="pl-9 pr-8 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent appearance-none cursor-pointer"
          >
            {dateOptions.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
