import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../../services/api';
import { Send, ArrowLeft } from 'lucide-react';

export const CustomerTicketDetail = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/support/customer/tickets/${id}`);
      setTicket(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const handleSendReply = async () => {
    if (!replyText.trim()) return;
    setSending(true);
    try {
      await api.post(`/support/customer/tickets/${id}/messages`, { content: replyText });
      setReplyText('');
      fetchTicket();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  if (loading || !ticket) return <div className="p-8 text-center text-gray-500">Loading ticket...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/account/support/tickets" className="inline-flex items-center text-gray-500 hover:text-black">
        <ArrowLeft size={16} className="mr-2" /> Back to tickets
      </Link>

      <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
        
        {/* Header */}
        <div className="p-6 border-b bg-gray-50 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-bold text-gray-900">{ticket.ticketNumber}</h1>
              <span className="bg-gray-200 text-gray-800 text-xs px-2 py-1 rounded font-medium">
                {ticket.status.replace(/_/g, ' ')}
              </span>
            </div>
            <h2 className="text-lg text-gray-800 font-medium">{ticket.subject}</h2>
          </div>
          {ticket.order && (
            <div className="text-right text-sm">
              <span className="text-gray-500 block">Related Order</span>
              <Link to={`/account/orders/${ticket.order.orderNumber}`} className="text-blue-600 hover:underline font-medium">
                {ticket.order.orderNumber}
              </Link>
            </div>
          )}
        </div>

        {/* Conversation */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto bg-gray-50/50">
          
          {/* Initial Ticket Description */}
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">
              You
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-semibold text-gray-900">You</span>
                <span className="text-xs text-gray-500">{new Date(ticket.createdAt).toLocaleString()}</span>
              </div>
              <div className="bg-white border rounded-lg p-4 text-gray-700 shadow-sm whitespace-pre-wrap">
                {ticket.description}
              </div>
            </div>
          </div>

          {/* Messages */}
          {ticket.messages?.map((msg: any) => {
            const isCustomer = msg.senderType === 'CUSTOMER';
            return (
              <div key={msg.id} className="flex gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 ${isCustomer ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-700'}`}>
                  {isCustomer ? 'You' : msg.sender.firstName[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-semibold text-gray-900">
                      {isCustomer ? 'You' : `${msg.sender.firstName} ${msg.sender.lastName}`}
                    </span>
                    {!isCustomer && <span className="text-xs bg-green-100 text-green-800 px-1.5 rounded">Support Staff</span>}
                    <span className="text-xs text-gray-500">{new Date(msg.createdAt).toLocaleString()}</span>
                  </div>
                  <div className={`border rounded-lg p-4 shadow-sm whitespace-pre-wrap ${isCustomer ? 'bg-white text-gray-700' : 'bg-blue-50/50 border-blue-100 text-gray-800'}`}>
                    {msg.content}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Reply Box */}
        {ticket.status !== 'CLOSED' && (
          <div className="p-6 border-t bg-white">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Type your reply here..."
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
            />
            <div className="mt-3 flex justify-end">
              <button 
                onClick={handleSendReply}
                disabled={sending || !replyText.trim()}
                className="flex items-center gap-2 px-6 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Send Reply'} <Send size={16} />
              </button>
            </div>
          </div>
        )}
        {ticket.status === 'CLOSED' && (
          <div className="p-6 border-t bg-gray-50 text-center text-gray-500">
            This ticket has been closed. You cannot reply to it anymore.
          </div>
        )}
      </div>
    </div>
  );
};
