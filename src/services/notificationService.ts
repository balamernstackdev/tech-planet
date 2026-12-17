import apiClient from '../lib/apiClient';

export interface Notification {
  id: string;
  type: string;
  category: string;
  priority: string;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  status: 'UNREAD' | 'READ' | 'DISMISSED' | 'ARCHIVED';
  readAt?: string;
  createdAt: string;
}

export interface NotificationPreference {
  id: string;
  category: string;
  channel: string;
  enabled: boolean;
}

export const notificationService = {
  // Customer
  getCustomerNotifications: async (params?: any) => {
    const response = await apiClient.get('/customer/notifications', { params });
    return response.data.data;
  },

  markAsRead: async (id: string) => {
    const response = await apiClient.patch(`/customer/notifications/${id}/read`);
    return response.data.data;
  },

  markAllAsRead: async () => {
    const response = await apiClient.patch(`/customer/notifications/read-all`);
    return response.data;
  },

  deleteNotification: async (id: string) => {
    const response = await apiClient.delete(`/customer/notifications/${id}`);
    return response.data;
  },

  getPreferences: async () => {
    const response = await apiClient.get('/customer/notifications/preferences');
    return response.data.data;
  },

  updatePreference: async (data: { category: string; channel: string; enabled: boolean }) => {
    const response = await apiClient.put('/customer/notifications/preferences', data);
    return response.data.data;
  },

  // Admin
  getAdminNotifications: async (params?: any) => {
    const response = await apiClient.get('/admin/notifications', { params });
    return response.data.data;
  },

  adminMarkAsRead: async (id: string) => {
    const response = await apiClient.patch(`/admin/notifications/${id}/read`);
    return response.data.data;
  },
  
  broadcast: async (data: { title: string; message: string; category: string; priority: string; channels: string[] }) => {
    const response = await apiClient.post('/admin/notifications/broadcast', data);
    return response.data.data;
  }
};
