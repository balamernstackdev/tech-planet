import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../../services/api';
import { AnalyticsLayout } from './AnalyticsLayout';
import { IndianRupee, ShoppingCart, Users, TrendingUp } from 'lucide-react';

export const OverviewDashboard = () => {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/analytics/overview', {
          params: {
            startDate: searchParams.get('startDate'),
            endDate: searchParams.get('endDate')
          }
        });
        setData(res.data.data);
      } catch (err) {
        console.error('Error fetching overview', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, [searchParams]);

  const renderKPI = (title: string, current: number, previous: number, icon: any, format = 'number') => {
    const Icon = icon;
    const diff = current - previous;
    const pct = previous > 0 ? (diff / previous) * 100 : (current > 0 ? 100 : 0);
    const isPositive = diff >= 0;
    
    let formattedCurrent = current.toLocaleString();
    if (format === 'currency') formattedCurrent = `₹${current.toLocaleString()}`;
    else if (format === 'percent') formattedCurrent = `${current.toFixed(2)}%`;

    return (
      <div className="relative overflow-hidden rounded-lg bg-[#24303F] px-4 pb-12 pt-5 shadow border border-[#313D4A] sm:px-6 sm:pt-6">
        <dt>
          <div className="absolute rounded-md bg-blue-500/20 p-3">
            <Icon className="h-6 w-6 text-blue-500" />
          </div>
          <p className="ml-16 truncate text-sm font-medium text-gray-400">{title}</p>
        </dt>
        <dd className="ml-16 flex items-baseline pb-6 sm:pb-7">
          <p className="text-2xl font-semibold text-white">{formattedCurrent}</p>
          <p className={`ml-2 flex items-baseline text-sm font-semibold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {isPositive ? '+' : ''}{pct.toFixed(1)}%
          </p>
          <div className="absolute inset-x-0 bottom-0 bg-[#313D4A]/30 px-4 py-4 sm:px-6">
            <div className="text-sm">
              <span className="text-gray-400">vs previous period</span>
            </div>
          </div>
        </dd>
      </div>
    );
  };

  return (
    <AnalyticsLayout title="Analytics Overview">
      {loading || !data ? (
        <div className="text-gray-400 text-center py-12">Loading metrics...</div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {renderKPI('Gross Revenue', Number(data.current.grossRevenue), Number(data.previous.grossRevenue), IndianRupee, 'currency')}
          {renderKPI('Net Profit', Number(data.current.netProfit), Number(data.previous.netProfit), TrendingUp, 'currency')}
          {renderKPI('Orders', data.current.orders, data.previous.orders, ShoppingCart)}
          {renderKPI('New Customers', data.current.newCustomers, data.previous.newCustomers, Users)}
          
          {renderKPI('Average Order Value', Number(data.current.aov), Number(data.previous.aov), IndianRupee, 'currency')}
          {renderKPI('Refunds', Number(data.current.refundsAmount), Number(data.previous.refundsAmount), IndianRupee, 'currency')}
          {renderKPI('Gross Margin', Number(data.current.grossMargin), Number(data.previous.grossMargin), TrendingUp, 'percent')}
        </div>
      )}
    </AnalyticsLayout>
  );
};
