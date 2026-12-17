import apiClient from '../lib/apiClient';
import type { ApiResponse, PaginatedResponse } from '../types/api';
import type { AuthUser } from '../store/authStore';
import type {
  AdminCustomer,
  CustomerFilters,
  CustomerStatistics,
  CustomerNote,
  CustomerOrderSummary,
  CustomerCouponUsage,
  CustomerAddressSummary,
  CustomerStatus,
} from '../types/customer';

export type { AdminCustomer, CustomerFilters };

// ─── Customer-facing address type ─────────────────────────────────────────────
export interface Address {
  id: string;
  type: 'HOME' | 'WORK' | 'OTHER';
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
}

export type CreateAddressInput = Omit<Address, 'id'>;

// Keep the old Customer type for backward compatibility with CustomerList
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  ordersCount: number;
  totalSpent: number;
  status: 'ACTIVE' | 'INACTIVE';
}

// ─── Mock Admin Customer Data ──────────────────────────────────────────────────
let mockAdminCustomers: AdminCustomer[] = [
  {
    id: 'cus_001', name: 'Balamurugan S', email: 'bala@example.com', phone: '+91 98765 43210',
    status: 'ACTIVE', ordersCount: 12, totalSpent: 84500, lastOrderDate: '2026-09-18T10:00:00Z',
    createdAt: '2026-01-15T08:00:00Z', lastLoginAt: '2026-09-18T09:00:00Z', tags: ['VIP', 'High Value']
  },
  {
    id: 'cus_002', name: 'Priya Ramesh', email: 'priya@example.com', phone: '+91 87654 32109',
    status: 'ACTIVE', ordersCount: 5, totalSpent: 22000, lastOrderDate: '2026-09-10T12:00:00Z',
    createdAt: '2026-03-20T10:00:00Z', lastLoginAt: '2026-09-10T11:00:00Z', tags: ['Repeat Buyer']
  },
  {
    id: 'cus_003', name: 'Arjun Mehta', email: 'arjun@example.com', phone: '+91 76543 21098',
    status: 'INACTIVE', ordersCount: 1, totalSpent: 5999, lastOrderDate: '2026-06-01T09:00:00Z',
    createdAt: '2026-05-10T08:00:00Z', lastLoginAt: '2026-06-01T08:00:00Z', tags: ['New Customer']
  },
  {
    id: 'cus_004', name: 'Sneha Krishnan', email: 'sneha@example.com',
    status: 'SUSPENDED', ordersCount: 3, totalSpent: 15000, lastOrderDate: '2026-08-20T14:00:00Z',
    createdAt: '2026-02-01T07:00:00Z', lastLoginAt: '2026-08-20T14:00:00Z', tags: []
  },
  {
    id: 'cus_005', name: 'Rahul Gupta', email: 'rahul@example.com', phone: '+91 65432 10987',
    status: 'ACTIVE', ordersCount: 8, totalSpent: 61000, lastOrderDate: '2026-09-15T16:00:00Z',
    createdAt: '2026-04-05T09:00:00Z', lastLoginAt: '2026-09-15T16:00:00Z', tags: ['VIP']
  },
];

let mockNotes: CustomerNote[] = [
  { id: 'note_1', customerId: 'cus_001', note: 'Customer requested priority support.', createdBy: 'Admin', createdAt: '2026-09-10T10:00:00Z' },
];

// ─── Admin Customer Service ────────────────────────────────────────────────────
export const adminCustomerService = {
  getCustomers: async (filters: CustomerFilters = {}): Promise<PaginatedResponse<AdminCustomer>> => {
    return new Promise(resolve => setTimeout(() => {
      let result = [...mockAdminCustomers];

      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(c =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone?.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
        );
      }
      if (filters.status) result = result.filter(c => c.status === filters.status);

      if (filters.sort === 'spent_desc') result.sort((a, b) => b.totalSpent - a.totalSpent);
      else if (filters.sort === 'spent_asc') result.sort((a, b) => a.totalSpent - b.totalSpent);
      else if (filters.sort === 'orders_desc') result.sort((a, b) => b.ordersCount - a.ordersCount);
      else if (filters.sort === 'newest') result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      else if (filters.sort === 'oldest') result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const startIndex = (page - 1) * limit;

      resolve({
        success: true,
        message: 'Success',
        data: result.slice(startIndex, startIndex + limit),
        meta: { total: result.length, page, limit, totalPages: Math.ceil(result.length / limit) }
      });
    }, 400));
  },

  getCustomerById: async (id: string): Promise<AdminCustomer | null> => {
    return new Promise(resolve => setTimeout(() => {
      resolve(mockAdminCustomers.find(c => c.id === id) || null);
    }, 200));
  },

  getCustomerStats: async (id: string): Promise<CustomerStatistics> => {
    return new Promise(resolve => setTimeout(() => {
      const customer = mockAdminCustomers.find(c => c.id === id);
      resolve({
        totalOrders: customer?.ordersCount || 0,
        completedOrders: Math.floor((customer?.ordersCount || 0) * 0.8),
        cancelledOrders: Math.floor((customer?.ordersCount || 0) * 0.1),
        returnedOrders: Math.floor((customer?.ordersCount || 0) * 0.1),
        totalSpent: customer?.totalSpent || 0,
        averageOrderValue: customer?.ordersCount ? Math.round((customer.totalSpent || 0) / customer.ordersCount) : 0,
        totalCouponDiscount: Math.round((customer?.totalSpent || 0) * 0.05),
        lastOrderDate: customer?.lastOrderDate,
      });
    }, 300));
  },

  getCustomerOrders: async (id: string): Promise<CustomerOrderSummary[]> => {
    return new Promise(resolve => setTimeout(() => {
      const customer = mockAdminCustomers.find(c => c.id === id);
      if (!customer) return resolve([]);
      const mockOrders: CustomerOrderSummary[] = Array.from({ length: Math.min(customer.ordersCount, 5) }).map((_, i) => ({
        id: `ORD-${1000 + i}`,
        createdAt: new Date(Date.now() - i * 86400000 * 7).toISOString(),
        itemCount: Math.floor(Math.random() * 4) + 1,
        total: Math.round(customer.totalSpent / customer.ordersCount),
        paymentStatus: 'PAID',
        status: i === 0 ? 'DELIVERED' : 'PROCESSING'
      }));
      resolve(mockOrders);
    }, 400));
  },

  getCustomerAddresses: async (id: string): Promise<CustomerAddressSummary[]> => {
    return new Promise(resolve => setTimeout(() => {
      if (!mockAdminCustomers.find(c => c.id === id)) return resolve([]);
      resolve([
        { id: 'addr_1', type: 'HOME', fullName: 'Balamurugan S', phone: '+91 98765 43210', addressLine1: '12, Gandhi Nagar', city: 'Madurai', state: 'Tamil Nadu', pincode: '625001', isDefault: true },
        { id: 'addr_2', type: 'WORK', fullName: 'Balamurugan S', phone: '+91 98765 43210', addressLine1: '45, Anna Salai', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', isDefault: false },
      ]);
    }, 300));
  },

  getCustomerCoupons: async (id: string): Promise<CustomerCouponUsage[]> => {
    return new Promise(resolve => setTimeout(() => {
      if (!mockAdminCustomers.find(c => c.id === id)) return resolve([]);
      resolve([
        { id: 'use_1', couponCode: 'WELCOME50', orderId: 'ORD-1001', discountAmount: 250, orderValue: 5000, usedAt: new Date(Date.now() - 86400000 * 30).toISOString() },
        { id: 'use_2', couponCode: 'FLAT200', orderId: 'ORD-1002', discountAmount: 200, orderValue: 3500, usedAt: new Date(Date.now() - 86400000 * 60).toISOString() },
      ]);
    }, 300));
  },

  getNotes: async (customerId: string): Promise<CustomerNote[]> => {
    return new Promise(resolve => setTimeout(() => {
      resolve(mockNotes.filter(n => n.customerId === customerId));
    }, 200));
  },

  createNote: async (customerId: string, note: string, adminName: string): Promise<CustomerNote> => {
    return new Promise(resolve => setTimeout(() => {
      const newNote: CustomerNote = {
        id: `note_${Date.now()}`,
        customerId,
        note,
        createdBy: adminName,
        createdAt: new Date().toISOString()
      };
      mockNotes.push(newNote);
      resolve(newNote);
    }, 300));
  },

  deleteNote: async (noteId: string): Promise<void> => {
    return new Promise(resolve => setTimeout(() => {
      mockNotes = mockNotes.filter(n => n.id !== noteId);
      resolve();
    }, 200));
  },

  updateCustomerStatus: async (id: string, status: CustomerStatus): Promise<void> => {
    return new Promise(resolve => setTimeout(() => {
      const customer = mockAdminCustomers.find(c => c.id === id);
      if (customer) customer.status = status;
      resolve();
    }, 400));
  },

  updateCustomer: async (id: string, data: Partial<AdminCustomer>): Promise<AdminCustomer> => {
    return new Promise((resolve, reject) => setTimeout(() => {
      const idx = mockAdminCustomers.findIndex(c => c.id === id);
      if (idx === -1) return reject(new Error('Customer not found'));
      mockAdminCustomers[idx] = { ...mockAdminCustomers[idx], ...data };
      resolve(mockAdminCustomers[idx]);
    }, 400));
  },

  bulkUpdateStatus: async (ids: string[], status: CustomerStatus): Promise<void> => {
    return new Promise(resolve => setTimeout(() => {
      mockAdminCustomers = mockAdminCustomers.map(c => ids.includes(c.id) ? { ...c, status } : c);
      resolve();
    }, 500));
  },

  getDashboardStats: async () => {
    return new Promise<{
      totalCustomers: number; activeCustomers: number; inactiveCustomers: number;
      suspendedCustomers: number; totalRevenue: number; avgOrderValue: number;
    }>(resolve => setTimeout(() => {
      const active = mockAdminCustomers.filter(c => c.status === 'ACTIVE');
      const totalRev = mockAdminCustomers.reduce((sum, c) => sum + c.totalSpent, 0);
      const totalOrders = mockAdminCustomers.reduce((sum, c) => sum + c.ordersCount, 0);
      resolve({
        totalCustomers: mockAdminCustomers.length,
        activeCustomers: active.length,
        inactiveCustomers: mockAdminCustomers.filter(c => c.status === 'INACTIVE').length,
        suspendedCustomers: mockAdminCustomers.filter(c => c.status === 'SUSPENDED').length,
        totalRevenue: totalRev,
        avgOrderValue: totalOrders > 0 ? Math.round(totalRev / totalOrders) : 0,
      });
    }, 300));
  },
};

// ─── Customer-facing service (backward compatible) ────────────────────────────
export const customerService = {
  getProfile: async (): Promise<AuthUser> => {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>('/customer/profile');
    return data.data;
  },

  updateProfile: async (payload: { firstName?: string; lastName?: string; phone?: string }) => {
    const { data } = await apiClient.patch<ApiResponse<AuthUser>>('/customer/profile', payload);
    return data.data;
  },

  changePassword: async (payload: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
    const { data } = await apiClient.patch('/customer/password', payload);
    return data;
  },

  getAddresses: async (): Promise<Address[]> => {
    const { data } = await apiClient.get<ApiResponse<Address[]>>('/customer/addresses');
    return data.data;
  },

  getAddress: async (id: string): Promise<Address> => {
    const { data } = await apiClient.get<ApiResponse<Address>>(`/customer/addresses/${id}`);
    return data.data;
  },

  createAddress: async (payload: CreateAddressInput): Promise<Address> => {
    const { data } = await apiClient.post<ApiResponse<Address>>('/customer/addresses', payload);
    return data.data;
  },

  updateAddress: async (id: string, payload: Partial<CreateAddressInput>): Promise<Address> => {
    const { data } = await apiClient.patch<ApiResponse<Address>>(`/customer/addresses/${id}`, payload);
    return data.data;
  },

  deleteAddress: async (id: string): Promise<void> => {
    await apiClient.delete(`/customer/addresses/${id}`);
  },

  setDefaultAddress: async (id: string): Promise<Address> => {
    const { data } = await apiClient.patch<ApiResponse<Address>>(`/customer/addresses/${id}`, { isDefault: true });
    return data.data;
  },

  // Legacy methods kept for compatibility
  getCustomers: async (): Promise<Customer[]> => {
    const { data } = await apiClient.get<ApiResponse<Customer[]>>('/admin/customers');
    return data.data || [];
  },

  getCustomer: async (id: string): Promise<Customer> => {
    const { data } = await apiClient.get<ApiResponse<Customer>>(`/admin/customers/${id}`);
    return data.data;
  }
};
