
import type { Product } from '../../../types/product';
import { ProductCard } from './ProductCard';
import { Package } from 'lucide-react';

interface ProductGridProps {
  data: Product[];
  isLoading: boolean;
  selectedIds: string[];
  onSelectRow: (id: string, checked: boolean) => void;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ProductGrid({ data, isLoading, selectedIds, onSelectRow, onView, onEdit, onDelete }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="animate-pulse bg-secondary/20 rounded-xl border border-border aspect-[3/4]"></div>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-background rounded-xl border border-border p-12 text-center shadow-sm">
        <Package className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
        <p className="font-bold text-foreground mb-1 text-lg">No products found</p>
        <p className="text-sm text-muted-foreground">Try adjusting your filters or search query.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {data.map(product => (
        <ProductCard 
          key={product.id}
          product={product}
          isSelected={selectedIds.includes(product.id)}
          onSelect={onSelectRow}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
