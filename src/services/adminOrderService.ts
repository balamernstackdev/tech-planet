import type { Order, OrderStatus } from '../types/order';
import { orderService as frontOrderService } from './orderService';

// Define strict state machine transitions
export const VALID_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ['CONFIRMED', 'CANCELLED'],
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['PACKED', 'SHIPPED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['OUT_FOR_DELIVERY', 'DELIVERED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'RETURN_REQUESTED'],
  DELIVERED: ['RETURN_REQUESTED'],
  RETURN_REQUESTED: ['RETURNED'],
  RETURNED: ['REFUNDED'],
  CANCELLED: ['REFUNDED'],
  REFUNDED: []
};

export const adminOrderService = {
  async getOrders(): Promise<Order[]> {
    return new Promise(resolve => setTimeout(async () => {
      // Return a list of mocked admin orders
      resolve([
        {
          id: 'ORD-000124',
          userId: 'usr-1',
          items: [{ id: 'i1', productId: 'p1', productName: 'Dell Inspiron 15', quantity: 1, price: 54999, image: '' }],
          subtotal: 54999, discount: 0, shipping: 0, tax: 9899, total: 64898,
          status: 'PROCESSING', paymentStatus: 'PAID', paymentMethod: 'UPI',
          shippingAddressId: 'a1', billingAddressId: 'a1', createdAt: '2026-09-18T10:00:00Z'
        },
        {
          id: 'ORD-000125',
          userId: 'usr-2',
          items: [{ id: 'i2', productId: 'p2', productName: 'Logitech Mouse', quantity: 2, price: 5000, image: '' }],
          subtotal: 10000, discount: 0, shipping: 50, tax: 1800, total: 11850,
          status: 'PENDING', paymentStatus: 'PENDING', paymentMethod: 'COD',
          shippingAddressId: 'a2', billingAddressId: 'a2', createdAt: '2026-09-17T14:30:00Z'
        }
      ]);
    }, 400));
  },
  
  async getOrder(id: string): Promise<Order | null> {
    const order = await frontOrderService.getOrderById(id);
    return order || null;
  },

  async updateOrderStatus(_id: string, newStatus: OrderStatus, trackingInfo?: any): Promise<void> {
    return new Promise((resolve, reject) => setTimeout(() => {
      // In a real app, backend would validate this transition against VALID_STATUS_TRANSITIONS
      if (newStatus === 'SHIPPED' && (!trackingInfo || !trackingInfo.trackingNumber)) {
        return reject(new Error('Tracking information is required when marking as Shipped.'));
      }
      resolve();
    }, 600));
  }
};
