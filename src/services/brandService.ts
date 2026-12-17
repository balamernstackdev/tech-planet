import type { Brand } from '../types/brand';
import type { PaginatedResponse } from '../types/api';

export interface BrandFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

let mockBrands: Brand[] = [
  { id: 'b1', name: 'Apple', slug: 'apple', logo: '/images/brands/apple.svg', status: 'ACTIVE', isFeatured: true, displayOrder: 1, _count: { products: 45 }, createdAt: new Date().toISOString() },
  { id: 'b2', name: 'Samsung', slug: 'samsung', logo: '/images/brands/samsung.svg', status: 'ACTIVE', isFeatured: true, displayOrder: 2, _count: { products: 80 }, createdAt: new Date().toISOString() },
  { id: 'b3', name: 'Dell', slug: 'dell', logo: '/images/brands/dell.svg', status: 'INACTIVE', isFeatured: false, displayOrder: 3, _count: { products: 24 }, createdAt: new Date().toISOString() },
  { id: 'b4', name: 'Logitech', slug: 'logitech', logo: '/images/brands/logitech.svg', status: 'ACTIVE', isFeatured: false, displayOrder: 4, _count: { products: 0 }, createdAt: new Date().toISOString() }
];

export const brandService = {
  getBrands: async (): Promise<Brand[]> => {
    return new Promise(resolve => setTimeout(() => resolve(mockBrands.filter(b => b.status === 'ACTIVE')), 300));
  },

  getBrandBySlug: async (slug: string): Promise<Brand | null> => {
    return new Promise(resolve => setTimeout(() => resolve(mockBrands.find(b => b.slug === slug) || null), 200));
  },

  getBrandById: async (id: string): Promise<Brand | null> => {
    return new Promise(resolve => setTimeout(() => resolve(mockBrands.find(b => b.id === id) || null), 200));
  },

  getAdminBrands: async (filters: BrandFilters = {}): Promise<PaginatedResponse<Brand>> => {
    return new Promise(resolve => setTimeout(() => {
      let result = [...mockBrands];
      
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(b => b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q));
      }
      if (filters.status) {
        result = result.filter(b => b.status === filters.status);
      }

      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const startIndex = (page - 1) * limit;
      const paginatedData = result.slice(startIndex, startIndex + limit);

      resolve({
        success: true,
        message: 'Success',
        data: paginatedData,
        meta: { total: result.length, page, limit, totalPages: Math.ceil(result.length / limit) }
      });
    }, 400));
  },

  createBrand: async (brandData: any) => {
    return new Promise(resolve => setTimeout(() => {
      const newBrand: Brand = {
        ...brandData,
        id: `brnd_${Date.now()}`,
        _count: { products: 0 },
        createdAt: new Date().toISOString()
      };
      mockBrands.push(newBrand);
      resolve(newBrand);
    }, 500));
  },

  updateBrand: async (id: string, brandData: any) => {
    return new Promise(resolve => setTimeout(() => {
      const idx = mockBrands.findIndex(b => b.id === id);
      if (idx > -1) {
        mockBrands[idx] = { ...mockBrands[idx], ...brandData };
      }
      resolve(mockBrands[idx]);
    }, 500));
  },

  deleteBrand: async (id: string) => {
    return new Promise((resolve, reject) => setTimeout(() => {
      const brand = mockBrands.find(b => b.id === id);
      if (!brand) return reject(new Error('Brand not found'));
      
      if (brand._count && brand._count.products > 0) {
        return reject(new Error('Cannot delete brand with associated products.'));
      }
      
      mockBrands = mockBrands.filter(b => b.id !== id);
      resolve(true);
    }, 500));
  },

  bulkUpdateStatus: async (ids: string[], status: 'ACTIVE' | 'INACTIVE' | 'DELETED') => {
    return new Promise((resolve, reject) => setTimeout(() => {
      if (status === 'DELETED') {
        const hasDependencies = mockBrands.some(b => ids.includes(b.id) && (b._count && b._count.products > 0));
        if (hasDependencies) return reject(new Error('Some brands have dependencies and cannot be deleted.'));
        mockBrands = mockBrands.filter(b => !ids.includes(b.id));
      } else {
        mockBrands = mockBrands.map(b => ids.includes(b.id) ? { ...b, status } : b);
      }
      resolve(true);
    }, 500));
  }
};
