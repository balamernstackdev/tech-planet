import { useState } from 'react';
import { Plus } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import { Button } from '../ui/Button';

export interface BundleProduct {
  id: string;
  name: string;
  price: number;
  image: string;
}

interface FrequentlyBoughtTogetherProps {
  mainProduct: BundleProduct;
  relatedProducts: BundleProduct[];
  onAddBundleToCart: (productIds: string[]) => void;
}

export function FrequentlyBoughtTogether({ mainProduct, relatedProducts, onAddBundleToCart }: FrequentlyBoughtTogetherProps) {
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set(relatedProducts.map(p => p.id)));

  if (!relatedProducts || relatedProducts.length === 0) return null;

  const toggleItem = (id: string) => {
    const newSet = new Set(selectedItems);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedItems(newSet);
  };

  const selectedRelatedProducts = relatedProducts.filter(p => selectedItems.has(p.id));
  const totalPrice = mainProduct.price + selectedRelatedProducts.reduce((sum, p) => sum + p.price, 0);

  return (
    <div className="space-y-6 bg-gradient-to-br from-secondary/5 to-secondary/20 rounded-2xl p-6 md:p-8 border border-border/60 shadow-sm">
      <h2 className="text-2xl font-bold text-foreground">Frequently Bought Together</h2>
      
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
        {/* Images Row */}
        <div className="flex items-center gap-4 overflow-x-auto custom-scrollbar pb-2 w-full md:w-auto">
          <div className="flex-shrink-0">
            <div className="h-28 w-28 rounded-xl bg-background border border-accent/40 p-3 relative shadow-sm">
              <img src={mainProduct.image} alt={mainProduct.name} className="w-full h-full object-contain hover:scale-110 transition-transform duration-300" />
              <div className="absolute -top-3 -right-3 bg-accent text-white text-[10px] px-3 py-1 rounded-full font-bold shadow-md">This Item</div>
            </div>
          </div>
          
          {relatedProducts.map(p => (
            <div key={p.id} className="flex items-center gap-4 flex-shrink-0 group">
              <Plus className="h-6 w-6 text-muted-foreground/50" />
              <div 
                className={`h-28 w-28 rounded-xl bg-background border-2 p-3 cursor-pointer transition-all duration-300 ${selectedItems.has(p.id) ? 'border-accent shadow-sm' : 'border-border/50 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 hover:border-accent/50'}`}
                onClick={() => toggleItem(p.id)}
              >
                <img src={p.image} alt={p.name} className={`w-full h-full object-contain transition-transform duration-300 ${selectedItems.has(p.id) ? 'scale-105' : 'group-hover:scale-110'}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Total & Action */}
        <div className="md:ml-auto flex flex-col items-start md:items-end w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-border">
          <div className="text-sm text-muted-foreground mb-1">Total Price:</div>
          <div className="text-2xl font-bold text-foreground mb-4">{formatCurrency(totalPrice)}</div>
          <Button 
            variant="primary" 
            onClick={() => onAddBundleToCart([mainProduct.id, ...Array.from(selectedItems)])}
            className="w-full md:w-auto whitespace-nowrap"
          >
            Add Bundle to Cart
          </Button>
        </div>
      </div>

      {/* Item Checkboxes */}
      <div className="space-y-3 pt-4">
        <label className="flex items-center gap-3 cursor-not-allowed">
          <input type="checkbox" checked readOnly className="h-4 w-4 rounded border-border text-accent focus:ring-accent" />
          <span className="text-sm font-medium"><strong>This item:</strong> {mainProduct.name}</span>
          <span className="text-sm font-bold ml-auto">{formatCurrency(mainProduct.price)}</span>
        </label>
        
        {relatedProducts.map(p => (
          <label key={p.id} className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={selectedItems.has(p.id)} 
              onChange={() => toggleItem(p.id)}
              className="h-4 w-4 rounded border-border text-accent focus:ring-accent" 
            />
            <span className="text-sm font-medium">{p.name}</span>
            <span className="text-sm font-bold ml-auto">{formatCurrency(p.price)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
