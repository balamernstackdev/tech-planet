import { useState } from "react";
import { MainHeader } from "./MainHeader";
import { MobileNavigation } from "./MobileNavigation";
import { MobileMenuDrawer } from "./MobileMenuDrawer";
import { CartDrawer } from "../../cart/CartDrawer";
import { useCart } from "../../../store/CartContext";
import { useWishlist } from "../../../store/WishlistContext";

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { cartCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const wishlistCount = wishlistItems.length;

  return (
    <header className="sticky top-0 z-50 w-full bg-white flex flex-col">
      <MainHeader
        wishlistCount={wishlistCount}
        cartCount={cartCount}
        onCartOpen={() => setIsCartOpen(true)}
      />

      <MobileNavigation
        onMenuClick={() => setIsMobileMenuOpen(true)}
        onCartOpen={() => setIsCartOpen(true)}
        cartCount={cartCount}
      />

      <MobileMenuDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        wishlistCount={wishlistCount}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </header>
  );
}
