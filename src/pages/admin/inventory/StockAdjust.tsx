import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { inventoryService } from '../../../services/inventoryService';
import type { InventoryItem } from '../../../types/inventory';

const schema = z.object({
  type: z.enum(['ADD', 'REMOVE', 'SET']),
  quantity: z.coerce.number().min(0, 'Must be positive'),
  reason: z.string().min(2, 'Reason is required'),
  notes: z.string().optional()
});

export function StockAdjust() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { type: 'ADD', quantity: 0, reason: '', notes: '' }
  });

  const type = watch('type');
  const quantity = watch('quantity') || 0;

  useEffect(() => {
    if (id) {
      inventoryService.getInventoryItem(id).then(data => {
        setItem(data);
        setIsLoading(false);
      });
    }
  }, [id]);

  const onSubmit = async (data: any) => {
    if (id) {
      await inventoryService.adjustStock(id, data);
      navigate('/admin/inventory');
    }
  };

  if (isLoading) return <div className="animate-pulse h-64 bg-secondary/20 rounded-xl max-w-2xl mx-auto"></div>;
  if (!item) return <div>Item not found</div>;

  let newStock = item.currentStock;
  if (type === 'ADD') newStock += quantity;
  else if (type === 'REMOVE') newStock = Math.max(0, newStock - quantity);
  else if (type === 'SET') newStock = quantity;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Adjust Stock</h1>
          <p className="text-sm text-muted-foreground mt-1">{item.productName} ({item.sku})</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" type="button" onClick={() => navigate('/admin/inventory')}>
            <X className="h-4 w-4 mr-2" /> Cancel
          </Button>
          <Button variant="primary" type="submit">
            <Save className="h-4 w-4 mr-2" /> Save Adjustment
          </Button>
        </div>
      </div>

      <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
        
        <div className="flex justify-between items-center p-4 bg-secondary/10 rounded-lg border border-border">
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Current Stock</p>
            <p className="text-2xl font-black text-foreground">{item.currentStock}</p>
          </div>
          <div className="text-center text-muted-foreground font-black text-2xl">→</div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">New Stock</p>
            <p className={`text-2xl font-black ${newStock > item.currentStock ? 'text-success' : newStock < item.currentStock ? 'text-danger' : 'text-foreground'}`}>
              {newStock}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Adjustment Type</label>
          <select {...register('type')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent">
            <option value="ADD">Add Stock</option>
            <option value="REMOVE">Remove Stock</option>
            <option value="SET">Set Stock</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Quantity</label>
          <input type="number" {...register('quantity')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent" />
          {errors.quantity && <p className="text-xs text-danger mt-1">{errors.quantity.message as string}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Reason</label>
          <select {...register('reason')} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent">
            <option value="">Select a reason...</option>
            <option value="Purchase">Purchase (Restock)</option>
            <option value="Damaged">Damaged / Defective</option>
            <option value="Returned">Returned to Inventory</option>
            <option value="Manual Correction">Manual Correction</option>
          </select>
          {errors.reason && <p className="text-xs text-danger mt-1">{errors.reason.message as string}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Notes (Optional)</label>
          <textarea {...register('notes')} rows={3} className="w-full bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent resize-none" />
        </div>
      </div>
    </form>
  );
}
