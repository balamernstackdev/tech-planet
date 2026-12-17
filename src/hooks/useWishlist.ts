import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wishlistService } from '../services/wishlistService';
import { CART_QUERY_KEY } from './useCart';
import { useAuthStore } from '../store/authStore';

export const WISHLIST_QUERY_KEY = ['wishlist'] as const;

export function useWishlist() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: WISHLIST_QUERY_KEY,
    queryFn: wishlistService.getWishlist,
    enabled: isAuthenticated,
    staleTime: 1000 * 60,
    placeholderData: [],
  });
}

export function useAddWishlistItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wishlistService.addItem,
    onSuccess: (data) => {
      qc.setQueryData(WISHLIST_QUERY_KEY, data);
    },
  });
}

export function useRemoveWishlistItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wishlistService.removeItem,
    onSuccess: (data) => {
      qc.setQueryData(WISHLIST_QUERY_KEY, data);
    },
  });
}

export function useMoveWishlistToCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wishlistService.moveToCart,
    onSuccess: (wishlistData) => {
      qc.setQueryData(WISHLIST_QUERY_KEY, wishlistData);
      qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
}

export function useMergeWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wishlistService.mergeWishlist,
    onSuccess: (data) => {
      qc.setQueryData(WISHLIST_QUERY_KEY, data);
    },
  });
}

export function useBatchProducts(productIds: string[]) {
  return useQuery({
    queryKey: ['products', 'batch', productIds.join(',')],
    queryFn: () => wishlistService.getProductsBatch(productIds),
    enabled: productIds.length > 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Check if a product is in wishlist
export function useIsWishlisted(productId: string): boolean {
  const { data = [] } = useWishlist();
  return data.some(item => item.product.id === productId);
}
