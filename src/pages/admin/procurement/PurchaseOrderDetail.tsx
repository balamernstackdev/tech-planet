import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Check, X, Send } from 'lucide-react';
import api from '../../../services/api';

export const PurchaseOrderDetail = () => {
  const { id } = useParams();
  const [po, setPo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPO();
  }, [id]);

  const fetchPO = async () => {
    try {
      const res = await api.get(`/admin/purchase-orders/${id}`);
      setPo(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: 'submit' | 'approve' | 'reject' | 'cancel') => {
    const reason = (action === 'reject' || action === 'cancel') ? prompt(`Reason for ${action}?`) : '';
    if ((action === 'reject' || action === 'cancel') && !reason) return;

    try {
      if (action === 'submit') await api.post(`/admin/purchase-orders/${id}/submit`);
      else if (action === 'approve') await api.post(`/admin/purchase-orders/${id}/approve`);
      else if (action === 'reject') await api.post(`/admin/purchase-orders/${id}/reject`, { reason });
      else if (action === 'cancel') await api.post(`/admin/purchase-orders/${id}/cancel`, { reason });
      
      fetchPO();
    } catch (e: any) {
      alert(e.response?.data?.error || 'Error processing action');
    }
  };

  if (loading) return <div className="p-8 text-center text-[#8A99AF]">Loading...</div>;
  if (!po) return <div className="p-8 text-center text-red-500">PO not found</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-[#DEE4EE]">{po.poNumber}</h1>
          <p className="text-[#8A99AF]">Supplier: {po.supplier?.name} | Warehouse: {po.warehouse?.name}</p>
        </div>
        <div className="flex gap-2">
          {po.status === 'DRAFT' && (
             <button onClick={() => handleAction('submit')} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium">
               <Send className="h-4 w-4" /> Submit for Approval
             </button>
          )}
          {po.status === 'PENDING_APPROVAL' && (
            <>
              <button onClick={() => handleAction('approve')} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium">
                <Check className="h-4 w-4" /> Approve
              </button>
              <button onClick={() => handleAction('reject')} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium">
                <X className="h-4 w-4" /> Reject
              </button>
            </>
          )}
          {!['CANCELLED', 'RECEIVED', 'CLOSED'].includes(po.status) && (
             <button onClick={() => handleAction('cancel')} className="bg-[#333A48] hover:bg-[#3d4554] text-white px-4 py-2 rounded-md text-sm font-medium">
               Cancel PO
             </button>
          )}
        </div>
      </div>

      <div className="bg-[#1C2434] border border-[#2a3447] rounded-lg p-6">
        <h2 className="text-lg font-semibold text-[#DEE4EE] mb-4">Items</h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#24303F] text-[#8A99AF] text-xs uppercase tracking-wider">
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-4 py-3 font-semibold">Supplier SKU</th>
              <th className="px-4 py-3 font-semibold text-right">Qty</th>
              <th className="px-4 py-3 font-semibold text-right">Unit Cost</th>
              <th className="px-4 py-3 font-semibold text-right">Tax</th>
              <th className="px-4 py-3 font-semibold text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2a3447]">
            {po.items.map((item: any) => (
              <tr key={item.id}>
                <td className="px-4 py-3 text-sm text-[#DEE4EE]">{item.product?.name}</td>
                <td className="px-4 py-3 text-sm text-[#8A99AF]">{item.supplierSku || '-'}</td>
                <td className="px-4 py-3 text-sm text-[#DEE4EE] text-right">{item.quantity}</td>
                <td className="px-4 py-3 text-sm text-[#DEE4EE] text-right">${item.unitCost.toFixed(2)}</td>
                <td className="px-4 py-3 text-sm text-[#DEE4EE] text-right">${item.tax.toFixed(2)}</td>
                <td className="px-4 py-3 text-sm font-medium text-[#DEE4EE] text-right">${item.lineTotal.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-[#2a3447]">
            <tr>
               <td colSpan={5} className="px-4 py-3 text-right text-sm font-medium text-[#8A99AF]">Subtotal</td>
               <td className="px-4 py-3 text-right text-sm font-medium text-[#DEE4EE]">${po.subtotal.toFixed(2)}</td>
            </tr>
            <tr>
               <td colSpan={5} className="px-4 py-2 text-right text-sm font-medium text-[#8A99AF]">Tax</td>
               <td className="px-4 py-2 text-right text-sm font-medium text-[#DEE4EE]">${po.taxAmount.toFixed(2)}</td>
            </tr>
            <tr>
               <td colSpan={5} className="px-4 py-3 text-right text-base font-bold text-[#DEE4EE]">Grand Total</td>
               <td className="px-4 py-3 text-right text-base font-bold text-[#DEE4EE]">${po.grandTotal.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
