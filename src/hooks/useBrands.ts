import { useQuery } from '@tanstack/react-query';
import { brandService } from '../services/brandService';

export const BRANDS_QUERY_KEY = 'brands';

export function useBrands() {
  return useQuery({
    queryKey: [BRANDS_QUERY_KEY],
    queryFn: () => brandService.getBrands(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useFeaturedBrands() {
  return useQuery({
    queryKey: [BRANDS_QUERY_KEY, 'featured'],
    queryFn: async () => {
      const brands = await brandService.getBrands();
      // In a real scenario, this filtering could be done on the backend 
      // by passing a query parameter (e.g. ?isFeatured=true)
      return brands.filter(b => b.isFeatured).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useBrand(slug: string) {
  return useQuery({
    queryKey: [BRANDS_QUERY_KEY, slug],
    queryFn: () => brandService.getBrandBySlug(slug),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });
}
