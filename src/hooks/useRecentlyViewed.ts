import { useState, useEffect, useCallback } from 'react';
import type { Product } from '../types/product';
import { storage } from '../utils/storage';

const STORAGE_KEY = 'ecommerce_recently_viewed';
const MAX_ITEMS = 10;

export function useRecentlyViewed() {
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);

  // Load initial from local storage
  useEffect(() => {
    const stored = storage.get<Product[]>(STORAGE_KEY, []);
    setRecentlyViewed(stored);
  }, []);

  const addRecentlyViewed = useCallback((product: Product) => {
    setRecentlyViewed((prev) => {
      // Remove if it already exists
      const filtered = prev.filter((p) => p.id !== product.id);
      
      // Add to front
      const updated = [product, ...filtered].slice(0, MAX_ITEMS);
      
      storage.set(STORAGE_KEY, updated);
      
      return updated;
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    storage.remove(STORAGE_KEY);
  }, []);

  return {
    recentlyViewed,
    addRecentlyViewed,
    clearRecentlyViewed
  };
}
