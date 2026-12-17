import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, AlertTriangle } from 'lucide-react';
import { Container } from '../components/layout/Container';
import { BrandCard } from '../components/home/FeaturedBrands/BrandCard';
import { BrandCardSkeleton } from '../components/home/FeaturedBrands/BrandCardSkeleton';
import { useBrands } from '../hooks/useBrands';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function BrandsPage() {
  const { data: brands = [], isLoading, isError, refetch } = useBrands();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLetter, setActiveLetter] = useState<string | null>(null);

  const filteredBrands = useMemo(() => {
    return brands.filter(brand => {
      const matchesSearch = brand.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLetter = activeLetter ? brand.name.toUpperCase().startsWith(activeLetter) : true;
      return matchesSearch && matchesLetter;
    });
  }, [brands, searchQuery, activeLetter]);

  return (
    <main className="min-h-screen bg-background py-8 md:py-12">
      <Container>
        {/* Header Section */}
        <div className="mb-8">
          <div className="text-sm breadcrumbs text-muted mb-4">
            <ul className="flex items-center gap-2">
              <li><Link to="/" className="hover:text-accent transition-colors">Home</Link></li>
              <li><span className="mx-2">/</span></li>
              <li className="text-foreground">Brands</li>
            </ul>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Shop by Brand</h1>
          <p className="text-muted text-lg">
            Find products from your favorite technology brands.
          </p>
        </div>

        {/* Filters Section */}
        <div className="flex flex-col gap-6 mb-10">
          {/* Search Input */}
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search brands..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-[20px] bg-secondary/30 border border-border focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all"
            />
          </div>

          {/* Alphabet Filter */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2">
            <button
              onClick={() => setActiveLetter(null)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                activeLetter === null 
                  ? 'bg-foreground text-background border-foreground' 
                  : 'bg-background text-muted border-border hover:border-accent hover:text-accent'
              }`}
            >
              All
            </button>
            {ALPHABET.map((letter) => {
              const isActive = activeLetter === letter;
              return (
                <button
                  key={letter}
                  onClick={() => setActiveLetter(letter)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                    isActive 
                      ? 'bg-foreground text-background border-foreground' 
                      : 'bg-background text-muted border-border hover:border-accent hover:text-accent'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Section */}
        {isError ? (
          <div className="flex flex-col items-center justify-center py-16 bg-secondary/10 rounded-[20px] border border-border border-dashed">
            <AlertTriangle className="w-10 h-10 text-danger mb-4" />
            <h3 className="text-lg font-semibold mb-2">Unable to load brands</h3>
            <p className="text-muted mb-4">Please try again later.</p>
            <button 
              onClick={() => refetch()} 
              className="px-6 py-2 bg-background border border-border rounded-[20px] hover:bg-secondary transition-colors"
            >
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <BrandCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-secondary/10 rounded-[20px] border border-border border-dashed">
            <p className="text-muted text-lg mb-4 text-center">
              No brands found matching your search.
            </p>
            <button 
              onClick={() => {
                setSearchQuery('');
                setActiveLetter(null);
              }}
              className="text-accent hover:underline font-medium"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {filteredBrands.map((brand) => (
              <BrandCard key={brand.id} brand={brand} />
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
