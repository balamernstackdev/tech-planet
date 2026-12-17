import apiClient from '../lib/apiClient';

export const adminService = {
  async getDashboardData(dateRange: string = '30_DAYS') {
    const { data } = await apiClient.get(`/admin/dashboard?dateRange=${dateRange}`);
    return data.data;
  },

  async adjustPoints(customerId: string, points: number, reason: string) {
    const { data } = await apiClient.post(`/admin/rewards/customers/${customerId}/adjust`, {
      points,
      reason
    });
    return data.data;
  }
};
