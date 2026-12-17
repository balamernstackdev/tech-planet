import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Eye } from 'lucide-react';
import api from '../../../services/api';

export const PurchaseOrderList = () => {
  const [pos, setPos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPOs();
  }, [search]);

  const fetchPOs = async () => {
    try {
      const res = await api.get(`/admin/purchase-orders?search=${search}`);
      setPos(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#DEE4EE]">Purchase Orders</h1>
        <Link to="/admin/purchase-orders/create" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2">
          <Plus className="h-4 w-4" /> Create PO
        </Link>
      </div>

      <div className="bg-[#1C2434] border border-[#2a3447] rounded-lg overflow-hidden">
        <div className="p-4 border-b border-[#2a3447] flex justify-between items-center bg-[#24303F]">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A99AF]" />
            <input 
              type="text" 
              placeholder="Search POs..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#1C2434] border border-[#2a3447] rounded-md pl-9 pr-4 py-2 text-sm text-[#DEE4EE] focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
        
        {loading ? (
          <div className="p-8 text-center text-[#8A99AF]">Loading...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#24303F] text-[#8A99AF] text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">PO Number</th>
                <th className="px-6 py-4 font-semibold">Supplier</th>
                <th className="px-6 py-4 font-semibold">Warehouse</th>
                <th className="px-6 py-4 font-semibold">Total</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a3447]">
              {pos.map(p => (
                <tr key={p.id} className="hover:bg-[#24303F] transition-colors">
                  <td className="px-6 py-4 text-[#DEE4EE] text-sm font-medium">{p.poNumber}</td>
                  <td className="px-6 py-4 text-[#DEE4EE] text-sm">{p.supplier?.name}</td>
                  <td className="px-6 py-4 text-[#DEE4EE] text-sm">{p.warehouse?.name}</td>
                  <td className="px-6 py-4 text-[#DEE4EE] text-sm">${p.grandTotal.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold bg-gray-500/10 text-gray-300`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <Link to={`/admin/purchase-orders/${p.id}`} className="text-blue-500 hover:text-blue-400">
                      <Eye className="h-4 w-4 inline" />
                    </Link>
                  </td>
                </tr>
              ))}
              {pos.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#8A99AF]">No purchase orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
