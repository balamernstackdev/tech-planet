import { useNotificationPreferences, useUpdateNotificationPreference } from '../../hooks/useNotifications';
import { Bell, Mail, MessageSquare, Smartphone, ShieldAlert, Package, CreditCard, Tag } from 'lucide-react';

export function NotificationPreferences() {
  const { data: preferences, isLoading } = useNotificationPreferences();
  const { mutate: updatePreference } = useUpdateNotificationPreference();

  if (isLoading) {
    return <div className="p-8 text-center text-muted">Loading preferences...</div>;
  }

  const prefs = preferences || [];

  const categories = [
    { id: 'ORDER', name: 'Order Updates', icon: <Package className="w-5 h-5" />, desc: 'Updates on your order status and shipping' },
    { id: 'PAYMENT', name: 'Payment Alerts', icon: <CreditCard className="w-5 h-5" />, desc: 'Confirmations and issues with payments' },
    { id: 'REVIEW', name: 'Reviews', icon: <MessageSquare className="w-5 h-5" />, desc: 'Updates on your product reviews' },
    { id: 'PROMOTION', name: 'Promotions', icon: <Tag className="w-5 h-5" />, desc: 'Sales, offers, and coupon alerts' },
    { id: 'SECURITY', name: 'Security Alerts', icon: <ShieldAlert className="w-5 h-5" />, desc: 'Account security and login alerts', locked: true },
  ];

  const channels = [
    { id: 'IN_APP', name: 'In-App', icon: <Bell className="w-4 h-4" /> },
    { id: 'EMAIL', name: 'Email', icon: <Mail className="w-4 h-4" /> },
    { id: 'SMS', name: 'SMS', icon: <Smartphone className="w-4 h-4" /> },
  ];

  const handleToggle = (categoryId: string, channelId: string, currentEnabled: boolean) => {
    updatePreference({ category: categoryId, channel: channelId, enabled: !currentEnabled });
  };

  const getPrefState = (categoryId: string, channelId: string) => {
    const pref = prefs.find((p: any) => p.category === categoryId && p.channel === channelId);
    return pref ? pref.enabled : true; // Default to true if no preference record exists yet
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Communication Preferences</h1>
        <p className="text-muted mt-1">Manage how and where you receive notifications</p>
      </div>

      <div className="bg-surface rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-background border-b border-border">
                <th className="p-4 font-semibold text-foreground/80">Category</th>
                {channels.map(channel => (
                  <th key={channel.id} className="p-4 text-center font-semibold text-foreground/80">
                    <div className="flex items-center justify-center gap-2">
                      {channel.icon}
                      {channel.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-background/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-muted">
                        {cat.icon}
                      </div>
                      <div>
                        <p className="font-medium">{cat.name}</p>
                        <p className="text-sm text-muted mt-0.5">{cat.desc}</p>
                        {cat.locked && (
                          <span className="inline-block mt-2 text-[10px] uppercase font-bold tracking-wider text-danger bg-danger/10 px-2 py-0.5 rounded">
                            Required
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  {channels.map((channel) => {
                    const isEnabled = cat.locked ? true : getPrefState(cat.id, channel.id);
                    return (
                      <td key={channel.id} className="p-4 text-center align-middle">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={isEnabled}
                            disabled={cat.locked}
                            onChange={() => handleToggle(cat.id, channel.id, isEnabled)}
                          />
                          <div className={`w-11 h-6 rounded-full peer 
                            ${isEnabled ? 'bg-accent' : 'bg-border'}
                            ${cat.locked ? 'opacity-50 cursor-not-allowed' : ''}
                            after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                            after:bg-white after:border-gray-300 after:border after:rounded-full 
                            after:h-5 after:w-5 after:transition-all
                            peer-checked:after:translate-x-full peer-checked:after:border-white
                          `}></div>
                        </label>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
