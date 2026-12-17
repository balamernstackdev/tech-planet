import apiClient from '../lib/apiClient';
import type { Product } from '../types/product';
import type { PaginatedResponse, ApiResponse } from '../types/api';

export const adminProductService = {
  async getProducts(filters: any = {}): Promise<PaginatedResponse<Product>> {
    const { data } = await apiClient.get<PaginatedResponse<Product>>('/admin/products', { params: filters });
    return data;
  },

  async getProduct(id: string): Promise<Product | null> {
    try {
      const { data } = await apiClient.get<ApiResponse<Product>>(`/admin/products/${id}`);
      return data.data;
    } catch (e) {
      return null;
    }
  },

  async getKPIs(): Promise<any> {
    const { data } = await apiClient.get<ApiResponse<any>>('/admin/products/kpis');
    return data.data;
  },

  async deleteProduct(id: string): Promise<void> {
    await apiClient.delete(`/admin/products/${id}`);
  },

  async bulkUpdateStatus(productIds: string[], status: string): Promise<void> {
    await apiClient.patch('/admin/products/bulk-status', { productIds, status });
  },

  async bulkUpdateCategory(productIds: string[], categoryId: string): Promise<void> {
    await apiClient.patch('/admin/products/bulk-category', { productIds, categoryId });
  },

  async createProduct(data: any): Promise<Product> {
    const res = await apiClient.post<ApiResponse<Product>>('/admin/products', data);
    return res.data.data;
  },

  async updateProduct(id: string, data: any): Promise<Product> {
    const res = await apiClient.patch<ApiResponse<Product>>(`/admin/products/${id}`, data);
    return res.data.data;
  },

  async importProducts(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<ApiResponse<any>>('/admin/products/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  }
};
