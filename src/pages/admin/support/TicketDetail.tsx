import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../../services/api';
import { Send, Lock, Clock, ShoppingCart, User as UserIcon } from 'lucide-react';

export const TicketDetail = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [replyText, setReplyText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [sending, setSending] = useState(false);

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/admin/support/tickets/${id}`);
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
      await api.post(`/admin/support/tickets/${id}/messages`, {
        content: replyText,
        isInternal
      });
      setReplyText('');
      fetchTicket();
    } catch (err) {
      console.error('Failed to send message', err);
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (e: any) => {
    try {
      await api.patch(`/admin/support/tickets/${id}`, { status: e.target.value });
      fetchTicket();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  if (loading || !ticket) return <div className="p-8 text-center text-gray-400">Loading ticket...</div>;

  return (
    <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-100px)]">
      
      {/* LEFT/CENTER: CONVERSATION */}
      <div className="flex-1 flex flex-col bg-[#24303F] border border-[#313D4A] rounded-lg overflow-hidden">
        
        {/* HEADER */}
        <div className="p-4 border-b border-[#313D4A] flex justify-between items-center bg-[#1A222C]">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-xl font-semibold text-white">{ticket.ticketNumber}</h2>
              <span className="px-2 py-1 text-xs rounded bg-blue-500/20 text-blue-400 font-medium">
                {ticket.status.replace(/_/g, ' ')}
              </span>
              <span className="px-2 py-1 text-xs rounded bg-red-500/20 text-red-400 font-medium">
                {ticket.priority}
              </span>
            </div>
            <h1 className="text-lg text-gray-200">{ticket.subject}</h1>
          </div>
          <div>
            <select 
              value={ticket.status} 
              onChange={handleStatusChange}
              className="bg-[#24303F] text-white border border-[#313D4A] rounded px-3 py-1.5 text-sm"
            >
              <option value="NEW">New</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="WAITING_FOR_CUSTOMER">Waiting for Customer</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </div>

        {/* THREAD */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Initial Description */}
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shrink-0">
              {ticket.customer.firstName[0]}
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-semibold text-white">{ticket.customer.firstName} {ticket.customer.lastName}</span>
                <span className="text-xs text-gray-500">{new Date(ticket.createdAt).toLocaleString()}</span>
              </div>
              <div className="bg-[#1A222C] border border-[#313D4A] rounded-lg rounded-tl-none p-4 text-gray-300 text-sm whitespace-pre-wrap">
                {ticket.description}
              </div>
            </div>
          </div>

          {/* Messages */}
          {ticket.messages?.map((msg: any) => (
            <div key={msg.id} className="flex gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0 ${msg.senderType === 'CUSTOMER' ? 'bg-blue-600' : 'bg-green-600'}`}>
                {msg.sender.firstName[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-semibold text-white">{msg.sender.firstName} {msg.sender.lastName}</span>
                  {msg.senderType === 'AGENT' && <span className="text-xs px-1.5 rounded bg-green-900 text-green-300">Staff</span>}
                  <span className="text-xs text-gray-500">{new Date(msg.createdAt).toLocaleString()}</span>
                  {msg.isInternal && <span className="text-xs flex items-center gap-1 text-yellow-500"><Lock size={12}/> Internal Note</span>}
                </div>
                <div className={`border rounded-lg rounded-tl-none p-4 text-sm whitespace-pre-wrap ${msg.isInternal ? 'bg-yellow-900/20 border-yellow-700/50 text-yellow-100' : (msg.senderType === 'CUSTOMER' ? 'bg-[#1A222C] border-[#313D4A] text-gray-300' : 'bg-blue-900/20 border-blue-800/50 text-gray-200')}`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* REPLY BOX */}
        <div className="p-4 bg-[#1A222C] border-t border-[#313D4A]">
          <div className="mb-2 flex gap-4 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="replyType" 
                checked={!isInternal} 
                onChange={() => setIsInternal(false)}
                className="text-blue-600"
              />
              <span className={!isInternal ? 'text-white' : 'text-gray-400'}>Public Reply</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="replyType" 
                checked={isInternal} 
                onChange={() => setIsInternal(true)}
                className="text-yellow-500"
              />
              <span className={isInternal ? 'text-yellow-400 font-medium' : 'text-gray-400'}><Lock size={14} className="inline mr-1"/>Internal Note</span>
            </label>
          </div>
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={isInternal ? "Type an internal note (customer won't see this)..." : "Type your reply to the customer..."}
            className={`w-full bg-[#24303F] text-white border rounded p-3 text-sm focus:outline-none min-h-[100px] ${isInternal ? 'border-yellow-600 focus:border-yellow-500' : 'border-[#313D4A] focus:border-blue-500'}`}
          />
          <div className="mt-3 flex justify-end">
            <button 
              onClick={handleSendReply}
              disabled={sending || !replyText.trim()}
              className={`flex items-center gap-2 px-4 py-2 rounded font-medium text-white ${isInternal ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-blue-600 hover:bg-blue-700'} disabled:opacity-50`}
            >
              {sending ? 'Sending...' : 'Send'} <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: CONTEXT */}
      <div className="w-full md:w-80 flex flex-col gap-4 overflow-y-auto">
        
        {/* CUSTOMER CONTEXT */}
        <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <UserIcon size={16} /> Customer Info
          </h3>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-xl">
              {ticket.customer.firstName[0]}
            </div>
            <div>
              <div className="font-medium text-white">{ticket.customer.firstName} {ticket.customer.lastName}</div>
              <div className="text-sm text-gray-400">{ticket.customer.email}</div>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Customer since {new Date(ticket.customer.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* ORDER CONTEXT */}
        {ticket.order && (
          <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <ShoppingCart size={16} /> Related Order
            </h3>
            <div className="mb-2">
              <span className="text-xs text-gray-500 block">Order Number</span>
              <Link to={`/admin/orders/${ticket.order.id}`} className="text-blue-400 hover:underline font-medium">
                {ticket.order.orderNumber}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div>
                <span className="text-xs text-gray-500 block">Status</span>
                <span className="text-sm text-white font-medium">{ticket.order.status}</span>
              </div>
              <div>
                <span className="text-xs text-gray-500 block">Total</span>
                <span className="text-sm text-white font-medium">₹{ticket.order.totalAmount}</span>
              </div>
            </div>
          </div>
        )}

        {/* SLA CONTEXT */}
        <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Clock size={16} /> SLA Targets
          </h3>
          <div className="space-y-3">
            <div>
              <div className="text-xs text-gray-500 flex justify-between">
                <span>First Response</span>
                {ticket.firstResponseAt ? <span className="text-green-400">Met</span> : <span className="text-yellow-400">Pending</span>}
              </div>
              <div className="text-sm text-gray-300">
                {ticket.firstResponseDeadline ? new Date(ticket.firstResponseDeadline).toLocaleString() : 'N/A'}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 flex justify-between">
                <span>Resolution</span>
                {ticket.resolvedAt ? <span className="text-green-400">Met</span> : (
                   ticket.resolutionDeadline && new Date(ticket.resolutionDeadline) < new Date() ? <span className="text-red-400">Breached</span> : <span className="text-yellow-400">Pending</span>
                )}
              </div>
              <div className="text-sm text-gray-300">
                {ticket.resolutionDeadline ? new Date(ticket.resolutionDeadline).toLocaleString() : 'N/A'}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
