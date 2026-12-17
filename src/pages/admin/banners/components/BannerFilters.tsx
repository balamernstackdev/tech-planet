import { useState, useEffect } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { Input } from '../../../../components/ui/Input';
import { Button } from '../../../../components/ui/Button';

interface BannerFiltersProps {
  onSearchChange: (value: string) => void;
}

export function BannerFilters({ onSearchChange }: BannerFiltersProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(searchTerm);
    }, 300); // Debounce
    return () => clearTimeout(timer);
  }, [searchTerm, onSearchChange]);

  const clearSearch = () => {
    setSearchTerm('');
    onSearchChange('');
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between w-full bg-card p-2 rounded-lg border shadow-sm">
      <div className="relative w-full sm:max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search banners, IDs..."
          className="pl-9 pr-9 h-10 w-full"
        />
        {searchTerm && (
          <button 
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto" onClick={() => setIsFilterOpen(!isFilterOpen)}>
          <Filter className="w-4 h-4" /> Filters
        </Button>
      </div>

      {/* Advanced Filters (Expandable) */}
      {isFilterOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 bg-card border rounded-lg shadow-lg z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">Status</label>
              <select className="w-full text-sm border rounded-md p-2 bg-background">
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="DRAFT">Draft</option>
                <option value="EXPIRED">Expired</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">Placement</label>
              <select className="w-full text-sm border rounded-md p-2 bg-background">
                <option value="">All Placements</option>
                <option value="Homepage Hero">Homepage Hero</option>
                <option value="Category Page">Category Page</option>
              </select>
            </div>
            {/* Add more filter fields as needed */}
            <div className="col-span-full flex justify-end mt-2">
              <Button variant="ghost" size="sm" onClick={() => setIsFilterOpen(false)} className="mr-2">Close</Button>
              <Button size="sm">Apply Filters</Button>
            </div>
        </div>
      )}
    </div>
  );
}
