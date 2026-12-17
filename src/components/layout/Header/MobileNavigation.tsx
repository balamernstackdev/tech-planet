import { useRef } from "react";
import { Menu, Search as SearchIcon, ShoppingCart } from "lucide-react";
import { HeaderLogo } from "./HeaderLogo";
import { SearchBar, type SearchBarHandle } from "./SearchBar";

interface MobileNavigationProps {
  onMenuClick: () => void;
  onCartOpen: () => void;
  cartCount: number;
}

export function MobileNavigation({
  onMenuClick,
  onCartOpen,
  cartCount,
}: MobileNavigationProps) {
  const searchBarRef = useRef<SearchBarHandle>(null);

  const handleSearchIconClick = () => {
    searchBarRef.current?.focus();
  };

  return (
    <div className="md:hidden flex flex-col bg-white w-full border-b border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
      {/* Row 1: Hamburger, Logo, Search Icon, Cart Icon */}
      <div className="flex items-center justify-between h-14 px-3 sm:px-4 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex items-center justify-center w-10 h-10 -ml-1 rounded-lg text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <HeaderLogo size="mobile" />
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleSearchIconClick}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Focus search"
          >
            <SearchIcon className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onCartOpen}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={cartCount > 0 ? `Shopping cart, ${cartCount} items` : "Shopping cart"}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 flex min-w-[18px] h-[18px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white leading-none">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Full-width Search Bar */}
      <div className="px-3 sm:px-4 pb-3">
        <SearchBar ref={searchBarRef} />
      </div>
    </div>
  );
}
