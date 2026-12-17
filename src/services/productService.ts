import apiClient from '../lib/apiClient';
import type { Product } from '../types/product';
import type { PaginatedResponse, ApiResponse } from '../types/api';

export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  rating?: number;
  availability?: string;
}

export const productService = {
  getProducts: async (filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> => {
    // Clean out undefined or empty filters
    const params = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v != null && v !== '')
    );
    
    const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', { params });
    return data;
  },

  getProductBySlug: async (slug: string): Promise<Product | null> => {
    try {
      const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${slug}`);
      return data.data;
    } catch (error: any) {
      if (error.response?.status === 404) return null;
      throw error;
    }
  },

  // Admin APIs
  getAdminProducts: async (filters: ProductFilters & { includeArchived?: boolean } = {}): Promise<PaginatedResponse<Product>> => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v != null && v !== '')
    );
    const { data } = await apiClient.get<PaginatedResponse<Product>>('/admin/products', { params });
    return data;
  },

  createProduct: async (productData: any) => {
    const { data } = await apiClient.post('/admin/products', productData);
    return data.data;
  },

  updateProduct: async (id: string, productData: any) => {
    const { data } = await apiClient.patch(`/admin/products/${id}`, productData);
    return data.data;
  },

  deleteProduct: async (id: string) => {
    const { data } = await apiClient.delete(`/admin/products/${id}`);
    return data.success;
  },

  bulkUpdateStatus: async (productIds: string[], status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED') => {
    const { data } = await apiClient.patch('/admin/products/bulk-status', { productIds, status });
    return data.success;
  },

  // Image Management
  generateImage: async (productId: string) => {
    const { data } = await apiClient.post(`/admin/products/${productId}/images/generate`);
    return data.data;
  },

  bulkGenerateImages: async () => {
    const { data } = await apiClient.post('/admin/products/images/bulk-generate');
    return data.data;
  }
};
