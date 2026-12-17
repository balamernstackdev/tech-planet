import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Edit, Package, Trash } from 'lucide-react';
import api from '../../../services/api';

export const SupplierDetail = () => {
  const { id } = useParams();
  const [supplier, setSupplier] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSupplier();
  }, [id]);

  const fetchSupplier = async () => {
    try {
      const res = await api.get(`/admin/suppliers/${id}`);
      setSupplier(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const removeProduct = async (productId: string) => {
    if (!confirm('Remove this product from the supplier?')) return;
    try {
      await api.delete(`/admin/suppliers/products/${productId}`);
      fetchSupplier();
    } catch (e) {
      console.error(e);
      alert('Error removing product');
    }
  };

  if (loading) return <div className="p-8 text-center text-[#8A99AF]">Loading...</div>;
  if (!supplier) return <div className="p-8 text-center text-red-500">Supplier not found</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-[#DEE4EE]">{supplier.name}</h1>
          <p className="text-[#8A99AF]">Code: {supplier.supplierCode}</p>
        </div>
        <Link to={`/admin/suppliers/edit/${supplier.id}`} className="bg-[#333A48] hover:bg-[#3d4554] text-white px-4 py-2 rounded-md flex items-center gap-2">
          <Edit className="h-4 w-4" /> Edit Supplier
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#1C2434] border border-[#2a3447] rounded-lg p-6">
          <h2 className="text-lg font-semibold text-[#DEE4EE] mb-4">Contact Information</h2>
          <dl className="space-y-3 text-sm">
            <div className="grid grid-cols-3">
              <dt className="text-[#8A99AF]">Contact Person</dt>
              <dd className="col-span-2 text-[#DEE4EE]">{supplier.contactPerson || '-'}</dd>
            </div>
            <div className="grid grid-cols-3">
              <dt className="text-[#8A99AF]">Email</dt>
              <dd className="col-span-2 text-[#DEE4EE]">{supplier.email || '-'}</dd>
            </div>
            <div className="grid grid-cols-3">
              <dt className="text-[#8A99AF]">Phone</dt>
              <dd className="col-span-2 text-[#DEE4EE]">{supplier.phone || '-'}</dd>
            </div>
            <div className="grid grid-cols-3">
              <dt className="text-[#8A99AF]">Address</dt>
              <dd className="col-span-2 text-[#DEE4EE]">{supplier.address || '-'}</dd>
            </div>
          </dl>
        </div>
        
        <div className="bg-[#1C2434] border border-[#2a3447] rounded-lg p-6">
          <h2 className="text-lg font-semibold text-[#DEE4EE] mb-4">Supplier Products</h2>
          {supplier.products?.length === 0 ? (
             <div className="text-[#8A99AF] text-sm flex flex-col items-center py-6">
               <Package className="h-8 w-8 mb-2 opacity-50" />
               <p>No products associated with this supplier yet.</p>
               {/* In a complete implementation, add a button here to link products */}
             </div>
          ) : (
            <div className="space-y-3">
              {supplier.products.map((sp: any) => (
                <div key={sp.id} className="flex justify-between items-center p-3 bg-[#24303F] rounded-md border border-[#2a3447]">
                  <div>
                    <p className="text-[#DEE4EE] font-medium text-sm">{sp.product?.name}</p>
                    <p className="text-[#8A99AF] text-xs">Cost: ${sp.purchaseCost} • MOQ: {sp.minimumOrderQuantity}</p>
                  </div>
                  <button onClick={() => removeProduct(sp.id)} className="text-red-500 hover:text-red-400 p-1">
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
