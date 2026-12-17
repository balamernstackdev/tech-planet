import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { Plus, Search } from 'lucide-react';

export const JournalEntries = () => {
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/finance/journal-entries').then(res => {
      setEntries(res.data.data || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Journal Entries (General Ledger)</h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search journals..."
              className="pl-10 pr-4 py-2 bg-[#24303F] border border-[#313D4A] rounded-lg text-white focus:outline-none"
            />
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
            <Plus className="h-4 w-4" /> New Entry
          </button>
        </div>
      </div>
      
      <div className="bg-[#24303F] shadow-sm rounded-lg border border-[#313D4A]">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading journals...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#313D4A]">
              <thead className="bg-[#313D4A]/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">JE Number</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Reference</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#313D4A]">
                {entries.map((entry) => {
                  const totalDebit = entry.lines.reduce((acc: number, line: any) => acc + Number(line.debit), 0);
                  
                  return (
                    <tr key={entry.id} className="hover:bg-[#313D4A]/20">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-400 font-medium">{entry.journalNumber}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{new Date(entry.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm text-white max-w-xs truncate">{entry.description}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {entry.referenceType} {entry.referenceId && `(${entry.referenceId.slice(-6)})`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-semibold">₹{totalDebit.toFixed(2)}</td>
                    </tr>
                  )
                })}
                {entries.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">No journal entries found.</td>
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
