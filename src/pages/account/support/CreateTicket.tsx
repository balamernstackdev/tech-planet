import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { api } from '../../../services/api';
import { ArrowLeft } from 'lucide-react';

export const CreateTicket = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Pre-fill fields if we came from an order page
  const orderIdParam = searchParams.get('orderId') || '';

  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: 'MEDIUM',
    orderId: orderIdParam
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/support/customer/tickets', formData);
      navigate(`/account/support/tickets/${res.data.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/account/support/tickets" className="inline-flex items-center text-gray-500 hover:text-black">
        <ArrowLeft size={16} className="mr-2" /> Back to tickets
      </Link>

      <div className="bg-white border rounded-lg overflow-hidden shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Open a Support Ticket</h1>
        
        {error && <div className="bg-red-50 text-red-600 p-4 rounded mb-6">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input 
              required
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData({...formData, subject: e.target.value})}
              className="w-full border border-gray-300 rounded p-2 focus:ring-black focus:border-black"
              placeholder="Briefly describe your issue"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Related Order ID (Optional)</label>
              <input 
                type="text"
                value={formData.orderId}
                onChange={(e) => setFormData({...formData, orderId: e.target.value})}
                className="w-full border border-gray-300 rounded p-2 focus:ring-black focus:border-black"
                placeholder="e.g. ORD-12345"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select 
                value={formData.priority}
                onChange={(e) => setFormData({...formData, priority: e.target.value})}
                className="w-full border border-gray-300 rounded p-2 focus:ring-black focus:border-black"
              >
                <option value="LOW">Low - General Inquiry</option>
                <option value="MEDIUM">Medium - Need help with an order</option>
                <option value="HIGH">High - Urgent issue</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              required
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full border border-gray-300 rounded p-2 focus:ring-black focus:border-black min-h-[150px]"
              placeholder="Please provide as much detail as possible..."
            />
          </div>

          <div className="pt-4 border-t flex justify-end">
            <button 
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-black text-white font-medium rounded hover:bg-gray-800 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
