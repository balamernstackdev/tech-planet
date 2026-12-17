import { Search as SearchIcon, X, ArrowRight, TrendingUp, Clock, Tag, Layers } from "lucide-react";
import { useState, useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from "react";
import { cn } from "../../../lib/utils";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { productService } from "../../../services/productService";
import { brandService } from "../../../services/brandService";
import { products as mockProducts } from "../../../mocks/products";
import { useHeaderCategories } from "./headerConfig";
import type { Product } from "../../../types/product";

const POPULAR_SEARCHES = ["Gaming Laptop", "MacBook", "Wireless Mouse", "Mechanical Keyboard", "Monitor", "Headset"];
const RECENT_SEARCHES_KEY = "recent_searches";
const MAX_RECENT = 5;

function getRecentSearches(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string) {
  const existing = getRecentSearches().filter((s) => s !== term);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify([term, ...existing].slice(0, MAX_RECENT)));
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function getProductImage(product: Product): string | null {
  const imgs = (product as unknown as { images?: Array<{ url: string }> }).images;
  if (Array.isArray(imgs) && imgs.length > 0 && imgs[0]?.url) return imgs[0].url;
  const legacyImg = (product as unknown as { image?: string }).image;
  return legacyImg || null;
}

export interface SearchBarHandle {
  focus: () => void;
}

interface SearchBarProps {
  className?: string;
  inputClassName?: string;
  placeholder?: string;
}

export const SearchBar = forwardRef<SearchBarHandle, SearchBarProps>(function SearchBar(
  {
    className,
    inputClassName,
    placeholder = "Search laptops, accessories, brands...",
  },
  ref
) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debouncedQuery = useDebounce(query.trim(), 250);
  const categories = useHeaderCategories();

  useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current?.focus();
      setIsOpen(true);
    },
  }));

  const { data: brands = [] } = useQuery({
    queryKey: ["header-brands"],
    queryFn: () => brandService.getBrands(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  // Live product search results with graceful fallback to mock products when API is unreachable
  const { data: searchData, isFetching } = useQuery({
    queryKey: ["search-preview", debouncedQuery],
    queryFn: async () => {
      try {
        return await productService.getProducts({ search: debouncedQuery, limit: 5 });
      } catch {
        const lower = debouncedQuery.toLowerCase();
        const filtered = mockProducts
          .filter(
            (p) =>
              p.name.toLowerCase().includes(lower) ||
              (p.brand && p.brand.toLowerCase().includes(lower)) ||
              (p.category && p.category.toLowerCase().includes(lower))
          )
          .slice(0, 5);
        return { data: filtered as unknown as Product[] };
      }
    },
    enabled: debouncedQuery.length >= 2,
    staleTime: 30_000,
    retry: false,
  });

  const results: Product[] = searchData?.data || [];

  const matchedCategories = useMemo(() => {
    if (debouncedQuery.length < 2) return [];
    const lower = debouncedQuery.toLowerCase();
    return categories
      .filter((c) => c.name.toLowerCase().includes(lower) || c.slug.toLowerCase().includes(lower))
      .slice(0, 3);
  }, [categories, debouncedQuery]);

  const matchedBrands = useMemo(() => {
    if (debouncedQuery.length < 2) return [];
    const lower = debouncedQuery.toLowerCase();
    return brands
      .filter((b) => b.name.toLowerCase().includes(lower) || b.slug.toLowerCase().includes(lower))
      .slice(0, 3);
  }, [brands, debouncedQuery]);

  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSearch = useCallback(
    (term: string) => {
      const trimmed = term.trim();
      if (!trimmed) return;
      saveRecentSearch(trimmed);
      setRecentSearches(getRecentSearches());
      setIsOpen(false);
      setQuery(trimmed);
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    },
    [navigate]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const clearQuery = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  const clearRecent = () => {
    localStorage.removeItem(RECENT_SEARCHES_KEY);
    setRecentSearches([]);
  };

  const showResults = isOpen && debouncedQuery.length >= 2;
  const showDefault = isOpen && debouncedQuery.length < 2;
  const hasAnyResults = results.length > 0 || matchedCategories.length > 0 || matchedBrands.length > 0;

  return (
    <div className={cn("relative w-full", className)} ref={searchRef}>
      <form onSubmit={handleSubmit} role="search" className="relative">
        <span
          className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400"
          aria-hidden="true"
        >
          <SearchIcon className="w-4 h-4" />
        </span>
        <input
          ref={inputRef}
          type="search"
          className={cn(
            "block w-full h-10 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 border border-slate-200 rounded-lg bg-slate-50/90 hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A] outline-none transition-all [&::-webkit-search-cancel-button]:hidden",
            inputClassName
          )}
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          autoComplete="off"
          aria-label="Search laptops, accessories, brands"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        />
        {query ? (
          <button
            type="button"
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-700 transition-colors"
            onClick={clearQuery}
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </form>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden max-h-[460px] overflow-y-auto"
        >
          {showResults && (
            <>
              {isFetching && !hasAnyResults && (
                <div className="p-4 flex items-center gap-3 text-sm text-slate-500">
                  <div className="w-4 h-4 border-2 border-[#1E3A8A]/30 border-t-[#1E3A8A] rounded-full animate-spin" />
                  Searching...
                </div>
              )}

              {!isFetching && !hasAnyResults && (
                <div className="p-6 text-center text-sm text-slate-500">
                  No results found for{" "}
                  <span className="font-semibold text-slate-900">"{debouncedQuery}"</span>
                </div>
              )}

              {matchedCategories.length > 0 && (
                <div className="p-2 border-b border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5 flex items-center gap-1.5">
                    <Layers className="w-3 h-3" /> Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                    {matchedCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          navigate(`/category/${cat.slug}`);
                        }}
                        className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 hover:bg-[#0B1E3B] hover:text-white rounded-md transition-colors"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchedBrands.length > 0 && (
                <div className="p-2 border-b border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5 flex items-center gap-1.5">
                    <Tag className="w-3 h-3" /> Brands
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                    {matchedBrands.map((brand) => (
                      <button
                        key={brand.id}
                        type="button"
                        onClick={() => handleSearch(brand.name)}
                        className="px-2.5 py-1 text-xs font-medium bg-blue-50 text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white rounded-md transition-colors"
                      >
                        {brand.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.length > 0 && (
                <div className="p-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5">
                    Products
                  </p>
                  <ul>
                    {results.map((product) => {
                      const img = getProductImage(product);
                      const brandLabel =
                        typeof (product as unknown as { brand?: { name?: string } | string }).brand === "string"
                          ? (product as unknown as { brand?: string }).brand
                          : (product as unknown as { brand?: { name?: string } }).brand?.name || "";
                      return (
                        <li key={product.id}>
                          <button
                            type="button"
                            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors text-left"
                            onClick={() => {
                              setIsOpen(false);
                              setQuery("");
                              navigate(`/product/${product.slug}`);
                            }}
                          >
                            <div className="w-10 h-10 rounded-md bg-slate-100 shrink-0 overflow-hidden">
                              {img ? (
                                <img src={img} alt={product.name} className="w-full h-full object-contain" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <SearchIcon className="w-4 h-4 text-slate-400" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-slate-900 truncate">{product.name}</p>
                              {brandLabel && (
                                <p className="text-xs text-slate-500 truncate">{brandLabel}</p>
                              )}
                            </div>
                            {product.price ? (
                              <div className="shrink-0 text-right">
                                <p className="text-sm font-semibold text-slate-900">
                                  ₹{product.price.toLocaleString("en-IN")}
                                </p>
                              </div>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    onClick={() => handleSearch(debouncedQuery)}
                    className="w-full flex items-center justify-center gap-2 mt-1 p-2.5 text-sm text-[#1E3A8A] hover:bg-blue-50 rounded-lg transition-colors font-medium"
                  >
                    View all results for "{debouncedQuery}" <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}

          {showDefault && (
            <>
              {recentSearches.length > 0 && (
                <div className="p-3 border-b border-slate-100">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3 h-3" /> Recent
                    </h4>
                    <button
                      type="button"
                      onClick={clearRecent}
                      className="text-[11px] text-slate-500 hover:text-[#1E3A8A] transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                  <ul className="space-y-0.5">
                    {recentSearches.map((term) => (
                      <li key={term}>
                        <button
                          type="button"
                          className="w-full flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors text-sm text-slate-700 text-left"
                          onClick={() => handleSearch(term)}
                        >
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{term}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-3 border-b border-slate-100">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
                  Popular Searches
                </h4>
                <div className="flex flex-wrap gap-1.5 px-1">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 hover:bg-[#0B1E3B] hover:text-white rounded-full transition-colors"
                      onClick={() => handleSearch(term)}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                  <TrendingUp className="w-3 h-3" /> Trending Products
                </h4>
                <ul className="space-y-0.5">
                  {["ASUS ROG Strix", "MacBook Air M2", "Logitech MX Master 3S"].map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        className="w-full flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors text-sm text-slate-700 text-left"
                        onClick={() => handleSearch(name)}
                      >
                        <TrendingUp className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
                        <span>{name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
});
