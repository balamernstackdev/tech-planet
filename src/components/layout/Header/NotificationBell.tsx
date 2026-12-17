import { useState, useRef, useEffect } from "react";
import { Bell } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../auth/AuthContext";
import { useCustomerNotifications, useMarkNotificationRead } from "../../../hooks/useNotifications";
import { cn } from "../../../lib/utils";

export function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: notifData, isLoading } = useCustomerNotifications({ limit: 5 });
  const { mutate: markRead } = useMarkNotificationRead();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (!user) return null;

  const unreadCount = notifData?.unreadCount || 0;
  const notifications = notifData?.notifications || [];

  const handleNotificationClick = (notif: {
    id: string;
    status: string;
    category?: string;
  }) => {
    if (notif.status === "UNREAD") {
      markRead(notif.id);
    }
    setIsOpen(false);

    if (
      notif.category === "ORDER" ||
      notif.category === "SHIPPING" ||
      notif.category === "PAYMENT"
    ) {
      navigate("/account/orders");
    } else if (notif.category === "REVIEW") {
      navigate("/account/reviews");
    } else {
      navigate("/account/notifications");
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "relative inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-100 transition-colors cursor-pointer",
          isOpen && "bg-slate-100 text-[#1E3A8A]"
        )}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        title="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex min-w-[18px] h-[18px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white leading-none">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden z-50">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-sm text-slate-900">Recent Notifications</h3>
            {unreadCount > 0 && (
              <span className="text-xs bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full font-medium">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="max-h-[300px] overflow-y-auto">
            {isLoading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading...</div>
            ) : notifications.length > 0 ? (
              <div className="flex flex-col">
                {notifications.map((notif: {
                  id: string;
                  status: string;
                  title: string;
                  message: string;
                  createdAt: string;
                  category?: string;
                }) => (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => handleNotificationClick(notif)}
                    className={cn(
                      "p-4 text-left border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors flex gap-3",
                      notif.status === "UNREAD" && "bg-blue-50/40"
                    )}
                  >
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium truncate",
                          notif.status === "UNREAD" ? "text-slate-900" : "text-slate-700"
                        )}
                      >
                        {notif.title}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {notif.message}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium">
                        {new Date(notif.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {notif.status === "UNREAD" && (
                      <div className="w-2 h-2 rounded-full bg-[#1E3A8A] mt-1.5 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-slate-500">
                <p>No recent notifications</p>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-slate-100 bg-slate-50/60">
            <Link
              to="/account/notifications"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center text-sm font-medium text-[#1E3A8A] hover:text-[#0B1E3B] transition-colors"
            >
              View All Notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
