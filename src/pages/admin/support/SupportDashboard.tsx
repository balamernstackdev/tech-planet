import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { Link } from 'react-router-dom';
import { MessageSquare, AlertCircle, Clock, CheckCircle } from 'lucide-react';

export const SupportDashboard = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/admin/support/dashboard');
        setMetrics(res.data.data.metrics);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const renderKPI = (title: string, value: number, icon: any, color: string) => {
    const Icon = icon;
    return (
      <div className="bg-[#24303F] p-6 rounded-lg border border-[#313D4A] flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        <div className={`p-3 rounded-md ${color} bg-opacity-20`}>
          <Icon className={`h-6 w-6 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Helpdesk Dashboard</h1>
        <Link to="/admin/support/tickets" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          View All Tickets
        </Link>
      </div>

      {loading || !metrics ? (
        <div className="text-center text-gray-400 py-12">Loading dashboard...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {renderKPI('Total Tickets', metrics.total, MessageSquare, 'bg-blue-500')}
          {renderKPI('New Tickets', metrics.new, AlertCircle, 'bg-yellow-500')}
          {renderKPI('Open / Waiting', metrics.open + metrics.pending, Clock, 'bg-orange-500')}
          {renderKPI('Overdue (SLA)', metrics.overdue, AlertCircle, 'bg-red-500')}
          {renderKPI('Unassigned', metrics.unassigned, AlertCircle, 'bg-purple-500')}
          {renderKPI('Resolved', metrics.resolved, CheckCircle, 'bg-green-500')}
        </div>
      )}
    </div>
  );
};
