import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '../services/cartService';
import type { CartData } from '../services/cartService';


export const CART_QUERY_KEY = ['cart'] as const;

// Empty cart default
const emptyCart: CartData = {
  items: [], itemCount: 0, subtotal: 0, discount: 0,
  shipping: 0, tax: 0, grandTotal: 0
};

export function useCart() {
  return useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: cartService.getCart,
    staleTime: 1000 * 30, // 30 seconds
    gcTime: 1000 * 60 * 5,
    placeholderData: emptyCart,
    retry: (count, err: any) => err?.status !== 401 && count < 2,
  });
}

export function useAddCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cartService.addItem,
    onSuccess: (data) => {
      qc.setQueryData(CART_QUERY_KEY, data);
    },
  });
}

export function useUpdateCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartService.updateItem(itemId, quantity),
    onSuccess: (data) => {
      qc.setQueryData(CART_QUERY_KEY, data);
    },
  });
}

export function useRemoveCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cartService.removeItem,
    onSuccess: (data) => {
      qc.setQueryData(CART_QUERY_KEY, data);
    },
  });
}

export function useClearCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cartService.clearCart,
    onSuccess: () => {
      qc.setQueryData(CART_QUERY_KEY, emptyCart);
    },
  });
}

export function useMergeCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cartService.mergeCart,
    onSuccess: (data) => {
      qc.setQueryData(CART_QUERY_KEY, data);
    },
  });
}

// Convenience: total quantity for badge
export function useCartCount() {
  const { data } = useCart();
  return data?.itemCount ?? 0;
}
