import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../../services/api';
import { AnalyticsLayout } from './AnalyticsLayout';

export const ProductAnalytics = () => {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/analytics/products', {
          params: {
            startDate: searchParams.get('startDate'),
            endDate: searchParams.get('endDate')
          }
        });
        setData(res.data.data);
      } catch (err) {
        console.error('Error fetching product analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams]);

  return (
    <AnalyticsLayout title="Product Profitability & Analytics">
      {loading ? (
        <div className="text-gray-400 text-center py-12">Loading product data...</div>
      ) : (
        <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#313D4A]">
              <thead>
                <tr>
                  <th className="text-left text-xs text-gray-400 uppercase py-2 pr-4">Product / SKU</th>
                  <th className="text-left text-xs text-gray-400 uppercase py-2 pr-4">Category</th>
                  <th className="text-right text-xs text-gray-400 uppercase py-2 pr-4">Units Sold</th>
                  <th className="text-right text-xs text-gray-400 uppercase py-2 pr-4">Revenue</th>
                  <th className="text-right text-xs text-gray-400 uppercase py-2 pr-4">COGS</th>
                  <th className="text-right text-xs text-gray-400 uppercase py-2 pr-4">Gross Profit</th>
                  <th className="text-right text-xs text-gray-400 uppercase py-2">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#313D4A]/50">
                {data.map((p: any) => (
                  <tr key={p.id}>
                    <td className="py-3">
                      <div className="text-sm text-white font-medium">{p.name}</div>
                      <div className="text-xs text-gray-500">{p.sku}</div>
                    </td>
                    <td className="text-sm text-gray-300 py-3">{p.category}</td>
                    <td className="text-sm text-gray-300 py-3 text-right">{p.unitsSold}</td>
                    <td className="text-sm text-gray-300 py-3 text-right">₹{Number(p.revenue).toLocaleString()}</td>
                    <td className="text-sm text-gray-300 py-3 text-right text-red-400">₹{Number(p.cost).toLocaleString()}</td>
                    <td className="text-sm text-green-400 py-3 text-right font-medium">₹{Number(p.grossProfit).toLocaleString()}</td>
                    <td className="text-sm text-white py-3 text-right">
                      <span className={`px-2 py-1 rounded text-xs ${Number(p.margin) > 20 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {p.margin}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AnalyticsLayout>
  );
};
