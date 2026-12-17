import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { CheckboxFilter } from './CheckboxFilter';

interface BrandFilterProps {
  brands: string[];
  selectedBrands: string[];
  onChange: (brand: string) => void;
}

export function BrandFilter({ brands, selectedBrands, onChange }: BrandFilterProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBrands = useMemo(() => {
    if (!searchQuery) return brands;
    return brands.filter(brand => brand.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [brands, searchQuery]);

  return (
    <div className="flex flex-col space-y-3">
      {brands.length > 5 && (
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-muted" />
          </div>
          <input
            type="text"
            className="block w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="Search brands..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      )}
      
      <div className="max-h-48 overflow-y-auto pr-2 custom-scrollbar">
        {filteredBrands.length > 0 ? (
          <CheckboxFilter options={filteredBrands} selectedValues={selectedBrands} onChange={onChange} />
        ) : (
          <p className="text-sm text-muted text-center py-2">No brands found.</p>
        )}
      </div>
    </div>
  );
}
