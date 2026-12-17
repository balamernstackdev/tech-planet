/**
 * CartContext.tsx — Server-backed cart
 *
 * This replaces the previous localStorage-only cart.
 * It wraps the React Query useCart hooks to provide the same
 * interface that existing components expect, so they need
 * minimal changes.
 *
 * Authenticated users → cart stored on server against userId
 * Guest users        → cart stored on server against guest cookie token
 */
import { createContext, useContext, useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import {
  useCart as useCartQuery,
  useAddCartItem,
  useUpdateCartItem,
  useRemoveCartItem,
  useClearCart,
} from '../hooks/useCart';
import type { CartItem as ServerCartItem, CartData } from '../services/cartService';
import type { CartItem as LegacyCartItem, AppliedCoupon } from '../types/cart';
import { toast } from 'sonner';

// ─── Types (backward-compat shape for existing components) ──────────────────

interface CartContextType {
  items: LegacyCartItem[];
  cartCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  grandTotal: number;
  isLoading: boolean;
  appliedCoupon: AppliedCoupon | null;
  addItem: (payload: { productId: string; variantId?: string | null; quantity: number }) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number, maxStock?: number) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (c: AppliedCoupon) => void;
  removeCoupon: () => void;
  rawData: CartData | undefined;
}

// ─── Mapper: server item → legacy-compat shape ──────────────────────────────
function toLegacy(item: ServerCartItem): LegacyCartItem {
  let variantAttributes: Record<string, string> | undefined;
  if (item.variant?.label) {
    variantAttributes = { 'Variant': item.variant.label };
  }

  return {
    id: item.id,
    productId: item.product.id,
    variantId: item.variant?.id,
    productName: item.product.name,
    brand: item.product.brand ?? '',
    image: item.product.image ?? '',
    price: item.unitPrice,
    mrp: item.mrp,
    quantity: item.quantity,
    stock: item.availableStock,
    slug: item.product.slug,
    variantAttributes,
  };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useCartQuery();
  const addMutation = useAddCartItem();
  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();
  const clearMutation = useClearCart();

  // Coupon state — client-side for now, prepared for server-side validation later
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  const items: LegacyCartItem[] = (data?.items ?? []).map(toLegacy);

  const addItem = useCallback(async (payload: { productId: string; variantId?: string | null; quantity: number }) => {
    await addMutation.mutateAsync(payload);
  }, [addMutation]);

  const removeItem = useCallback(async (id: string) => {
    await removeMutation.mutateAsync(id);
  }, [removeMutation]);

  const updateQuantity = useCallback(async (id: string, quantity: number, maxStock?: number) => {
    if (quantity < 1) {
      toast.error('Quantity cannot be less than 1.');
      return;
    }
    if (maxStock !== undefined && quantity > maxStock) {
      toast.error(`Only ${maxStock} units are available.`);
      return;
    }
    
    try {
      await updateMutation.mutateAsync({ itemId: id, quantity });
    } catch (error) {
      toast.error('Your cart could not be updated. Please try again.');
    }
  }, [updateMutation]);

  const clearCart = useCallback(async () => {
    await clearMutation.mutateAsync();
    setAppliedCoupon(null);
  }, [clearMutation]);

  const applyCoupon = useCallback((coupon: AppliedCoupon) => {
    setAppliedCoupon(coupon);
    toast.success(`Coupon "${coupon.code}" applied!`);
  }, []);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    toast.info('Coupon removed.');
  }, []);

  return (
    <CartContext.Provider value={{
      items,
      cartCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: data?.subtotal ?? 0,
      discount: data?.discount ?? 0,
      shipping: data?.shipping ?? 0,
      tax: data?.tax ?? 0,
      grandTotal: data?.grandTotal ?? 0,
      isLoading,
      appliedCoupon,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      applyCoupon,
      removeCoupon,
      rawData: data,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
