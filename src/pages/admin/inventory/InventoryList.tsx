import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings2, Activity } from 'lucide-react';
import { inventoryService } from '../../../services/inventoryService';
import type { InventoryItem } from '../../../types/inventory';
import { AdminTable, type ColumnDef } from '../../../components/admin/AdminTable';
import { AdminSearch } from '../../../components/admin/AdminSearch';
import { ActionMenu } from '../../../components/admin/ActionMenu';

export function InventoryList() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const data = await inventoryService.getInventory();
        setInventory(data);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInventory();
  }, []);

  const filteredInventory = useMemo(() => {
    if (!search) return inventory;
    return inventory.filter(i => 
      i.productName.toLowerCase().includes(search.toLowerCase()) || 
      i.sku.toLowerCase().includes(search.toLowerCase())
    );
  }, [inventory, search]);

  const columns: ColumnDef<InventoryItem>[] = [
    {
      header: 'Product',
      cell: (item) => (
        <div>
          <p className="font-bold text-foreground text-sm line-clamp-1">{item.productName}</p>
          <p className="text-xs text-muted-foreground">{item.sku}</p>
        </div>
      )
    },
    {
      header: 'Available',
      cell: (item) => <span className="font-bold text-foreground">{item.availableStock}</span>
    },
    {
      header: 'Reserved',
      accessorKey: 'reservedStock'
    },
    {
      header: 'Status',
      cell: (item) => (
        <span className={`px-2 py-1 rounded text-xs font-bold ${
          item.status === 'IN_STOCK' ? 'bg-success/10 text-success' : 
          item.status === 'LOW_STOCK' ? 'bg-warning/10 text-warning' : 'bg-danger/10 text-danger'
        }`}>
          {item.status.replace('_', ' ')}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (item) => (
        <ActionMenu items={[
          { label: 'Adjust Stock', icon: Settings2, onClick: () => navigate(`/admin/inventory/adjust/${item.productId}`) },
          { label: 'View Movements', icon: Activity, onClick: () => console.log('View movements') }
        ]} />
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Inventory Management</h1>
      </div>

      <div className="bg-background rounded-xl border border-border p-4 shadow-sm flex gap-4">
        <AdminSearch onSearch={setSearch} placeholder="Search product or SKU..." />
        <select className="hidden sm:block text-sm bg-secondary/10 border border-border rounded-lg px-3 py-2 outline-none">
          <option value="">All Statuses</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="LOW_STOCK">Low Stock</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
      </div>

      <AdminTable data={filteredInventory} columns={columns} isLoading={isLoading} />
    </div>
  );
}
