import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, Folders, Tag, Image as ImageIcon,
  ShoppingCart, Users, Ticket,
  Boxes, Warehouse, ArrowLeftRight, Inbox,
  Truck, Undo2, Banknote,
  Megaphone, Percent,
  MessageSquare, UserCircle,
  Activity, TrendingUp, BarChart3, PieChart, LineChart,
  FileText, Settings, Store, X, ChevronLeft, ChevronRight
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: any;
}

interface NavGroup {
  label?: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    items: [
      { name: 'Dashboard', href: '/admin', icon: LayoutDashboard }
    ]
  },
  {
    label: 'Catalog',
    items: [
      { name: 'Products', href: '/admin/products', icon: Package },
      { name: 'Categories', href: '/admin/categories', icon: Folders },
      { name: 'Brands', href: '/admin/brands', icon: Tag },
      { name: 'Banners', href: '/admin/banners', icon: ImageIcon },
    ]
  },
  {
    label: 'Sales',
    items: [
      { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
      { name: 'Customers', href: '/admin/customers', icon: Users },
      { name: 'Coupons', href: '/admin/coupons', icon: Ticket },
    ]
  },
  {
    label: 'Inventory',
    items: [
      { name: 'Inventory', href: '/admin/inventory', icon: Boxes },
      { name: 'Warehouses', href: '/admin/warehouses', icon: Warehouse },
      { name: 'Transfers', href: '/admin/inventory/transfers', icon: ArrowLeftRight },
      { name: 'Receiving', href: '/admin/inventory/receiving', icon: Inbox },
    ]
  },
  {
    label: 'Fulfillment',
    items: [
      { name: 'Shipping', href: '/admin/shipping', icon: Truck },
      { name: 'Shipments', href: '/admin/fulfillment', icon: Package },
      { name: 'Returns', href: '/admin/returns', icon: Undo2 },
      { name: 'Refunds', href: '/admin/refunds', icon: Banknote },
    ]
  },
  {
    label: 'Marketing',
    items: [
      { name: 'Campaigns', href: '/admin/marketing/campaigns', icon: Megaphone },
      { name: 'Promotions', href: '/admin/marketing/promotions', icon: Percent },
    ]
  },
  {
    label: 'Support',
    items: [
      { name: 'Tickets', href: '/admin/support', icon: MessageSquare },
      { name: 'Customers', href: '/admin/support/customers', icon: UserCircle },
    ]
  },
  {
    label: 'Analytics',
    items: [
      { name: 'Overview', href: '/admin/analytics', icon: Activity },
      { name: 'Sales', href: '/admin/analytics/sales', icon: TrendingUp },
      { name: 'Products', href: '/admin/analytics/products', icon: BarChart3 },
      { name: 'Customers', href: '/admin/analytics/customers', icon: PieChart },
      { name: 'Inventory', href: '/admin/analytics/inventory', icon: LineChart },
    ]
  },
  {
    items: [
      { name: 'Reports', href: '/admin/reports', icon: FileText },
      { name: 'Settings', href: '/admin/settings', icon: Settings },
    ]
  }
];

interface AdminSidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

export function AdminSidebar({ isOpen, isCollapsed, onClose, onToggleCollapse }: AdminSidebarProps) {
  const location = useLocation();

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-50 bg-[#1C2434] text-[#DEE4EE] border-r border-[#2a3447] transform transition-all duration-300 ease-in-out flex flex-col
      lg:relative lg:translate-x-0
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      ${isCollapsed ? 'w-20' : 'w-64'}
    `}>
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#2a3447] flex-shrink-0">
        <Link to="/admin" className={`flex items-center gap-2 ${isCollapsed ? 'mx-auto' : ''}`} onClick={onClose}>
          <Store className="h-6 w-6 text-blue-500 flex-shrink-0" />
          {!isCollapsed && <span className="font-black text-xl tracking-tight text-white">TECH<span className="text-blue-500">.admin</span></span>}
        </Link>
        <button className="lg:hidden text-[#8A99AF] hover:text-white" onClick={onClose}>
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        {navGroups.map((group, idx) => (
          <div key={idx} className="mb-6">
            {!isCollapsed && group.label && (
              <h3 className="px-6 text-xs font-bold uppercase tracking-wider text-[#8A99AF] mb-2">
                {group.label}
              </h3>
            )}
            <nav className="space-y-1 px-3">
              {group.items.map(item => {
                const isActive = location.pathname === item.href || 
                               (item.href !== '/admin' && location.pathname.startsWith(item.href));
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={onClose}
                    title={isCollapsed ? item.name : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive 
                        ? 'bg-[#333A48] text-white' 
                        : 'text-[#DEE4EE] hover:bg-[#333A48] hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <Icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-blue-500' : 'text-[#8A99AF]'}`} />
                    {!isCollapsed && <span>{item.name}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="hidden lg:flex items-center justify-end p-4 border-t border-[#2a3447]">
        <button 
          onClick={onToggleCollapse}
          className="p-1.5 rounded-md hover:bg-[#333A48] text-[#8A99AF] hover:text-white transition-colors"
        >
          {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>
    </aside>
  );
}
