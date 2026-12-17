import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../../services/api';

export const SupplierForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    supplierCode: '',
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    if (isEditing) {
      api.get(`/admin/suppliers/${id}`).then(res => {
        const s = res.data.data;
        setFormData({
          supplierCode: s.supplierCode || '',
          name: s.name || '',
          contactPerson: s.contactPerson || '',
          email: s.email || '',
          phone: s.phone || '',
          address: s.address || '',
          status: s.status || 'ACTIVE'
        });
      });
    }
  }, [id, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.patch(`/admin/suppliers/${id}`, formData);
      } else {
        await api.post('/admin/suppliers', formData);
      }
      navigate('/admin/suppliers');
    } catch (e) {
      console.error(e);
      alert('Error saving supplier');
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-[#DEE4EE] mb-6">{isEditing ? 'Edit Supplier' : 'Add Supplier'}</h1>
      
      <form onSubmit={handleSubmit} className="bg-[#1C2434] border border-[#2a3447] rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#8A99AF] mb-1">Supplier Code</label>
            <input required type="text" value={formData.supplierCode} onChange={e => setFormData({...formData, supplierCode: e.target.value})} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#8A99AF] mb-1">Name</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#8A99AF] mb-1">Contact Person</label>
            <input type="text" value={formData.contactPerson} onChange={e => setFormData({...formData, contactPerson: e.target.value})} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#8A99AF] mb-1">Email</label>
            <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#8A99AF] mb-1">Phone</label>
            <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#8A99AF] mb-1">Status</label>
            <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white">
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="BLOCKED">BLOCKED</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#8A99AF] mb-1">Address</label>
          <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-[#24303F] border border-[#2a3447] rounded-md px-4 py-2 text-white" rows={3}></textarea>
        </div>
        
        <div className="flex justify-end pt-4">
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors">
            {isEditing ? 'Save Changes' : 'Create Supplier'}
          </button>
        </div>
      </form>
    </div>
  );
};
