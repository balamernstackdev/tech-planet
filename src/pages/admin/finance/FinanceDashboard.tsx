import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { IndianRupee, TrendingUp, DollarSign, Wallet } from 'lucide-react';

export const FinanceDashboard = () => {
  const [tb, setTb] = useState<any>(null);
  const [pl, setPl] = useState<any>(null);

  useEffect(() => {
    api.get('/admin/finance/reports/trial-balance').then(res => setTb(res.data.data));
    api.get('/admin/finance/reports/profit-loss').then(res => setPl(res.data.data));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Financial Dashboard</h1>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-lg bg-[#24303F] px-4 pb-12 pt-5 shadow border border-[#313D4A] sm:px-6 sm:pt-6">
          <dt>
            <div className="absolute rounded-md bg-blue-500/20 p-3">
              <TrendingUp className="h-6 w-6 text-blue-500" />
            </div>
            <p className="ml-16 truncate text-sm font-medium text-gray-400">Total Revenue</p>
          </dt>
          <dd className="ml-16 flex items-baseline pb-6 sm:pb-7">
            <p className="text-2xl font-semibold text-white">
              ₹{pl ? Number(pl.totalRevenue).toLocaleString() : '---'}
            </p>
          </dd>
        </div>

        <div className="relative overflow-hidden rounded-lg bg-[#24303F] px-4 pb-12 pt-5 shadow border border-[#313D4A] sm:px-6 sm:pt-6">
          <dt>
            <div className="absolute rounded-md bg-red-500/20 p-3">
              <DollarSign className="h-6 w-6 text-red-500" />
            </div>
            <p className="ml-16 truncate text-sm font-medium text-gray-400">Total Expenses</p>
          </dt>
          <dd className="ml-16 flex items-baseline pb-6 sm:pb-7">
            <p className="text-2xl font-semibold text-white">
              ₹{pl ? Number(pl.totalExpense).toLocaleString() : '---'}
            </p>
          </dd>
        </div>

        <div className="relative overflow-hidden rounded-lg bg-[#24303F] px-4 pb-12 pt-5 shadow border border-[#313D4A] sm:px-6 sm:pt-6">
          <dt>
            <div className="absolute rounded-md bg-green-500/20 p-3">
              <IndianRupee className="h-6 w-6 text-green-500" />
            </div>
            <p className="ml-16 truncate text-sm font-medium text-gray-400">Net Profit</p>
          </dt>
          <dd className="ml-16 flex items-baseline pb-6 sm:pb-7">
            <p className="text-2xl font-semibold text-white">
              ₹{pl ? Number(pl.netProfit).toLocaleString() : '---'}
            </p>
          </dd>
        </div>
        
        <div className="relative overflow-hidden rounded-lg bg-[#24303F] px-4 pb-12 pt-5 shadow border border-[#313D4A] sm:px-6 sm:pt-6">
          <dt>
            <div className="absolute rounded-md bg-purple-500/20 p-3">
              <Wallet className="h-6 w-6 text-purple-500" />
            </div>
            <p className="ml-16 truncate text-sm font-medium text-gray-400">TB Difference</p>
          </dt>
          <dd className="ml-16 flex items-baseline pb-6 sm:pb-7">
            <p className="text-2xl font-semibold text-white">
              ₹{tb ? Number(tb.difference).toLocaleString() : '---'}
            </p>
            <p className="ml-2 flex items-baseline text-sm font-semibold text-green-500">
              Balanced
            </p>
          </dd>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* P&L Snapshot */}
        <div className="bg-[#24303F] rounded-lg p-6 border border-[#313D4A]">
          <h2 className="text-lg font-medium text-white mb-4">Profit & Loss (YTD)</h2>
          {pl ? (
            <div className="space-y-4 text-sm">
              <div className="border-b border-[#313D4A] pb-2">
                <h3 className="text-gray-400 mb-2 uppercase tracking-wider text-xs">Revenue</h3>
                {Object.entries(pl.revenue).map(([name, amt]) => (
                  <div key={name} className="flex justify-between text-gray-300">
                    <span>{name}</span>
                    <span>₹{Number(amt).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="border-b border-[#313D4A] pb-2">
                <h3 className="text-gray-400 mb-2 uppercase tracking-wider text-xs">Expenses</h3>
                {Object.entries(pl.expenses).map(([name, amt]) => (
                  <div key={name} className="flex justify-between text-gray-300">
                    <span>{name}</span>
                    <span>₹{Number(amt).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-white font-semibold pt-2">
                <span>Net Profit</span>
                <span>₹{Number(pl.netProfit).toLocaleString()}</span>
              </div>
            </div>
          ) : (
            <div className="text-gray-500">Loading P&L...</div>
          )}
        </div>

        {/* Trial Balance Snapshot */}
        <div className="bg-[#24303F] rounded-lg p-6 border border-[#313D4A]">
          <h2 className="text-lg font-medium text-white mb-4">Trial Balance Snapshot</h2>
          {tb ? (
             <div className="overflow-x-auto">
             <table className="min-w-full divide-y divide-[#313D4A] text-sm">
               <thead>
                 <tr>
                   <th className="text-left py-2 text-gray-400">Account</th>
                   <th className="text-right py-2 text-gray-400">Debit</th>
                   <th className="text-right py-2 text-gray-400">Credit</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-[#313D4A]/50">
                 {tb.lines.slice(0, 5).map((line: any) => (
                   <tr key={line.accountCode}>
                     <td className="py-2 text-gray-300">{line.accountName}</td>
                     <td className="py-2 text-right text-gray-300">₹{Number(line.totalDebit).toLocaleString()}</td>
                     <td className="py-2 text-right text-gray-300">₹{Number(line.totalCredit).toLocaleString()}</td>
                   </tr>
                 ))}
               </tbody>
               <tfoot>
                 <tr>
                   <td className="py-2 text-white font-medium">Total</td>
                   <td className="py-2 text-right text-white font-medium">₹{Number(tb.totalDebit).toLocaleString()}</td>
                   <td className="py-2 text-right text-white font-medium">₹{Number(tb.totalCredit).toLocaleString()}</td>
                 </tr>
               </tfoot>
             </table>
           </div>
          ) : (
            <div className="text-gray-500">Loading Trial Balance...</div>
          )}
        </div>
      </div>
    </div>
  );
};
