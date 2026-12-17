import api from './api';
import type { Category } from '../types/category';
import type { PaginatedResponse } from '../types/api';

export interface CategoryFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface MegaMenuSubcategory {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  sortOrder?: number;
  productCount?: number;
}

export interface MegaMenuBrand {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
}

export interface MegaMenuPromo {
  title: string;
  subtitle: string;
  badgeLabel: string;
  badgeValue: string;
  badgeSubtext: string;
  image: string;
  ctaText: string;
  ctaUrl: string;
}

export interface MegaMenuCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  productCount?: number;
  children: MegaMenuSubcategory[];
  brands: MegaMenuBrand[];
  promo: MegaMenuPromo;
}

export const categoryService = {
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get('/categories');
    return response.data.data;
  },

  getMegaMenu: async (): Promise<{ categories: MegaMenuCategory[] }> => {
    const response = await api.get('/categories/mega-menu');
    return response.data.data;
  },

  getCategoryBySlug: async (slug: string): Promise<Category | null> => {
    const response = await api.get(`/categories/${slug}`);
    return response.data.data;
  },

  getAdminCategories: async (filters: CategoryFilters = {}): Promise<PaginatedResponse<Category>> => {
    const response = await api.get('/categories/admin', { params: filters });
    return response.data;
  },

  createCategory: async (categoryData: any) => {
    const response = await api.post('/categories', categoryData);
    return response.data.data;
  },

  updateCategory: async (id: string, categoryData: any) => {
    const response = await api.patch(`/categories/${id}`, categoryData);
    return response.data.data;
  },

  deleteCategory: async (id: string) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },

  bulkUpdateStatus: async (ids: string[], status: 'ACTIVE' | 'INACTIVE' | 'DELETED') => {
    // Assuming backend supports this or we just use it temporarily if not implemented
    const response = await api.post('/categories/bulk-update', { ids, status });
    return response.data;
  }
};
