import { useQuery } from '@tanstack/react-query';
import { productService, type ProductFilters } from '../services/productService';

export const PRODUCTS_QUERY_KEY = 'products';

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: [PRODUCTS_QUERY_KEY, filters],
    queryFn: () => productService.getProducts(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
  });
}
