import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';
import { products as mockProducts } from '../mocks/products';
import { useProductFilters } from '../hooks/useProductFilters';
import { filterProducts, sortProducts, searchProducts, paginateProducts } from '../utils/productFilters';
import { FilterSidebar } from '../components/product/filters/FilterSidebar';
import { ProductToolbar } from '../components/product/ProductToolbar';
import { ProductGrid } from '../components/product/ProductGrid';
import { ProductSearch } from '../components/product/ProductSearch';
import { Button } from '../components/ui/Button';

// Utility to format category from URL
const formatCategory = (category?: string) => {
  if (!category) return '';
  return category
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const ITEMS_PER_PAGE = 12;

interface ProductsProps {
  isDeals?: boolean;
}

export function Products({ isDeals = false }: ProductsProps) {
  const { category: categoryParam } = useParams<{ category: string }>();
  const initialCategory = formatCategory(categoryParam);

  const {
    filters,
    sortOption,
    searchQuery,
    page,
    toggleFilterArray,
    setFilterValue,
    clearAllFilters,
  } = useProductFilters(initialCategory);

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);
  const [paginatedProducts, setPaginatedProducts] = useState<any[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Scroll to top whenever the category route changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [categoryParam]);

  // Client-side mock result — used as fallback when backend is unreachable
  const mockResult = useMemo(() => {
    let result = [...mockProducts];
    if (isDeals) {
      result = result.filter(p => p.mrp > p.price);
    }
    result = searchProducts(result, searchQuery);
    result = filterProducts(result, filters);
    result = sortProducts(result, sortOption);
    const total = result.length;
    return {
      data: paginateProducts(result, page, ITEMS_PER_PAGE),
      meta: { total, totalPages: Math.ceil(total / ITEMS_PER_PAGE) }
    };
  }, [filters, sortOption, searchQuery, page, isDeals]);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const categorySlugs = filters.categories
          .map((c) => c.trim().toLowerCase().replace(/\s+/g, '-'))
          .filter(Boolean);
        const brandSlugs = filters.brands
          .map((b) => b.trim().toLowerCase().replace(/\s+/g, '-'))
          .filter(Boolean);

        const params = {
          page,
          search: searchQuery || undefined,
          sort: sortOption !== 'recommended' ? sortOption : undefined,
          category: categorySlugs.length > 0 ? categorySlugs.join(',') : undefined,
          brand: brandSlugs.length > 0 ? brandSlugs.join(',') : undefined,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          ...(isDeals ? { isDeal: true } : {})
        };

        const { productService } = await import('../services/productService');
        const response = await productService.getProducts(params);
        setPaginatedProducts(response.data);
        setTotalProducts(response.meta.total);
        setTotalPages(response.meta.totalPages);
      } catch {
        // Backend unavailable — gracefully fall back to mock data
        setPaginatedProducts(mockResult.data);
        setTotalProducts(mockResult.meta.total);
        setTotalPages(mockResult.meta.totalPages);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [filters, sortOption, searchQuery, page, categoryParam, mockResult, isDeals]);

  // Lock body scroll when mobile modals are open
  useEffect(() => {
    if (isMobileFilterOpen || isMobileSortOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileFilterOpen, isMobileSortOpen]);

  let pageTitle = initialCategory || 'All Products';
  let pageDescription = initialCategory
    ? `Find the perfect ${initialCategory.toLowerCase()} for your needs.`
    : 'Browse our complete collection of products.';

  if (isDeals) {
    pageTitle = 'Deals & Offers';
    pageDescription = 'Discover the best discounts on premium laptops and computer accessories.';
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-muted-foreground mb-6" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-2">
          <li>
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          </li>
          <li><ChevronRight className="h-4 w-4" /></li>
          <li>
            <Link to="/products" className="hover:text-foreground transition-colors">Products</Link>
          </li>
          {initialCategory && (
            <>
              <li><ChevronRight className="h-4 w-4" /></li>
              <li className="text-foreground font-medium" aria-current="page">
                {initialCategory}
              </li>
            </>
          )}
        </ol>
      </nav>

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">{pageTitle}</h1>
        <p className="text-muted text-lg">{pageDescription}</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 flex-shrink-0">
          <FilterSidebar
            filters={filters}
            toggleFilterArray={toggleFilterArray}
            setFilterValue={setFilterValue}
            clearAllFilters={clearAllFilters}
            className="sticky top-24"
          />
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
            <ProductSearch />
          </div>

          <ProductToolbar
            productCount={totalProducts}
            filters={filters}
            sortOption={sortOption}
            onSortChange={(val) => setFilterValue('sort', val)}
            onFilterRemove={(key, val) => toggleFilterArray(key, val)}
            onClearAll={clearAllFilters}
            onMobileFilterClick={() => setIsMobileFilterOpen(true)}
            onMobileSortClick={() => setIsMobileSortOpen(true)}
          />

          <ProductGrid
            products={paginatedProducts}
            isLoading={isLoading}
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => setFilterValue('page', p)}
            onClearFilters={clearAllFilters}
          />
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden animate-in fade-in duration-200">
          <div className="fixed inset-0 bg-black/60" onClick={() => setIsMobileFilterOpen(false)} />
          <div className="relative w-full max-w-xs bg-background h-full flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground">Filters</h2>
              <button onClick={() => setIsMobileFilterOpen(false)} className="p-2 -mr-2 text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <FilterSidebar
                filters={filters}
                toggleFilterArray={toggleFilterArray}
                setFilterValue={setFilterValue}
                clearAllFilters={clearAllFilters}
              />
            </div>
            <div className="p-4 border-t border-border bg-background flex gap-3">
              <Button variant="outline" className="flex-1" onClick={clearAllFilters}>Clear</Button>
              <Button variant="primary" className="flex-1" onClick={() => setIsMobileFilterOpen(false)}>Apply</Button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sort Sheet */}
      {isMobileSortOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden items-end animate-in fade-in duration-200">
          <div className="fixed inset-0 bg-black/60" onClick={() => setIsMobileSortOpen(false)} />
          <div className="relative w-full bg-background rounded-t-2xl flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground">Sort By</h2>
              <button onClick={() => setIsMobileSortOpen(false)} className="p-2 -mr-2 text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-2">
              {[
                { label: 'Recommended', value: 'recommended' },
                { label: 'Newest', value: 'newest' },
                { label: 'Best Selling', value: 'best-selling' },
                { label: 'Highest Rated', value: 'highest-rated' },
                { label: 'Price: Low to High', value: 'price-low' },
                { label: 'Price: High to Low', value: 'price-high' },
                { label: 'Discount: High to Low', value: 'discount-high' },
              ].map((option) => (
                <label key={option.value} className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary cursor-pointer">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="radio"
                      name="mobile-sort"
                      className="peer sr-only"
                      checked={sortOption === option.value}
                      onChange={() => {
                        setFilterValue('sort', option.value);
                        setTimeout(() => setIsMobileSortOpen(false), 200);
                      }}
                    />
                    <div className="h-5 w-5 rounded-full border border-muted bg-transparent transition-colors peer-checked:border-accent peer-checked:border-[5px]" />
                  </div>
                  <span className={`text-base ${sortOption === option.value ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
