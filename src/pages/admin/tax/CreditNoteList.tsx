import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { Download, FileText } from 'lucide-react';

export const CreditNoteList = () => {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/tax/credit-notes').then(res => {
      setNotes(res.data.data || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Credit Notes</h1>
      </div>
      
      <div className="bg-[#24303F] shadow-sm rounded-lg border border-[#313D4A]">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading credit notes...</div>
        ) : notes.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-500" />
            <p>No credit notes generated.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#313D4A]">
              <thead className="bg-[#313D4A]/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">CN Number</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Original Invoice</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Adjustment Total</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#313D4A]">
                {notes.map((note) => (
                  <tr key={note.id} className="hover:bg-[#313D4A]/20">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-400 font-medium">{note.creditNoteNumber}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {note.originalInvoice?.invoiceNumber || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-400 font-semibold">
                      -₹{Number(note.totalAdjustment).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-400 hover:text-blue-300 flex items-center gap-1">
                        <Download className="h-4 w-4" /> Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
