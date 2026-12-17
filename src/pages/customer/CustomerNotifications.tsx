import { useState } from 'react';
import { useCustomerNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, useDeleteNotification } from '../../hooks/useNotifications';
import { Bell, CheckCircle, Package, CreditCard, AlertTriangle, Trash2, Star } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function CustomerNotifications() {
  const [filter, setFilter] = useState<string>('ALL');

  const { data, isLoading } = useCustomerNotifications({
    category: filter !== 'ALL' && filter !== 'UNREAD' ? filter : undefined,
    status: filter === 'UNREAD' ? 'UNREAD' : undefined,
  });

  const { mutate: markRead, isPending: isMarking } = useMarkNotificationRead();
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();
  const { mutate: deleteNotification } = useDeleteNotification();

  const notifications = data?.notifications || [];

  const getIcon = (category: string) => {
    switch (category) {
      case 'ORDER':
      case 'SHIPPING': return <Package className="w-5 h-5" />;
      case 'PAYMENT': return <CreditCard className="w-5 h-5" />;
      case 'REVIEW': return <Star className="w-5 h-5" />;
      case 'SECURITY': return <AlertTriangle className="w-5 h-5 text-danger" />;
      default: return <Bell className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-muted mt-1">Stay updated on your account activity</p>
        </div>
        <Button
          variant="outline"
          onClick={() => markAllRead()}
          disabled={isMarkingAll || notifications.length === 0}
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          Mark all as read
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 pb-2">
        {['ALL', 'UNREAD', 'ORDER', 'PAYMENT', 'SHIPPING', 'REVIEW', 'SECURITY'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filter === f
                ? 'bg-foreground text-background'
                : 'bg-surface hover:bg-surface/80 border border-border'
              }`}
          >
            {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="bg-surface rounded-xl border border-border overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-muted">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-muted" />
            </div>
            <h3 className="text-lg font-medium">No notifications</h3>
            <p className="text-muted mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {notifications.map((notif: any) => (
              <div
                key={notif.id}
                className={`p-6 flex gap-4 transition-colors ${notif.status === 'UNREAD' ? 'bg-surface' : 'bg-background'}`}
              >
                <div className={`mt-1 flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${notif.status === 'UNREAD' ? 'bg-accent/10 text-accent' : 'bg-surface-hover text-muted'}`}>
                  {getIcon(notif.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className={`text-base font-semibold ${notif.status === 'UNREAD' ? 'text-foreground' : 'text-foreground/80'}`}>
                        {notif.title}
                      </h4>
                      <p className="text-muted mt-1">{notif.message}</p>
                      <p className="text-xs text-muted/70 mt-2 font-medium">
                        {new Date(notif.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {notif.status === 'UNREAD' && (
                        <button
                          onClick={() => markRead(notif.id)}
                          disabled={isMarking}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-accent hover:bg-accent/10 transition-colors"
                          title="Mark as read"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notif.id)}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                        title="Delete notification"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
