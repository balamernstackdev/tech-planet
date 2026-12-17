import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { Plus, Edit } from 'lucide-react';

export const TaxRatesList = () => {
  const [rates, setRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/tax/rates').then(res => {
      setRates(res.data.data || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Tax Rates</h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Tax Rate
        </button>
      </div>
      
      <div className="bg-[#24303F] shadow-sm rounded-lg border border-[#313D4A]">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading tax rates...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#313D4A]">
              <thead className="bg-[#313D4A]/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Code</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Total GST</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">CGST/SGST/IGST</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#313D4A]">
                {rates.map((rate) => (
                  <tr key={rate.id} className="hover:bg-[#313D4A]/20">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{rate.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{rate.code}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-semibold">{rate.gstRate}%</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {rate.cgst}% / {rate.sgst}% / {rate.igst}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${rate.status === 'ACTIVE' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {rate.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-400 hover:text-blue-300">
                        <Edit className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {rates.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">No tax rates configured</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
