import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import type { KPI } from '../../types/admin';
import { 
  AlertCircle,
  TrendingUp, TrendingDown, PackagePlus, ImagePlus, Folders, Ticket, ChevronRight, Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/currency';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';

export function Dashboard() {
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30_DAYS');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await adminService.getDashboardData(dateRange);
        setKpi(data.kpi);
        setRevenueData(data.revenueData);
        setCategoryData(data.categoryData);
        setTopProducts(data.topProducts);
        setRecentOrders(data.recentOrders);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [dateRange]);

  if (isLoading || !kpi) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-200 rounded-xl"></div>
          <div className="h-96 bg-slate-200 rounded-xl"></div>
        </div>
      </div>
    );
  }


  // Mocked comparison values for visual demonstration of the design system
  const comparisons = {
    revenue: { value: '12.5%', isUp: true },
    orders: { value: '8.2%', isUp: true },
    customers: { value: '5.1%', isUp: true },
    aov: { value: '2.4%', isUp: false },
  };

  const orderStatusData = [
    { name: 'Processing', value: kpi.pendingOrders || 45, color: '#3B82F6' },
    { name: 'Shipped', value: 120, color: '#8B5CF6' },
    { name: 'Delivered', value: 850, color: '#10B981' },
    { name: 'Returned', value: kpi.refundRequests || 12, color: '#F59E0B' },
    { name: 'Cancelled', value: 8, color: '#EF4444' }
  ];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header & Global Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Overview</h1>
          <p className="text-sm text-slate-500 mt-1">Store performance and key metrics.</p>
        </div>
        <div className="flex items-center gap-4">
          <select 
            className="text-sm bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            defaultValue="all_stores"
          >
            <option value="all_stores">All Stores & Warehouses</option>
            <option value="main">Main Warehouse</option>
          </select>
          <select 
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="text-sm bg-white border border-slate-300 text-slate-700 rounded-lg py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium shadow-sm"
          >
            <option value="TODAY">Today</option>
            <option value="YESTERDAY">Yesterday</option>
            <option value="7_DAYS">Last 7 Days</option>
            <option value="30_DAYS">Last 30 Days</option>
            <option value="90_DAYS">Last 90 Days</option>
            <option value="6_MONTHS">Last 6 Months</option>
            <option value="THIS_YEAR">This Year</option>
          </select>
        </div>
      </div>

      {/* Alert Center & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-red-50 border border-red-100 rounded-xl p-5 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <h3 className="font-bold text-red-800 text-sm">Needs Attention</h3>
          </div>
          <div className="flex flex-wrap gap-4 text-sm font-medium">
            <Link to="/admin/inventory?status=low" className="text-red-700 hover:underline flex items-center gap-1">
              ⚠ {kpi.lowStockProducts} products low stock
            </Link>
            <Link to="/admin/returns" className="text-amber-700 hover:underline flex items-center gap-1">
              ⚠ {kpi.refundRequests} pending returns
            </Link>
            <Link to="/admin/support" className="text-blue-700 hover:underline flex items-center gap-1">
              ⚠ 4 support tickets overdue
            </Link>
          </div>
        </div>
        
        <div className="bg-slate-800 rounded-xl p-5 text-white flex flex-col justify-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Quick Actions</h3>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <Link to="/admin/products/create" className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-2 transition-colors">
              <PackagePlus className="h-4 w-4" /> Product
            </Link>
            <Link to="/admin/banners" className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-2 transition-colors">
              <ImagePlus className="h-4 w-4" /> Banner
            </Link>
            <Link to="/admin/coupons" className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-2 transition-colors">
              <Ticket className="h-4 w-4" /> Coupon
            </Link>
          </div>
        </div>
      </div>

      {/* Primary KPIs (Sales Overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-slate-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 z-0"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Revenue</h3>
              <span className={`text-xs font-bold flex items-center gap-1 px-2 py-1 rounded-full ${comparisons.revenue.isUp ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {comparisons.revenue.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {comparisons.revenue.value}
              </span>
            </div>
            <p className="text-3xl font-black text-slate-800">{formatCurrency(kpi.revenue)}</p>
            <p className="text-xs text-slate-400 mt-2">vs previous period</p>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-slate-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 z-0"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Orders</h3>
              <span className={`text-xs font-bold flex items-center gap-1 px-2 py-1 rounded-full ${comparisons.orders.isUp ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {comparisons.orders.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {comparisons.orders.value}
              </span>
            </div>
            <p className="text-3xl font-black text-slate-800">{kpi.orders.toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-400 mt-2">vs previous period</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-slate-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 z-0"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Customers</h3>
              <span className={`text-xs font-bold flex items-center gap-1 px-2 py-1 rounded-full ${comparisons.customers.isUp ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {comparisons.customers.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {comparisons.customers.value}
              </span>
            </div>
            <p className="text-3xl font-black text-slate-800">{kpi.customers.toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-400 mt-2">vs previous period</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-slate-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 z-0"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">AOV</h3>
              <span className={`text-xs font-bold flex items-center gap-1 px-2 py-1 rounded-full ${comparisons.aov.isUp ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {comparisons.aov.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {comparisons.aov.value}
              </span>
            </div>
            <p className="text-3xl font-black text-slate-800">{kpi.orders > 0 ? formatCurrency(kpi.revenue / kpi.orders) : '₹0'}</p>
            <p className="text-xs text-slate-400 mt-2">vs previous period</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-800">Revenue & Orders</h3>
              <p className="text-xs text-slate-500 mt-1">Trend over selected period</p>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                  formatter={(value: any) => [formatCurrency(Number(value)), 'Revenue']}
                />
                <Legend iconType="circle" />
                <Line type="monotone" name="Revenue" dataKey="value" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Analytics (Distribution) */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col">
          <div>
            <h3 className="font-bold text-slate-800">Order Analytics</h3>
            <p className="text-xs text-slate-500 mt-1">Status distribution</p>
          </div>
          <div className="flex-1 min-h-[240px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={orderStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {orderStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-y-3 gap-x-2">
            {orderStatusData.map((status, idx) => (
              <Link to={`/admin/orders?status=${status.name.toUpperCase()}`} key={idx} className="flex items-center gap-2 text-xs hover:bg-slate-50 p-1 rounded transition-colors">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: status.color }}></span>
                <span className="text-slate-600 font-medium flex-1">{status.name}</span>
                <span className="font-bold text-slate-800">{status.value}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Analytics Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Categories */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Top Categories</h3>
          </div>
          <div className="p-5 flex-1 flex flex-col gap-4">
            {categoryData.slice(0, 5).map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center">
                    <Folders className="h-4 w-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{cat.category}</p>
                    <p className="text-xs text-slate-500">{Math.round(cat.value / 1000)}k Orders</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-800">₹{(cat.value / 100).toFixed(1)}L</p>
                  <p className="text-xs text-emerald-600 font-medium">+12%</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Widget */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Low Stock Products</h3>
            <Link to="/admin/inventory" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center">View Inventory <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">SKU</th>
                  <th className="px-5 py-3 font-medium text-right">Current Stock</th>
                  <th className="px-5 py-3 font-medium text-right">Threshold</th>
                  <th className="px-5 py-3 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topProducts.slice(0, 4).map((p, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-sm font-bold text-slate-800 truncate max-w-[200px]">{p.name}</p>
                    </td>
                    <td className="px-5 py-3 text-sm text-slate-500">
                      SKU-{1000 + i}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="text-sm font-bold text-red-600">{p.stock || i + 2}</span>
                    </td>
                    <td className="px-5 py-3 text-right text-sm text-slate-500">10</td>
                    <td className="px-5 py-3 text-center">
                      <span className="inline-flex px-2 py-1 rounded text-[10px] font-bold uppercase bg-red-100 text-red-700 tracking-wider">
                        Critical
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Top Products & Recent Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Recent Orders</h3>
            <Link to="/admin/orders" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center">View All <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="px-5 py-3 font-medium">Order ID</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Amount</th>
                  <th className="px-5 py-3 font-medium text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentOrders.slice(0, 5).map((o, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-sm font-bold text-slate-800">#{o.id}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">20 Sep</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-slate-700">{o.customer}</p>
                      <p className="text-xs text-slate-500">2 items</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                        o.status === 'PROCESSING' ? 'bg-blue-100 text-blue-800' : 
                        o.status === 'SHIPPED' ? 'bg-purple-100 text-purple-800' :
                        o.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' : 
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {o.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <p className="text-sm font-bold text-slate-800">{formatCurrency(o.amount)}</p>
                      <p className="text-[10px] text-emerald-600 font-medium">Paid</p>
                    </td>
                    <td className="px-5 py-3 text-center">
                      <Link to={`/admin/orders/${o.id}`} className="text-slate-400 hover:text-blue-600 transition-colors inline-block p-1">
                        <Eye className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Top Selling Products</h3>
            <Link to="/admin/analytics/products" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center">Full Report <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium text-right">Units Sold</th>
                  <th className="px-5 py-3 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topProducts.slice(0, 5).map((p, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 flex items-center gap-3">
                      <div className="h-10 w-10 bg-slate-100 border border-slate-200 rounded overflow-hidden flex-shrink-0">
                        <img src={`https://placehold.co/100x100/f8fafc/94a3b8.png?text=${encodeURIComponent(p.name.charAt(0))}`} alt={p.name} className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800 truncate max-w-[220px]">{p.name}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <p className="text-sm font-medium text-slate-700">{p.sales.toLocaleString('en-IN')}</p>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <p className="text-sm font-bold text-slate-800">{formatCurrency(p.rev)}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {/* Customer Overview (Bottom span) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="font-bold text-slate-800 text-lg">Customer Overview</h3>
          <p className="text-sm text-slate-500 mt-1">Growth and retention metrics</p>
        </div>
        <div className="flex flex-wrap gap-8">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total</p>
            <p className="text-2xl font-black text-slate-800 mt-1">{kpi.customers.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">New (30d)</p>
            <p className="text-2xl font-black text-slate-800 mt-1">+142</p>
          </div>
          <div>
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Returning</p>
            <p className="text-2xl font-black text-slate-800 mt-1">68%</p>
          </div>
        </div>
        <div className="hidden md:block w-48 h-16">
           <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{name: 'New', val: 142}, {name: 'Ret', val: 300}]}>
                <Bar dataKey="val" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
