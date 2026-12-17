import {
  X,
  ChevronDown,
  Package,
  Heart,
  User,
  LogIn,
  Home as HomeIcon,
  Tag,
  Award,
  LayoutGrid,
  Laptop,
  Monitor,
  Keyboard,
  Mouse,
  Headphones,
  HardDrive,
  Wifi,
  Briefcase,
  Cpu,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "../../../lib/utils";
import { useAuth } from "../../../auth/AuthContext";
import { HeaderLogo } from "./HeaderLogo";
import { useMegaMenuData } from "./headerConfig";
import { resolveAssetUrl } from "../../../utils/assetUrl";

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistCount?: number;
}

const MOBILE_CATEGORY_ICONS: Record<string, LucideIcon> = {
  laptops: Laptop,
  monitors: Monitor,
  keyboards: Keyboard,
  mice: Mouse,
  headsets: Headphones,
  storage: HardDrive,
  networking: Wifi,
  "laptop-bags": Briefcase,
  accessories: Cpu,
};

export function MobileMenuDrawer({
  isOpen,
  onClose,
  wishlistCount = 0,
}: MobileMenuDrawerProps) {
  const [categoriesOpen, setCategoriesOpen] = useState(true);
  const [expandedCatId, setExpandedCatId] = useState<string | null>(null);
  const [hiddenLogos, setHiddenLogos] = useState<Record<string, boolean>>({});
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const { data: megaCategories = [] } = useMegaMenuData();

  const isActive = (path: string) =>
    location.pathname === path ||
    (path !== "/" && location.pathname.startsWith(`${path}/`));

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const displayCategories = megaCategories.slice(0, 8);

  return (
    <div
      className="fixed inset-0 z-50 flex md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative w-[88%] max-w-[360px] h-full bg-white flex flex-col shadow-2xl overflow-x-hidden">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200 shrink-0">
          <HeaderLogo size="mobile" onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-10 h-10 -mr-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation Content */}
        <div className="flex-1 overflow-y-auto py-3 px-3">
          <nav aria-label="Mobile menu links" className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-[15px] font-medium rounded-lg transition-colors",
                location.pathname === "/"
                  ? "bg-blue-50 text-[#1D4ED8] font-semibold"
                  : "text-slate-800 hover:bg-slate-100"
              )}
            >
              <HomeIcon className="w-4 h-4 shrink-0" />
              <span>Home</span>
            </Link>

            {/* Dynamic Categories Accordion */}
            <div>
              <button
                type="button"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                aria-expanded={categoriesOpen}
                aria-controls="mobile-categories-accordion"
                className="w-full flex items-center justify-between px-3 py-2.5 text-[15px] font-semibold text-[#0B1E3B] rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <LayoutGrid className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
                  <span>Categories</span>
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-slate-500 transition-transform duration-200",
                    categoriesOpen && "rotate-180"
                  )}
                />
              </button>

              {categoriesOpen && (
                <div
                  id="mobile-categories-accordion"
                  className="mt-1 space-y-1 pl-2"
                >
                  {displayCategories.map((cat) => {
                    const Icon = MOBILE_CATEGORY_ICONS[cat.slug] || Cpu;
                    const isExpanded = expandedCatId === cat.id;
                    const hasDetails =
                      (cat.children && cat.children.length > 0) ||
                      (cat.brands && cat.brands.length > 0);

                    return (
                      <div
                        key={cat.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/50 overflow-hidden"
                      >
                        <div className="flex items-center justify-between">
                          <Link
                            to={`/category/${cat.slug}`}
                            onClick={onClose}
                            className={cn(
                              "flex-1 flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-colors min-w-0",
                              isExpanded || isActive(`/category/${cat.slug}`)
                                ? "text-[#1D4ED8] font-semibold"
                                : "text-[#0B1E3B]"
                            )}
                          >
                            <Icon className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
                            <span className="truncate">{cat.name}</span>
                          </Link>

                          {hasDetails && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCatId((prev) =>
                                  prev === cat.id ? null : cat.id
                                )
                              }
                              aria-expanded={isExpanded}
                              aria-label={`Toggle ${cat.name} subcategories and brands`}
                              className="p-2.5 text-slate-500 hover:text-[#1D4ED8] cursor-pointer"
                            >
                              <ChevronDown
                                className={cn(
                                  "w-4 h-4 transition-transform duration-200",
                                  isExpanded && "rotate-180 text-[#1D4ED8]"
                                )}
                              />
                            </button>
                          )}
                        </div>

                        {/* Expanded Subcategories & Compact Brand Pills */}
                        {isExpanded && hasDetails && (
                          <div className="px-3 pb-3 pt-1 border-t border-slate-100 bg-white space-y-3">
                            {cat.children && cat.children.length > 0 && (
                              <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1.5">
                                  Shop by Use
                                </p>
                                <div className="flex flex-col space-y-0.5">
                                  {cat.children.map((sub) => (
                                    <Link
                                      key={sub.id}
                                      to={`/category/${sub.slug}`}
                                      onClick={onClose}
                                      className="px-2 py-1.5 text-xs font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-blue-50/60 rounded-md transition-colors"
                                    >
                                      {sub.name}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            )}

                            {cat.brands && cat.brands.length > 0 && (
                              <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1.5">
                                  Shop by Brand
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {cat.brands.slice(0, 6).map((brand) => {
                                    const showLogo =
                                      Boolean(brand.logo) && !hiddenLogos[brand.id];
                                    return (
                                      <Link
                                        key={brand.id}
                                        to={`/products?brand=${brand.slug}`}
                                        onClick={onClose}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:border-[#1D4ED8]/40 hover:bg-blue-50 text-xs font-medium text-[#0B1E3B] transition-colors"
                                      >
                                        {showLogo && (
                                          <img
                                            src={resolveAssetUrl(brand.logo!)}
                                            alt=""
                                            className="w-4 h-4 object-contain shrink-0"
                                            onError={() =>
                                              setHiddenLogos((prev) => ({
                                                ...prev,
                                                [brand.id]: true,
                                              }))
                                            }
                                          />
                                        )}
                                        <span>{brand.name}</span>
                                      </Link>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            <Link
                              to={`/category/${cat.slug}`}
                              onClick={onClose}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] pt-1"
                            >
                              <span>Shop all {cat.name}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <Link
                    to="/products"
                    onClick={onClose}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>View All Categories</span>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/deals"
              onClick={onClose}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 text-[15px] font-medium rounded-lg transition-colors",
                isActive("/deals")
                  ? "bg-blue-50 text-[#1D4ED8] font-semibold"
                  : "text-slate-800 hover:bg-slate-100"
              )}
            >
              <span className="flex items-center gap-3">
                <Tag className="w-4 h-4 shrink-0 text-rose-600" />
                <span>Deals</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-rose-600 text-white">
                Hot
              </span>
            </Link>

            <Link
              to="/brands"
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-[15px] font-medium rounded-lg transition-colors",
                isActive("/brands")
                  ? "bg-blue-50 text-[#1D4ED8] font-semibold"
                  : "text-slate-800 hover:bg-slate-100"
              )}
            >
              <Award className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
              <span>Brands</span>
            </Link>
          </nav>

          {/* Account & Utility Links */}
          <div className="mt-5 pt-4 border-t border-slate-200 space-y-1">
            <Link
              to="/wishlist"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-slate-100 rounded-lg transition-colors"
            >
              <span className="flex items-center gap-3">
                <Heart className="w-4 h-4" />
                <span>Wishlist</span>
              </span>
              {wishlistCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#1D4ED8] text-white text-[11px] font-bold">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {isAuthenticated && user ? (
              <>
                <Link
                  to="/account"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>My Account ({user.firstName})</span>
                </Link>
                <Link
                  to="/account/orders"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Package className="w-4 h-4" />
                  <span>My Orders</span>
                </Link>
              </>
            ) : (
              <Link
                to="/login"
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-white bg-[#0B1E3B] hover:bg-[#1D4ED8] rounded-lg transition-colors mt-2 justify-center"
              >
                <LogIn className="w-4 h-4" />
                <span>Login / Register</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
