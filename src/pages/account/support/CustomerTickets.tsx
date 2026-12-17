import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../services/api';

export const CustomerTickets = () => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await api.get('/support/customer/tickets');
        setTickets(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'NEW': return <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">New</span>;
      case 'OPEN': return <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded">Open</span>;
      case 'IN_PROGRESS': return <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">In Progress</span>;
      case 'WAITING_FOR_CUSTOMER': return <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">Action Required</span>;
      case 'RESOLVED': return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Resolved</span>;
      case 'CLOSED': return <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">Closed</span>;
      default: return <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Support Tickets</h2>
        <Link to="/account/support/create" className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800">
          Create Ticket
        </Link>
      </div>

      <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            You don't have any support tickets yet.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="p-4 font-medium text-gray-600">Ticket #</th>
                <th className="p-4 font-medium text-gray-600">Subject</th>
                <th className="p-4 font-medium text-gray-600">Status</th>
                <th className="p-4 font-medium text-gray-600">Created</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(ticket => (
                <tr key={ticket.id} className="border-b hover:bg-gray-50">
                  <td className="p-4">
                    <Link to={`/account/support/tickets/${ticket.id}`} className="text-blue-600 font-medium hover:underline">
                      {ticket.ticketNumber}
                    </Link>
                  </td>
                  <td className="p-4 text-gray-900 font-medium">
                    {ticket.subject}
                  </td>
                  <td className="p-4">
                    {getStatusBadge(ticket.status)}
                  </td>
                  <td className="p-4 text-gray-500 text-sm">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
