import { X, SlidersHorizontal } from 'lucide-react';
import type { ProductFilters, SortOption } from '../../types/product';
import { ProductSort } from './ProductSort';
import { Button } from '../ui/Button';

interface ProductToolbarProps {
  productCount: number;
  filters: ProductFilters;
  sortOption: SortOption;
  onSortChange: (val: SortOption) => void;
  onFilterRemove: (key: keyof ProductFilters, value: string | number) => void;
  onClearAll: () => void;
  onMobileFilterClick: () => void;
  onMobileSortClick: () => void;
}

export function ProductToolbar({
  productCount,
  filters,
  sortOption,
  onSortChange,
  onFilterRemove,
  onClearAll,
  onMobileFilterClick,
  onMobileSortClick
}: ProductToolbarProps) {
  const activeChips: { key: keyof ProductFilters; value: string; label: string }[] = [];

  const addChips = (key: keyof ProductFilters, values: (string | number)[], prefix: string = '') => {
    values.forEach(val => {
      if (val !== undefined && val !== '') {
        activeChips.push({ key, value: String(val), label: `${prefix}${val}` });
      }
    });
  };

  addChips('brands', filters.brands);
  addChips('categories', filters.categories);
  addChips('processors', filters.processors);
  addChips('ram', filters.ram);
  addChips('storage', filters.storage);
  addChips('gpu', filters.gpu);
  addChips('displaySizes', filters.displaySizes);
  addChips('refreshRates', filters.refreshRates);
  addChips('ratings', filters.ratings, '★ ');
  
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const min = filters.minPrice ?? 0;
    const max = filters.maxPrice ?? 'Max';
    activeChips.push({ key: 'minPrice', value: 'price', label: `₹${min} - ₹${max}` });
  }

  if (filters.inStock) {
    activeChips.push({ key: 'inStock', value: 'true', label: 'In Stock' });
  }

  return (
    <div className="flex flex-col gap-4 mb-6">
      {/* Top Bar (Count + Actions) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-lg font-medium text-foreground">
          {productCount} {productCount === 1 ? 'Product' : 'Products'}
        </h1>
        
        {/* Desktop Sort */}
        <div className="hidden md:block">
          <ProductSort value={sortOption} onChange={onSortChange} />
        </div>

        {/* Mobile Action Bar */}
        <div className="flex md:hidden gap-3 w-full">
          <Button variant="outline" className="flex-1 flex items-center justify-center gap-2" onClick={onMobileFilterClick}>
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
          <Button variant="outline" className="flex-1" onClick={onMobileSortClick}>
            Sort By
          </Button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
          <span className="text-sm text-muted whitespace-nowrap">Filters:</span>
          {activeChips.map((chip, i) => (
            <span
              key={`${chip.key}-${chip.value}-${i}`}
              className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground whitespace-nowrap"
            >
              {chip.label}
              <button
                type="button"
                className="rounded-full p-0.5 hover:bg-muted/20 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => {
                  if (chip.key === 'minPrice') {
                    onFilterRemove('minPrice', undefined as any);
                    onFilterRemove('maxPrice', undefined as any);
                  } else {
                    onFilterRemove(chip.key, chip.value);
                  }
                }}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <button
            onClick={onClearAll}
            className="text-sm font-medium text-accent hover:text-accent/80 whitespace-nowrap ml-2"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
