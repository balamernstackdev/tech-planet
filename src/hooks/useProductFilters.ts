import { useSearchParams } from 'react-router-dom';
import type { ProductFilters, SortOption } from '../types/product';
import { useMemo, useCallback } from 'react';

const parseArray = (val: string | null): string[] => {
  if (!val) return [];
  return val.split(',').filter(Boolean);
};

const parseNumArray = (val: string | null): number[] => {
  return parseArray(val).map(Number).filter((n) => !isNaN(n));
};

// Map ProductFilters keys to canonical URL query parameter names
const FILTER_PARAM_MAP: Record<keyof ProductFilters, string> = {
  categories: 'category',
  brands: 'brand',
  processors: 'processor',
  ram: 'ram',
  storage: 'storage',
  gpu: 'gpu',
  displaySizes: 'displaySize',
  refreshRates: 'refreshRate',
  ratings: 'rating',
  minPrice: 'minPrice',
  maxPrice: 'maxPrice',
  inStock: 'inStock',
};

export const useProductFilters = (initialCategory?: string) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<ProductFilters>(() => {
    const hasCategoryParam = searchParams.has('category');
    const rawCategories = hasCategoryParam
      ? parseArray(searchParams.get('category'))
      : initialCategory
      ? [initialCategory]
      : [];

    return {
      categories: rawCategories,
      brands: parseArray(searchParams.get('brand')),
      processors: parseArray(searchParams.get('processor')),
      ram: parseArray(searchParams.get('ram')),
      storage: parseArray(searchParams.get('storage')),
      gpu: parseArray(searchParams.get('gpu')),
      displaySizes: parseArray(searchParams.get('displaySize')),
      refreshRates: parseArray(searchParams.get('refreshRate')),
      ratings: parseNumArray(searchParams.get('rating')),
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      inStock: searchParams.has('inStock') ? searchParams.get('inStock') === 'true' : undefined,
    };
  }, [searchParams, initialCategory]);

  const sortOption = useMemo<SortOption>(() => {
    return (searchParams.get('sort') as SortOption) || 'recommended';
  }, [searchParams]);

  const searchQuery = useMemo(() => searchParams.get('search') || '', [searchParams]);

  const page = useMemo(() => {
    const p = Number(searchParams.get('page'));
    return p > 0 ? p : 1;
  }, [searchParams]);

  // Update a specific filter array (toggle value)
  const toggleFilterArray = useCallback(
    (key: keyof ProductFilters, value: string | number) => {
      const paramKey = FILTER_PARAM_MAP[key] || key;
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);

        let currentVals: string[];
        if (key === 'categories' && !next.has('category') && initialCategory) {
          currentVals = [initialCategory];
        } else {
          currentVals = parseArray(next.get(paramKey));
        }

        const valStr = String(value);
        const valLower = valStr.toLowerCase();
        const exists = currentVals.some((v) => v.toLowerCase() === valLower);

        const newVals = exists
          ? currentVals.filter((v) => v.toLowerCase() !== valLower)
          : [...currentVals, valStr];

        if (newVals.length > 0) {
          next.set(paramKey, newVals.join(','));
        } else if (key === 'categories' && initialCategory) {
          // Explicitly mark category cleared so initialCategory does not re-apply
          next.set('category', '');
        } else {
          next.delete(paramKey);
        }

        next.delete('page');
        return next;
      }, { replace: true });
    },
    [setSearchParams, initialCategory]
  );

  // Update a single filter value
  const setFilterValue = useCallback(
    (key: keyof ProductFilters | 'sort' | 'search' | 'page', value: string | number | undefined) => {
      const paramKey = (FILTER_PARAM_MAP as Record<string, string>)[key] || key;
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);

        if (value === undefined || value === '') {
          next.delete(paramKey);
        } else {
          next.set(paramKey, String(value));
        }

        if (key !== 'page') {
          next.delete('page');
        }

        return next;
      }, { replace: true });
    },
    [setSearchParams]
  );

  const clearAllFilters = useCallback(() => {
    const next = new URLSearchParams();
    if (initialCategory) {
      next.set('category', '');
    }
    setSearchParams(next, { replace: true });
  }, [setSearchParams, initialCategory]);

  return {
    filters,
    sortOption,
    searchQuery,
    page,
    toggleFilterArray,
    setFilterValue,
    clearAllFilters,
  };
};
