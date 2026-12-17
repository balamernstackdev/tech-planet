export interface KPI {
  revenue: number;
  orders: number;
  customers: number;
  products: number;
  pendingOrders: number;
  lowStockProducts: number;
  outOfStock: number;
  refundRequests: number;
}

export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'STAFF';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar?: string;
}
