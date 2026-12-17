import apiClient from '../lib/apiClient';
import type { ApiResponse } from '../types/api';

export interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  sellingPrice: number;
  mrp: number;
  status: string;
  inStock: boolean;
}

export interface WishlistItem {
  id: string;
  product: WishlistProduct;
  addedAt: string;
}

export const wishlistService = {
  getWishlist: async (): Promise<WishlistItem[]> => {
    const { data } = await apiClient.get<ApiResponse<WishlistItem[]>>('/wishlist');
    return data.data;
  },

  addItem: async (productId: string): Promise<WishlistItem[]> => {
    const { data } = await apiClient.post<ApiResponse<WishlistItem[]>>('/wishlist/items', { productId });
    return data.data;
  },

  removeItem: async (productId: string): Promise<WishlistItem[]> => {
    const { data } = await apiClient.delete<ApiResponse<WishlistItem[]>>(`/wishlist/items/${productId}`);
    return data.data;
  },

  moveToCart: async (productId: string): Promise<WishlistItem[]> => {
    const { data } = await apiClient.post<ApiResponse<WishlistItem[]>>(`/wishlist/items/${productId}/move-to-cart`);
    return data.data;
  },

  mergeWishlist: async (productIds: string[]): Promise<WishlistItem[]> => {
    const { data } = await apiClient.post<ApiResponse<WishlistItem[]>>('/wishlist/merge', { productIds });
    return data.data;
  },

  getProductsBatch: async (productIds: string[]): Promise<WishlistProduct[]> => {
    if (!productIds.length) return [];
    const ids = productIds.join(',');
    const { data } = await apiClient.get<ApiResponse<WishlistProduct[]>>(`/products/batch?ids=${ids}`);
    return data.data;
  }
};
