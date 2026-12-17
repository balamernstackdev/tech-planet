import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../services/notificationService';
import { useAuthStore } from '../store/authStore';

export const useCustomerNotifications = (params?: any) => {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ['notifications', 'customer', params],
    queryFn: () => notificationService.getCustomerNotifications(params),
    enabled: isAuthenticated,
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationService.deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useNotificationPreferences = () => {
  return useQuery({
    queryKey: ['notifications', 'preferences'],
    queryFn: () => notificationService.getPreferences(),
  });
};

export const useUpdateNotificationPreference = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { category: string; channel: string; enabled: boolean }) =>
      notificationService.updatePreference(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', 'preferences'] });
    },
  });
};

// Admin Notifications
export const useAdminNotifications = (params?: any) => {
  return useQuery({
    queryKey: ['notifications', 'admin', params],
    queryFn: () => notificationService.getAdminNotifications(params),
  });
};

export const useAdminMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationService.adminMarkAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', 'admin'] });
    },
  });
};

export const useBroadcastNotification = () => {
  return useMutation({
    mutationFn: (data: { title: string; message: string; category: string; priority: string; channels: string[] }) =>
      notificationService.broadcast(data)
  });
};
