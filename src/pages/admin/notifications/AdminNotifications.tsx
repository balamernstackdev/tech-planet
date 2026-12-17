import { useState } from 'react';
import { useAdminNotifications, useAdminMarkNotificationRead, useBroadcastNotification } from '../../../hooks/useNotifications';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Bell, CheckCircle, Filter } from 'lucide-react';
import { useForm } from 'react-hook-form';

export function AdminNotifications() {
  const [filter, setFilter] = useState<{ status?: string, priority?: string }>({});
  
  const { data, isLoading } = useAdminNotifications(filter);
  const { mutate: markRead } = useAdminMarkNotificationRead();
  const { mutate: broadcast, isPending: isBroadcasting } = useBroadcastNotification();
  
  const [showBroadcastForm, setShowBroadcastForm] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const notifications = data?.notifications || [];

  const handleBroadcast = (formData: any) => {
    broadcast({
      ...formData,
      channels: ['IN_APP'] // Default simple broadcast
    }, {
      onSuccess: () => {
        reset();
        setShowBroadcastForm(false);
      }
    });
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return <span className="text-[10px] uppercase font-bold tracking-wider text-white bg-danger px-2 py-0.5 rounded">Critical</span>;
      case 'HIGH': return <span className="text-[10px] uppercase font-bold tracking-wider text-orange-600 bg-orange-100 px-2 py-0.5 rounded border border-orange-200">High</span>;
      case 'LOW': return <span className="text-[10px] uppercase font-bold tracking-wider text-muted bg-surface px-2 py-0.5 rounded border border-border">Low</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Alerts & Notifications</h1>
          <p className="text-muted mt-1">Monitor operational alerts and send broadcasts</p>
        </div>
        <Button onClick={() => setShowBroadcastForm(!showBroadcastForm)}>
          <Bell className="w-4 h-4 mr-2" />
          New Broadcast
        </Button>
      </div>

      {showBroadcastForm && (
        <div className="bg-surface rounded-xl border border-border p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Send Broadcast Message</h2>
          <form onSubmit={handleSubmit(handleBroadcast)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input {...register('title', { required: true })} placeholder="e.g. System Maintenance" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <select {...register('category')} className="w-full h-10 px-3 rounded-lg border border-input bg-background focus:ring-2 focus:ring-ring">
                  <option value="SYSTEM">System</option>
                  <option value="PROMOTION">Promotion</option>
                </select>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Message</label>
              <textarea 
                {...register('message', { required: true })} 
                className="w-full min-h-[100px] p-3 rounded-lg border border-input bg-background focus:ring-2 focus:ring-ring"
                placeholder="Enter message content..."
              />
            </div>
            
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowBroadcastForm(false)}>Cancel</Button>
              <Button type="submit" disabled={isBroadcasting}>
                {isBroadcasting ? 'Sending...' : 'Send Broadcast'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center bg-surface p-4 rounded-xl border border-border">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted" />
          <span className="text-sm font-medium">Status:</span>
          <select 
            className="text-sm bg-background border border-input rounded p-1"
            onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value || undefined }))}
          >
            <option value="">All</option>
            <option value="UNREAD">Unread</option>
            <option value="READ">Read</option>
          </select>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Priority:</span>
          <select 
            className="text-sm bg-background border border-input rounded p-1"
            onChange={(e) => setFilter(prev => ({ ...prev, priority: e.target.value || undefined }))}
          >
            <option value="">All</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="NORMAL">Normal</option>
          </select>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-background border-b border-border">
                <th className="p-4 font-semibold text-foreground/80 w-12">Status</th>
                <th className="p-4 font-semibold text-foreground/80">Alert</th>
                <th className="p-4 font-semibold text-foreground/80 w-32">Priority</th>
                <th className="p-4 font-semibold text-foreground/80 w-48">Date</th>
                <th className="p-4 font-semibold text-foreground/80 w-32">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted">Loading alerts...</td>
                </tr>
              ) : notifications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted">No alerts found</td>
                </tr>
              ) : (
                notifications.map((notif: any) => (
                  <tr key={notif.id} className={`hover:bg-background/50 transition-colors ${notif.status === 'UNREAD' ? 'bg-surface font-medium' : ''}`}>
                    <td className="p-4 text-center">
                      {notif.status === 'UNREAD' ? (
                        <div className="w-2 h-2 rounded-full bg-accent mx-auto" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-muted mx-auto" />
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold">{notif.title}</span>
                        <span className="text-sm text-muted mt-0.5 line-clamp-1">{notif.message}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {getPriorityBadge(notif.priority)}
                    </td>
                    <td className="p-4 text-sm text-muted">
                      {new Date(notif.createdAt).toLocaleString()}
                    </td>
                    <td className="p-4">
                      {notif.status === 'UNREAD' && (
                        <Button variant="outline" size="sm" onClick={() => markRead(notif.id)}>
                          Mark Read
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
