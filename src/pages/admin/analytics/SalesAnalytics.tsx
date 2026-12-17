import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../../services/api';
import { AnalyticsLayout } from './AnalyticsLayout';

export const SalesAnalytics = () => {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/analytics/sales', {
          params: {
            startDate: searchParams.get('startDate'),
            endDate: searchParams.get('endDate'),
            interval: 'daily'
          }
        });
        setData(res.data.data);
      } catch (err) {
        console.error('Error fetching sales', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, [searchParams]);

  return (
    <AnalyticsLayout title="Sales Analytics">
      {loading || !data ? (
        <div className="text-gray-400 text-center py-12">Loading sales data...</div>
      ) : (
        <div className="space-y-6">
          {/* Sales Trend Table (Simplified visualization since no chart library is strictly required, but would use Recharts here ideally) */}
          <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-6">
            <h2 className="text-lg font-medium text-white mb-4">Sales Trend</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#313D4A]">
                <thead>
                  <tr>
                    <th className="text-left text-xs text-gray-400 uppercase py-2">Date</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2">Orders</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#313D4A]/50">
                  {data.trend.map((t: any) => (
                    <tr key={t.date}>
                      <td className="text-sm text-gray-300 py-2">{t.date}</td>
                      <td className="text-sm text-gray-300 py-2 text-right">{t.orders}</td>
                      <td className="text-sm text-gray-300 py-2 text-right">₹{Number(t.revenue).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-6">
            <h2 className="text-lg font-medium text-white mb-4">Sales by Category</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#313D4A]">
                <thead>
                  <tr>
                    <th className="text-left text-xs text-gray-400 uppercase py-2">Category</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2">Units Sold</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#313D4A]/50">
                  {data.category.map((c: any) => (
                    <tr key={c.name}>
                      <td className="text-sm text-gray-300 py-2">{c.name}</td>
                      <td className="text-sm text-gray-300 py-2 text-right">{c.units}</td>
                      <td className="text-sm text-gray-300 py-2 text-right">₹{Number(c.revenue).toLocaleString()}</td>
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
