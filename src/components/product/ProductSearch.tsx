import { Search, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useProductFilters } from '../../hooks/useProductFilters';

export function ProductSearch() {
  const { searchQuery, setFilterValue } = useProductFilters();
  const [localQuery, setLocalQuery] = useState(searchQuery);

  // Sync with URL if changed externally
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Debounce the local input to update the URL
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilterValue('search', localQuery);
    }, 400);

    return () => clearTimeout(timer);
  }, [localQuery, setFilterValue]);

  return (
    <div className="relative w-full max-w-md mb-6">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted">
        <Search className="w-5 h-5" />
      </div>
      <input
        type="text"
        className="block w-full py-2.5 pl-10 pr-10 text-sm border border-border rounded-lg bg-background focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all shadow-sm"
        placeholder="Search products..."
        value={localQuery}
        onChange={(e) => setLocalQuery(e.target.value)}
        aria-label="Search within category"
      />
      {localQuery ? (
        <button
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted hover:text-foreground transition-colors"
          onClick={() => {
            setLocalQuery('');
            setFilterValue('search', '');
          }}
          aria-label="Clear search"
        >
          <X className="w-4 h-4" />
        </button>
      ) : null}
    </div>
  );
}
