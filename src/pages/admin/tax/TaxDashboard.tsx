import { TrendingUp, PieChart, IndianRupee } from 'lucide-react';

export const TaxDashboard = () => {
  const stats = [
    { title: 'Total GST Collected', value: '₹14,52,400', icon: IndianRupee, change: '+12.5%' },
    { title: 'CGST', value: '₹6,20,000', icon: PieChart, change: '+5.2%' },
    { title: 'SGST', value: '₹6,20,000', icon: PieChart, change: '+5.2%' },
    { title: 'IGST', value: '₹2,12,400', icon: TrendingUp, change: '+18.1%' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Tax & Finance Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="relative overflow-hidden rounded-lg bg-[#24303F] px-4 pb-12 pt-5 shadow sm:px-6 sm:pt-6"
            >
              <dt>
                <div className="absolute rounded-md bg-blue-500/20 p-3">
                  <Icon className="h-6 w-6 text-blue-500" aria-hidden="true" />
                </div>
                <p className="ml-16 truncate text-sm font-medium text-gray-400">{stat.title}</p>
              </dt>
              <dd className="ml-16 flex items-baseline pb-6 sm:pb-7">
                <p className="text-2xl font-semibold text-white">{stat.value}</p>
                <p className={`ml-2 flex items-baseline text-sm font-semibold ${stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                  {stat.change}
                </p>
              </dd>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#24303F] rounded-lg p-6 shadow-md border border-[#313D4A]">
          <h2 className="text-lg font-medium text-white mb-4">GST Collection Trend (FY 2026-27)</h2>
          <div className="h-64 flex items-center justify-center border-2 border-dashed border-[#313D4A] rounded text-gray-500">
            [Chart Placeholder: Implement Recharts BarChart]
          </div>
        </div>
        
        <div className="bg-[#24303F] rounded-lg p-6 shadow-md border border-[#313D4A]">
          <h2 className="text-lg font-medium text-white mb-4">Recent Invoices</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#313D4A]">
              <thead>
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Invoice No.</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#313D4A]">
                <tr>
                  <td className="px-3 py-4 whitespace-nowrap text-sm text-blue-400">TP/2026-27/000142</td>
                  <td className="px-3 py-4 whitespace-nowrap text-sm text-white">₹14,500.00</td>
                  <td className="px-3 py-4 whitespace-nowrap"><span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-500/10 text-green-500">Active</span></td>
                </tr>
                <tr>
                  <td className="px-3 py-4 whitespace-nowrap text-sm text-blue-400">TP/2026-27/000141</td>
                  <td className="px-3 py-4 whitespace-nowrap text-sm text-white">₹8,900.00</td>
                  <td className="px-3 py-4 whitespace-nowrap"><span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-500/10 text-green-500">Active</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
