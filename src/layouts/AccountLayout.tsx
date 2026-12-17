import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { User, Package, MapPin, Heart, LogOut, Menu, X, Award, MessageSquare, RotateCcw, Settings } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

export function AccountLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/account', icon: <User className="w-5 h-5" />, end: true },
    { name: 'Orders', path: '/account/orders', icon: <Package className="w-5 h-5" /> },
    { name: 'Wishlist', path: '/account/wishlist', icon: <Heart className="w-5 h-5" /> },
    { name: 'Addresses', path: '/account/addresses', icon: <MapPin className="w-5 h-5" /> },
    { name: 'Rewards', path: '/account/rewards', icon: <Award className="w-5 h-5" /> },
    { name: 'Returns & Refunds', path: '/account/returns', icon: <RotateCcw className="w-5 h-5" /> },
    { name: 'Support', path: '/account/support', icon: <MessageSquare className="w-5 h-5" /> },
    { name: 'Profile', path: '/account/profile', icon: <User className="w-5 h-5" /> },
    { name: 'Settings', path: '/account/security', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 lg:py-12 min-h-[70vh]">
      <div className="flex items-center justify-between lg:hidden mb-6">
        <h1 className="text-2xl font-bold text-foreground">Hi, {user?.firstName}</h1>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 border border-border rounded-md text-foreground flex items-center gap-2"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          <span className="text-sm font-medium">Menu</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside className={`lg:w-64 flex-shrink-0 ${isMobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-secondary/10 border border-border rounded-xl p-4 sticky top-24">
            <div className="mb-6 px-4">
              <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">My Account</h2>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-accent text-white font-bold text-lg rounded-full flex items-center justify-center">
                  {user?.firstName?.substring(0, 2).toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-foreground truncate">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
              </div>
            </div>

            <nav className="flex flex-col gap-1">
              {menuItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.end}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => 
                    `flex items-center gap-3 px-4 py-2.5 rounded-md font-medium transition-colors ${
                      isActive 
                        ? 'bg-accent/10 text-accent' 
                        : 'text-foreground hover:bg-secondary/50 hover:text-accent'
                    }`
                  }
                >
                  {item.icon}
                  {item.name}
                </NavLink>
              ))}
              
              <div className="my-2 border-t border-border"></div>
              
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-2.5 rounded-md font-medium text-danger hover:bg-danger/10 transition-colors w-full text-left"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
