import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../../services/api';
import { AnalyticsLayout } from './AnalyticsLayout';

export const CustomerAnalytics = () => {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/analytics/customers', {
          params: {
            startDate: searchParams.get('startDate'),
            endDate: searchParams.get('endDate')
          }
        });
        setData(res.data.data);
      } catch (err) {
        console.error('Error fetching customer analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, [searchParams]);

  return (
    <AnalyticsLayout title="Customer & Cohort Analytics">
      {loading || !data ? (
        <div className="text-gray-400 text-center py-12">Loading customer data...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#24303F] p-4 rounded-lg border border-[#313D4A]">
              <div className="text-sm text-gray-400">Active Customers</div>
              <div className="text-2xl font-bold text-white">{data.metrics.activeCustomers}</div>
            </div>
            <div className="bg-[#24303F] p-4 rounded-lg border border-[#313D4A]">
              <div className="text-sm text-gray-400">New Customers</div>
              <div className="text-2xl font-bold text-green-400">{data.metrics.newCustomers}</div>
            </div>
            <div className="bg-[#24303F] p-4 rounded-lg border border-[#313D4A]">
              <div className="text-sm text-gray-400">Returning Customers</div>
              <div className="text-2xl font-bold text-blue-400">{data.metrics.returningCustomers}</div>
            </div>
            <div className="bg-[#24303F] p-4 rounded-lg border border-[#313D4A]">
              <div className="text-sm text-gray-400">Orders per Customer</div>
              <div className="text-2xl font-bold text-white">{Number(data.metrics.ordersPerCustomer).toFixed(2)}</div>
            </div>
          </div>

          <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-6">
            <h2 className="text-lg font-medium text-white mb-4">Cohort Retention (By Signup Month)</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#313D4A]">
                <thead>
                  <tr>
                    <th className="text-left text-xs text-gray-400 uppercase py-2 pr-4">Cohort</th>
                    <th className="text-left text-xs text-gray-400 uppercase py-2 pr-4">Acquired</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2 pr-4">Month 0</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2 pr-4">Month 1</th>
                    <th className="text-right text-xs text-gray-400 uppercase py-2">Month 2</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#313D4A]/50">
                  {data.cohort.map((c: any) => (
                    <tr key={c.cohort}>
                      <td className="text-sm text-white font-medium py-3">{c.cohort}</td>
                      <td className="text-sm text-gray-300 py-3">{c.acquired} users</td>
                      <td className="text-sm text-gray-300 py-3 text-right">
                        <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs">{c.m0}%</span>
                      </td>
                      <td className="text-sm text-gray-300 py-3 text-right">
                        <span className={`px-2 py-1 rounded text-xs ${c.m1 > 0 ? 'bg-blue-500/20 text-blue-400' : 'text-gray-500'}`}>{c.m1}%</span>
                      </td>
                      <td className="text-sm text-gray-300 py-3 text-right">
                        <span className={`px-2 py-1 rounded text-xs ${c.m2 > 0 ? 'bg-blue-500/20 text-blue-400' : 'text-gray-500'}`}>{c.m2}%</span>
                      </td>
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
