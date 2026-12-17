/**
 * WishlistContext.tsx — Server-backed wishlist
 *
 * Authenticated users → wishlist stored on server
 * Guest users → wishlist button redirects to login
 *
 * Keeps the same interface (addItem, removeItem, toggleItem, isWishlisted)
 * so existing components need no changes.
 */
import { createContext, useContext, useCallback, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import {
  useWishlist as useWishlistQuery,
  useAddWishlistItem,
  useRemoveWishlistItem,
} from '../hooks/useWishlist';
import { useAuthStore } from '../store/authStore';
import type { WishlistItem } from '../services/wishlistService';

const WISHLIST_STORAGE_KEY = 'tech_planet_guest_wishlist';

interface WishlistContextType {
  items: string[];
  serverItems?: WishlistItem[];
  isLoading: boolean;
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  toggleItem: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const { data = [], isLoading } = useWishlistQuery();
  const addMutation = useAddWishlistItem();
  const removeMutation = useRemoveWishlistItem();

  // Guest State
  const [localItems, setLocalItems] = useState<string[]>(() => {
    const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(localItems));
  }, [localItems]);

  const productIds = isAuthenticated 
    ? data.map(item => item.product.id)
    : localItems;

  const addItem = useCallback((productId: string) => {
    if (isAuthenticated) {
      addMutation.mutate(productId);
    } else {
      setLocalItems(prev => prev.includes(productId) ? prev : [...prev, productId]);
    }
  }, [isAuthenticated, addMutation]);

  const removeItem = useCallback((productId: string) => {
    if (isAuthenticated) {
      removeMutation.mutate(productId);
    } else {
      setLocalItems(prev => prev.filter(id => id !== productId));
    }
  }, [isAuthenticated, removeMutation]);

  const toggleItem = useCallback((productId: string) => {
    if (productIds.includes(productId)) {
      removeItem(productId);
    } else {
      addItem(productId);
    }
  }, [productIds, addItem, removeItem]);

  const isWishlisted = useCallback((productId: string) => {
    return productIds.includes(productId);
  }, [productIds]);

  const clearWishlist = useCallback(() => {
    if (!isAuthenticated) {
      setLocalItems([]);
    }
  }, [isAuthenticated]);

  return (
    <WishlistContext.Provider value={{
      items: productIds,
      serverItems: isAuthenticated ? data : undefined,
      isLoading,
      addItem,
      removeItem,
      toggleItem,
      isWishlisted,
      clearWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
