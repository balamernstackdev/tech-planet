import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit } from 'lucide-react';
import api from '../../../services/api';

export const SupplierList = () => {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchSuppliers();
  }, [search]);

  const fetchSuppliers = async () => {
    try {
      const res = await api.get(`/admin/suppliers?search=${search}`);
      setSuppliers(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#DEE4EE]">Suppliers</h1>
        <Link to="/admin/suppliers/create" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Supplier
        </Link>
      </div>

      <div className="bg-[#1C2434] border border-[#2a3447] rounded-lg overflow-hidden">
        <div className="p-4 border-b border-[#2a3447] flex justify-between items-center bg-[#24303F]">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A99AF]" />
            <input 
              type="text" 
              placeholder="Search suppliers..." 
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
                <th className="px-6 py-4 font-semibold">Code</th>
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a3447]">
              {suppliers.map(s => (
                <tr key={s.id} className="hover:bg-[#24303F] transition-colors">
                  <td className="px-6 py-4 text-[#DEE4EE] text-sm">{s.supplierCode}</td>
                  <td className="px-6 py-4 text-[#DEE4EE] font-medium">
                    <Link to={`/admin/suppliers/${s.id}`} className="hover:text-blue-500">{s.name}</Link>
                  </td>
                  <td className="px-6 py-4 text-[#8A99AF] text-sm">
                    {s.contactPerson}<br/>
                    {s.email}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      s.status === 'ACTIVE' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <Link to={`/admin/suppliers/edit/${s.id}`} className="text-blue-500 hover:text-blue-400">
                      <Edit className="h-4 w-4 inline" />
                    </Link>
                  </td>
                </tr>
              ))}
              {suppliers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#8A99AF]">No suppliers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
