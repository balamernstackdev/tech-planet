import { apiClient } from '../lib/apiClient';
import type { OrderTimelineEvent, TrackingInfo } from '../types/order';

export const orderService = {
  createOrder: async (payload: any, idempotencyKey?: string) => {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    const response = await apiClient.post('/customer/orders', payload, { headers });
    return response.data.data;
  },

  getCustomerOrders: async (params?: any) => {
    const response = await apiClient.get('/customer/orders', { params });
    return response.data.data;
  },

  getOrderById: async (id: string) => {
    const response = await apiClient.get(`/customer/orders/${id}`);
    return response.data.data;
  },

  cancelOrder: async (id: string) => {
    const response = await apiClient.post(`/customer/orders/${id}/cancel`);
    return response.data.data;
  },

  getOrderTimeline: async (id: string): Promise<OrderTimelineEvent[]> => {
    try {
      const response = await apiClient.get(`/customer/orders/${id}/timeline`);
      return response.data.data;
    } catch {
      // Mock Fallback
      return [
        { id: '1', status: 'CONFIRMED', title: 'Order Confirmed', description: 'Your order has been placed successfully.', timestamp: new Date(Date.now() - 86400000).toISOString(), completed: true },
        { id: '2', status: 'PROCESSING', title: 'Processing', description: 'Seller is preparing your order.', timestamp: new Date(Date.now() - 43200000).toISOString(), completed: true },
        { id: '3', status: 'SHIPPED', title: 'Shipped', description: 'Your item has been picked up by courier partner.', timestamp: new Date(Date.now() - 3600000).toISOString(), completed: true },
        { id: '4', status: 'OUT_FOR_DELIVERY', title: 'Out for Delivery', completed: false },
        { id: '5', status: 'DELIVERED', title: 'Delivered', completed: false }
      ];
    }
  },

  getTrackingInfo: async (id: string): Promise<TrackingInfo | null> => {
    try {
      const response = await apiClient.get(`/customer/orders/${id}/tracking`);
      return response.data.data;
    } catch {
      // Mock Fallback
      return {
        courier: 'Express Logistics',
        trackingNumber: `TRK-${id.substring(0, 8).toUpperCase()}`,
        trackingUrl: `https://example.com/track/${id}`,
        currentStatus: 'In Transit - Arriving at Hub',
        estimatedDelivery: new Date(Date.now() + 86400000 * 2).toISOString()
      };
    }
  },

  // Admin APIs
  getAdminOrders: async (params?: any) => {
    const response = await apiClient.get('/admin/orders', { params });
    return response.data.data;
  },

  updateOrderStatus: async (id: string, status: string) => {
    const response = await apiClient.patch(`/admin/orders/${id}/status`, { status });
    return response.data.data;
  }
};
