export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type CustomerValueTier = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  status: CustomerStatus;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate?: string;
  createdAt: string;
  lastLoginAt?: string;
  tags?: string[];
}

export interface CustomerStatistics {
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  returnedOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  totalCouponDiscount: number;
  lastOrderDate?: string;
}

export interface CustomerNote {
  id: string;
  customerId: string;
  note: string;
  createdBy: string;
  createdAt: string;
}

export interface CustomerFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: CustomerStatus | '';
  sort?: string;
}

export interface CustomerOrderSummary {
  id: string;
  createdAt: string;
  itemCount: number;
  total: number;
  paymentStatus: string;
  status: string;
}

export interface CustomerCouponUsage {
  id: string;
  couponCode: string;
  orderId: string;
  discountAmount: number;
  orderValue: number;
  usedAt: string;
}

export interface CustomerAddressSummary {
  id: string;
  type: 'HOME' | 'WORK' | 'OTHER';
  fullName: string;
  phone: string;
  addressLine1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}
