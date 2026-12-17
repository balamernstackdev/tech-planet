import { Menu, Bell, User, Search, HelpCircle, Settings, Activity } from 'lucide-react';
import { AdminBreadcrumb } from './AdminBreadcrumb';
import { useAuth } from '../../auth/AuthContext';
import { useState } from 'react';

export function AdminHeader({ 
  onMenuClick,
}: { 
  onMenuClick: () => void;
}) {
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-4 lg:px-8 z-30 shadow-sm">
      <div className="flex items-center gap-4">
        <button 
          className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
        </button>
        
        <div className="hidden sm:block">
          <AdminBreadcrumb />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-6">
        {/* Search */}
        <div className="relative hidden md:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-md leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all w-64 focus:w-80"
            placeholder="Search anything..."
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button 
            className="p-2 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 relative transition-colors"
            onClick={() => setIsNotifOpen(!isNotifOpen)}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full ring-2 ring-white"></span>
          </button>
          
          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100 font-bold text-slate-800 text-sm">Notifications</div>
              <div className="max-h-64 overflow-y-auto">
                <div className="px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-slate-50">
                  <p className="text-sm font-medium text-slate-800">🔴 Low stock: Dell XPS</p>
                  <p className="text-xs text-slate-500 mt-0.5">5 min ago</p>
                </div>
                <div className="px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-slate-50">
                  <p className="text-sm font-medium text-slate-800">🟡 Return request received</p>
                  <p className="text-xs text-slate-500 mt-0.5">20 min ago</p>
                </div>
                <div className="px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-slate-50">
                  <p className="text-sm font-medium text-slate-800">🟢 Order shipped</p>
                  <p className="text-xs text-slate-500 mt-0.5">1 hour ago</p>
                </div>
              </div>
              <div className="px-4 py-2 border-t border-slate-100 text-center flex justify-between text-sm">
                <button className="text-slate-500 hover:text-slate-800">Mark as read</button>
                <button className="text-blue-600 hover:text-blue-800 font-medium">View all</button>
              </div>
            </div>
          )}
        </div>

        {/* Help */}
        <button className="p-2 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 hidden sm:block">
          <HelpCircle className="h-5 w-5" />
        </button>

        {/* Profile */}
        <div className="relative">
          <button 
            className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-slate-50 border border-transparent transition-colors"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
          >
            <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              {user?.firstName?.charAt(0) || 'A'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-bold text-slate-800 leading-none">{user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Admin'}</p>
              <p className="text-xs text-slate-500 mt-1">{user?.role?.replace('_', ' ') || 'Super Admin'}</p>
            </div>
          </button>
          
          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
              <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                <User className="h-4 w-4" /> Profile
              </button>
              <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                <Settings className="h-4 w-4" /> Settings
              </button>
              <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                <Activity className="h-4 w-4" /> Activity
              </button>
              <div className="border-t border-slate-100 my-1"></div>
              <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
