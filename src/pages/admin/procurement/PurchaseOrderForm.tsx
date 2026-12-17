import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash } from 'lucide-react';
import api from '../../../services/api';

export const PurchaseOrderForm = () => {
  const navigate = useNavigate();

  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  
  const [supplierProducts, setSupplierProducts] = useState<any[]>([]);
  const [items, setItems] = useState<{ productId: string, variantId?: string, quantity: number }[]>([]);

  useEffect(() => {
    api.get('/admin/suppliers').then(res => setSuppliers(res.data.data));
    api.get('/admin/warehouses').then(res => setWarehouses(res.data.data));
  }, []);

  useEffect(() => {
    if (selectedSupplier) {
      api.get(`/admin/suppliers/${selectedSupplier}`).then(res => {
        setSupplierProducts(res.data.data.products || []);
      });
    } else {
      setSupplierProducts([]);
      setItems([]);
    }
  }, [selectedSupplier]);

  const handleAddItem = () => {
    if (supplierProducts.length === 0) return;
    setItems([...items, { productId: supplierProducts[0].productId, variantId: supplierProducts[0].variantId, quantity: 1 }]);
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...items];
    if (field === 'product') {
      const sp = supplierProducts.find(p => p.productId === value.productId && p.variantId === value.variantId);
      newItems[index] = { ...newItems[index], productId: sp.productId, variantId: sp.variantId, quantity: sp.minimumOrderQuantity || 1 };
    } else {
      (newItems[index] as any)[field] = value;
    }
    setItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return alert('Add at least one item');
    try {
      await api.post('/admin/purchase-orders', {
        supplierId: selectedSupplier,
        warehouseId: selectedWarehouse,
        items
      });
      navigate('/admin/purchase-orders');
    } catch (e: any) {
      console.error(e);
      alert(e.response?.data?.error || 'Error creating PO');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-[#DEE4EE] mb-6">Create Purchase Order</h1>
      
      <form onSubmit={handleSubmit} className="bg-[#1C2434] border border-[#2a3447] rounded-lg p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#8A99AF] mb-1">Supplier</label>
            <select required value={selectedSupplier} onChange={e => setSelectedSupplier(e.target.value)} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white">
              <option value="">Select Supplier</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#8A99AF] mb-1">Destination Warehouse</label>
            <select required value={selectedWarehouse} onChange={e => setSelectedWarehouse(e.target.value)} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white">
              <option value="">Select Warehouse</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-[#DEE4EE]">Order Items</h2>
            <button type="button" onClick={handleAddItem} disabled={!selectedSupplier} className="bg-[#333A48] hover:bg-[#3d4554] text-white px-3 py-1.5 rounded-md flex items-center gap-2 text-sm disabled:opacity-50">
              <Plus className="h-4 w-4" /> Add Item
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="flex gap-4 items-end bg-[#24303F] p-4 rounded-md border border-[#2a3447]">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-[#8A99AF] mb-1">Product</label>
                  <select 
                    value={`${item.productId}|${item.variantId || ''}`}
                    onChange={(e) => {
                      const [pid, vid] = e.target.value.split('|');
                      handleItemChange(idx, 'product', { productId: pid, variantId: vid || undefined });
                    }}
                    className="w-full bg-[#1C2434] border border-[#2a3447] rounded-md px-3 py-2 text-white text-sm"
                  >
                    {supplierProducts.map(sp => (
                      <option key={sp.id} value={`${sp.productId}|${sp.variantId || ''}`}>
                        {sp.product?.name} {sp.variant?.variantCode ? `(${sp.variant.variantCode})` : ''} - ${sp.purchaseCost} (MOQ: {sp.minimumOrderQuantity})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-32">
                  <label className="block text-xs font-medium text-[#8A99AF] mb-1">Qty</label>
                  <input 
                    type="number" min="1" 
                    value={item.quantity} 
                    onChange={e => handleItemChange(idx, 'quantity', parseInt(e.target.value))}
                    className="w-full bg-[#1C2434] border border-[#2a3447] rounded-md px-3 py-2 text-white text-sm" 
                  />
                </div>
                <button type="button" onClick={() => handleRemoveItem(idx)} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-md mb-[1px]">
                  <Trash className="h-4 w-4" />
                </button>
              </div>
            ))}
            {items.length === 0 && <p className="text-sm text-[#8A99AF] italic">No items added.</p>}
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-[#2a3447]">
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors">
            Create Purchase Order
          </button>
        </div>
      </form>
    </div>
  );
};
