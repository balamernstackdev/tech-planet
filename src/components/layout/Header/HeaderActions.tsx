import { Link } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import { AccountDropdown } from "./AccountDropdown";
import { NotificationBell } from "./NotificationBell";

interface HeaderActionsProps {
  wishlistCount: number;
  cartCount: number;
  onCartOpen: () => void;
}

export function HeaderActions({
  wishlistCount,
  cartCount,
  onCartOpen,
}: HeaderActionsProps) {
  return (
    <div className="flex items-center gap-1 xl:gap-1.5 shrink-0">
      <AccountDropdown />
      <NotificationBell />

      <Link
        to="/wishlist"
        aria-label={wishlistCount > 0 ? `Wishlist, ${wishlistCount} items` : "Wishlist"}
        title="Wishlist"
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-100 transition-colors"
      >
        <Heart className="h-5 w-5" />
        {wishlistCount > 0 && (
          <span className="absolute top-1 right-1 flex min-w-[18px] h-[18px] px-1 items-center justify-center rounded-full bg-[#1E3A8A] text-[10px] font-bold text-white leading-none">
            {wishlistCount > 99 ? "99+" : wishlistCount}
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={onCartOpen}
        aria-label={cartCount > 0 ? `Shopping cart, ${cartCount} items` : "Shopping cart"}
        title="Cart"
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-100 transition-colors cursor-pointer"
      >
        <ShoppingCart className="h-5 w-5" />
        {cartCount > 0 && (
          <span className="absolute top-1 right-1 flex min-w-[18px] h-[18px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white leading-none">
            {cartCount > 99 ? "99+" : cartCount}
          </span>
        )}
      </button>
    </div>
  );
}
