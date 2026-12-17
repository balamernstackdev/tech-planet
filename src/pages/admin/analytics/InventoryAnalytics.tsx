import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { AnalyticsLayout } from './AnalyticsLayout';

export const InventoryAnalytics = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInventory = async () => {
      setLoading(true);
      try {
        // Date filters usually don't apply to current inventory stock, 
        // but we keep the structure consistent.
        const res = await api.get('/admin/analytics/inventory');
        setData(res.data.data);
      } catch (err) {
        console.error('Error fetching inventory analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInventory();
  }, []);

  return (
    <AnalyticsLayout title="Inventory Valuation & Analytics">
      {loading || !data ? (
        <div className="text-gray-400 text-center py-12">Loading inventory data...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#24303F] p-4 rounded-lg border border-[#313D4A]">
              <div className="text-sm text-gray-400">Total Value</div>
              <div className="text-2xl font-bold text-white">₹{Number(data.metrics.totalValue).toLocaleString()}</div>
            </div>
            <div className="bg-[#24303F] p-4 rounded-lg border border-[#313D4A]">
              <div className="text-sm text-gray-400">Units in Stock</div>
              <div className="text-2xl font-bold text-white">{data.metrics.unitsInStock}</div>
            </div>
            <div className="bg-[#24303F] p-4 rounded-lg border border-[#313D4A]">
              <div className="text-sm text-gray-400">Low Stock SKUs</div>
              <div className="text-2xl font-bold text-yellow-400">{data.metrics.lowStock}</div>
            </div>
            <div className="bg-[#24303F] p-4 rounded-lg border border-[#313D4A]">
              <div className="text-sm text-gray-400">Out of Stock SKUs</div>
              <div className="text-2xl font-bold text-red-400">{data.metrics.outOfStock}</div>
            </div>
          </div>

          <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-6">
            <h2 className="text-lg font-medium text-white mb-4">Inventory Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#313D4A]">
                <thead>
                  <tr>
                    <th className="text-left text-xs text-gray-400 uppercase py-2 pr-4">SKU</th>
                    <th className="text-left text-xs text-gray-400 uppercase py-2 pr-4">Product</th>
                    <th className="text-left text-xs text-gray-400 uppercase py-2 pr-4">Warehouse</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2 pr-4">Stock</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2">Valuation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#313D4A]/50">
                  {data.table.map((row: any, i: number) => (
                    <tr key={i}>
                      <td className="text-sm text-gray-300 py-3">{row.sku}</td>
                      <td className="text-sm text-white font-medium py-3">{row.product}</td>
                      <td className="text-sm text-gray-300 py-3">{row.warehouse}</td>
                      <td className="text-sm py-3 text-right">
                        <span className={`px-2 py-1 rounded text-xs ${row.quantity === 0 ? 'bg-red-500/20 text-red-400' : (row.quantity < 10 ? 'bg-yellow-500/20 text-yellow-400' : 'text-gray-300')}`}>
                          {row.quantity}
                        </span>
                      </td>
                      <td className="text-sm text-gray-300 py-3 text-right">₹{Number(row.value).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}
    </AnalyticsLayout>
  );
};
