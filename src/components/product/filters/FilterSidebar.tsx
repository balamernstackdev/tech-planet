import { FilterSection } from './FilterSection';
import { BrandFilter } from './BrandFilter';
import { CheckboxFilter } from './CheckboxFilter';
import { PriceFilter } from './PriceFilter';
import type { ProductFilters } from '../../../types/product';

// Static filter options
const CATEGORIES = ['Gaming Laptops', 'Business Laptops', 'MacBooks', 'Accessories'];
const PROCESSORS = ['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'Apple M2', 'Apple M3', 'Apple M4'];
const RAMS = ['8GB', '16GB', '32GB', '64GB'];
const STORAGES = ['256GB', '512GB', '1TB', '2TB'];
const GPUS = ['Integrated', 'RTX 3050', 'RTX 4060', 'RTX 4070', 'RTX 4080'];
const DISPLAYS = ['13"', '14"', '15.6"', '16"', '17.3"'];
const REFRESH_RATES = ['60Hz', '120Hz', '144Hz', '165Hz', '240Hz'];
const BRANDS = ['ASUS', 'Dell', 'HP', 'Lenovo', 'Acer', 'MSI', 'Apple', 'Logitech', 'Razer'];
const RATINGS = [
  { label: '4★ & above', value: '4' },
  { label: '3★ & above', value: '3' },
];

interface FilterSidebarProps {
  filters: ProductFilters;
  toggleFilterArray: (key: keyof ProductFilters, value: string | number) => void;
  setFilterValue: (key: keyof ProductFilters, value: string | number | undefined) => void;
  clearAllFilters: () => void;
  className?: string;
}

export function FilterSidebar({ filters, toggleFilterArray, setFilterValue, clearAllFilters, className = '' }: FilterSidebarProps) {
  const hasActiveFilters = 
    filters.brands.length > 0 || 
    filters.categories.length > 0 ||
    filters.processors.length > 0 ||
    filters.ram.length > 0 ||
    filters.storage.length > 0 ||
    filters.gpu.length > 0 ||
    filters.displaySizes.length > 0 ||
    filters.refreshRates.length > 0 ||
    filters.ratings.length > 0 ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.inStock !== undefined;

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <h2 className="text-lg font-bold text-foreground">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm font-medium text-accent hover:text-accent/80 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar py-2 pr-2 space-y-2">
        <FilterSection title="Category">
          <CheckboxFilter
            options={CATEGORIES}
            selectedValues={filters.categories}
            onChange={(val) => toggleFilterArray('categories', val)}
          />
        </FilterSection>

        <FilterSection title="Brand">
          <BrandFilter
            brands={BRANDS}
            selectedBrands={filters.brands}
            onChange={(val) => toggleFilterArray('brands', val)}
          />
        </FilterSection>

        <FilterSection title="Price">
          <PriceFilter
            minPrice={filters.minPrice}
            maxPrice={filters.maxPrice}
            onPriceChange={(min, max) => {
              setFilterValue('minPrice', min);
              setFilterValue('maxPrice', max);
            }}
          />
        </FilterSection>

        <FilterSection title="Processor" defaultExpanded={false}>
          <CheckboxFilter
            options={PROCESSORS}
            selectedValues={filters.processors}
            onChange={(val) => toggleFilterArray('processors', val)}
          />
        </FilterSection>

        <FilterSection title="RAM" defaultExpanded={false}>
          <CheckboxFilter
            options={RAMS}
            selectedValues={filters.ram}
            onChange={(val) => toggleFilterArray('ram', val)}
          />
        </FilterSection>

        <FilterSection title="Storage" defaultExpanded={false}>
          <CheckboxFilter
            options={STORAGES}
            selectedValues={filters.storage}
            onChange={(val) => toggleFilterArray('storage', val)}
          />
        </FilterSection>

        <FilterSection title="GPU" defaultExpanded={false}>
          <CheckboxFilter
            options={GPUS}
            selectedValues={filters.gpu}
            onChange={(val) => toggleFilterArray('gpu', val)}
          />
        </FilterSection>

        <FilterSection title="Display Size" defaultExpanded={false}>
          <CheckboxFilter
            options={DISPLAYS}
            selectedValues={filters.displaySizes}
            onChange={(val) => toggleFilterArray('displaySizes', val)}
          />
        </FilterSection>

        <FilterSection title="Refresh Rate" defaultExpanded={false}>
          <CheckboxFilter
            options={REFRESH_RATES}
            selectedValues={filters.refreshRates}
            onChange={(val) => toggleFilterArray('refreshRates', val)}
          />
        </FilterSection>

        <FilterSection title="Rating" defaultExpanded={false}>
          <div className="flex flex-col space-y-2">
            {RATINGS.map((rating) => {
              const isSelected = filters.ratings.includes(Number(rating.value));
              return (
                <label key={rating.value} className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="radio"
                      name="rating"
                      className="peer sr-only"
                      checked={isSelected}
                      onChange={() => setFilterValue('ratings', isSelected ? undefined : rating.value)}
                    />
                    <div className="h-4 w-4 rounded-full border border-muted bg-transparent transition-colors peer-checked:border-accent peer-checked:border-[4px] peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 group-hover:border-accent/70" />
                  </div>
                  <span className={`text-sm ${isSelected ? 'text-foreground font-medium' : 'text-muted-foreground'} group-hover:text-foreground transition-colors`}>
                    {rating.label}
                  </span>
                </label>
              );
            })}
          </div>
        </FilterSection>

        <FilterSection title="Availability" defaultExpanded={false}>
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={filters.inStock === true}
                onChange={() => setFilterValue('inStock', filters.inStock === true ? undefined : 'true')}
              />
              <div className="h-4 w-4 rounded border border-muted bg-transparent transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 group-hover:border-accent/70" />
              {filters.inStock === true && (
                <svg className="absolute h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className={`text-sm ${filters.inStock === true ? 'text-foreground font-medium' : 'text-muted-foreground'} group-hover:text-foreground transition-colors`}>
              In Stock Only
            </span>
          </label>
        </FilterSection>
      </div>
    </div>
  );
}
