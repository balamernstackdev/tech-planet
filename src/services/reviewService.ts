import apiClient from '../lib/apiClient';

export const reviewService = {
  // Public
  getProductReviews: async (productId: string, params?: any) => {
    const response = await apiClient.get(`/products/${productId}/reviews`, { params });
    return response.data;
  },

  getProductRatingSummary: async (productId: string) => {
    const response = await apiClient.get(`/products/${productId}/reviews/summary`);
    return response.data.data;
  },

  checkEligibility: async (productId: string) => {
    const response = await apiClient.get(`/products/${productId}/reviews/eligibility`);
    return response.data.data.eligible;
  },

  // Customer
  createReview: async (productId: string, data: any) => {
    const response = await apiClient.post(`/products/${productId}/reviews`, data);
    return response.data.data;
  },

  getCustomerReviews: async () => {
    const response = await apiClient.get(`/customer/reviews`);
    return response.data.data;
  },

  updateReview: async (id: string, data: any) => {
    const response = await apiClient.put(`/customer/reviews/${id}`, data);
    return response.data.data;
  },

  deleteReview: async (id: string) => {
    const response = await apiClient.delete(`/customer/reviews/${id}`);
    return response.data;
  },

  // Admin
  getAdminReviews: async (params?: any) => {
    const response = await apiClient.get(`/admin/reviews`, { params });
    return response.data.data;
  },

  getAdminReviewById: async (id: string) => {
    const response = await apiClient.get(`/admin/reviews/${id}`);
    return response.data.data;
  },

  moderateReview: async (id: string, action: 'approve' | 'reject' | 'hide', reason?: string) => {
    const response = await apiClient.post(`/admin/reviews/${id}/${action}`, { reason });
    return response.data.data;
  }
};
