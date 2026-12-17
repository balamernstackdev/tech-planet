export type OrderStatus = 
  | 'PENDING'
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURN_REQUESTED'
  | 'RETURNED'
  | 'REFUNDED';

export interface OrderTimelineEvent {
  id: string;
  status: OrderStatus;
  title: string;
  description?: string;
  timestamp?: string;
  completed: boolean;
}

export interface TrackingInfo {
  courier: string;
  trackingNumber: string;
  trackingUrl?: string;
  currentStatus: string;
  estimatedDelivery?: string;
}

// Full snapshot of the address to ensure historical orders don't break if address is deleted
export interface AddressSnapshot {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string;
  productName: string;
  image: string;
  price: number;
  quantity: number;
  variantAttributes?: Record<string, string>;
}

export interface Order {
  id: string;
  userId: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress?: AddressSnapshot;
  billingAddress?: AddressSnapshot;
  // Keep IDs for reference if needed
  shippingAddressId: string;
  billingAddressId: string;
  paymentMethod: string;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
}
