import { Edit, Eye, Copy, Trash } from 'lucide-react';
import { formatCurrency } from '../../../utils/currency';
import type { Product } from '../../../types/product';
import { ActionMenu } from '../ActionMenu';

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ProductCard({ product, isSelected, onSelect, onView, onEdit, onDelete }: ProductCardProps) {
  const stockPercentage = Math.min(100, Math.max(0, (product.stock / 50) * 100)); // Arbitrary max 50 for visual scale

  return (
    <div className={`relative flex flex-col bg-background rounded-xl border transition-all hover:-translate-y-1 hover:shadow-md ${isSelected ? 'border-accent ring-1 ring-accent/20 bg-accent/5' : 'border-border'
      }`}>
      {/* Selection Checkbox */}
      <div className="absolute top-2 left-2 z-10">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onSelect(product.id, e.target.checked)}
          className="h-4 w-4 rounded border-border text-accent focus:ring-accent"
        />
      </div>

      {/* Image Area */}
      <div className="relative aspect-square w-full bg-white rounded-t-xl overflow-hidden border-b border-border p-4 flex items-center justify-center">
        {product.images && product.images.length > 0 ? (
          <img src={product.images[0]} alt={product.name} className="max-w-full max-h-full object-contain" />
        ) : (
          <div className="text-muted-foreground text-xs uppercase font-bold bg-secondary/20 px-3 py-1 rounded">No Image</div>
        )}

        {/* Discount Badge */}
        {product.discount > 0 && (
          <div className="absolute top-2 right-2 bg-danger text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
            {product.discount}% OFF
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 flex flex-col">
        <div className="flex-1">
          <p className="font-bold text-foreground text-sm line-clamp-2 leading-tight mb-1" title={product.name}>
            {product.name}
          </p>
          <p className="text-[11px] text-muted-foreground font-mono mb-2">SKU: {product.sku || product.id.slice(0, 8)}</p>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-secondary/50 px-2 py-0.5 rounded text-foreground">
              {product.brand}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-secondary/50 px-2 py-0.5 rounded text-foreground">
              {product.category}
            </span>
          </div>

          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-black text-lg text-foreground">{formatCurrency(product.price)}</span>
            {product.mrp > product.price && (
              <span className="text-xs text-muted-foreground line-through">{formatCurrency(product.mrp)}</span>
            )}
          </div>
        </div>

        {/* Stock Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-end mb-1">
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Inventory</span>
            <span className={`text-xs font-black ${product.stock > 10 ? 'text-success' : product.stock > 0 ? 'text-warning' : 'text-danger'
              }`}>
              {product.stock}
            </span>
          </div>
          <div className="h-1.5 w-full bg-secondary/30 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${product.stock > 10 ? 'bg-success' : product.stock > 0 ? 'bg-warning' : 'bg-danger'
                }`}
              style={{ width: `${stockPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${product.status === 'ACTIVE' ? 'bg-success' :
              product.status === 'DRAFT' ? 'bg-warning' :
                product.status === 'INACTIVE' ? 'bg-muted-foreground' : 'bg-danger'
              }`}></div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {product.status}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => onEdit(product.id)} className="p-1.5 text-muted-foreground hover:text-accent hover:bg-accent/10 rounded-md transition-colors" title="Edit">
              <Edit className="h-4 w-4" />
            </button>
            <ActionMenu items={[
              { label: 'View Details', icon: Eye, onClick: () => onView(product.id) },
              { label: 'Duplicate', icon: Copy, onClick: () => { } },
              { label: 'Delete', icon: Trash, destructive: true, onClick: () => onDelete(product.id) }
            ]} />
          </div>
        </div>
      </div>
    </div>
  );
}
