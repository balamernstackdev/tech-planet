import apiClient from '../lib/apiClient';
import type { ApiResponse } from '../types/api';

export interface CartProduct {
  id: string;
  productCode: string;
  name: string;
  slug: string;
  image: string | null;
  brand: string | null;
  status: string;
}

export interface CartVariant {
  id: string;
  sku: string;
  label: string | null;
}

export interface CartItem {
  id: string;
  product: CartProduct;
  variant: CartVariant | null;
  quantity: number;
  unitPrice: number;
  mrp: number;
  lineTotal: number;
  availableStock: number;
  isAvailable: boolean;
}

export interface CartData {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  grandTotal: number;
}

export const cartService = {
  getCart: async (): Promise<CartData> => {
    const { data } = await apiClient.get<ApiResponse<CartData>>('/cart');
    return data.data;
  },

  addItem: async (payload: { productId: string; variantId?: string | null; quantity: number }): Promise<CartData> => {
    const { data } = await apiClient.post<ApiResponse<CartData>>('/cart/items', payload);
    return data.data;
  },

  updateItem: async (itemId: string, quantity: number): Promise<CartData> => {
    const { data } = await apiClient.patch<ApiResponse<CartData>>(`/cart/items/${itemId}`, { quantity });
    return data.data;
  },

  removeItem: async (itemId: string): Promise<CartData> => {
    const { data } = await apiClient.delete<ApiResponse<CartData>>(`/cart/items/${itemId}`);
    return data.data;
  },

  clearCart: async (): Promise<CartData> => {
    const { data } = await apiClient.delete<ApiResponse<CartData>>('/cart');
    return data.data;
  },

  mergeCart: async (): Promise<CartData> => {
    const { data } = await apiClient.post<ApiResponse<CartData>>('/cart/merge');
    return data.data;
  },
};
