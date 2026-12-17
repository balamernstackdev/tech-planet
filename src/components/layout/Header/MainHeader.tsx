import { HeaderLogo } from "./HeaderLogo";
import { DesktopNavigation } from "./DesktopNavigation";
import { SearchBar } from "./SearchBar";
import { HeaderActions } from "./HeaderActions";

interface MainHeaderProps {
  wishlistCount: number;
  cartCount: number;
  onCartOpen: () => void;
}

export function MainHeader({
  wishlistCount,
  cartCount,
  onCartOpen,
}: MainHeaderProps) {
  return (
    <div className="hidden md:block w-full bg-white border-b border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.06)] relative">
      {/* Desktop Single-Line Layout (1200px+) */}
      <div className="hidden min-[1200px]:flex max-w-[1400px] mx-auto px-4 md:px-8 h-[72px] items-center gap-3 xl:gap-5 2xl:gap-6">
        <HeaderLogo />

        <DesktopNavigation className="shrink-0" />

        <div className="flex-1 min-w-[170px] xl:min-w-[220px] max-w-[380px] ml-auto">
          <SearchBar />
        </div>

        <HeaderActions
          wishlistCount={wishlistCount}
          cartCount={cartCount}
          onCartOpen={onCartOpen}
        />
      </div>

      {/* Tablet Two-Row Compact Layout (768px - 1199px) */}
      <div className="min-[1200px]:hidden">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <HeaderLogo />

          <div className="flex-1 max-w-xl">
            <SearchBar />
          </div>

          <HeaderActions
            wishlistCount={wishlistCount}
            cartCount={cartCount}
            onCartOpen={onCartOpen}
          />
        </div>

        <div className="border-t border-slate-100 bg-white">
          <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-12 flex items-center justify-between">
            <DesktopNavigation compact className="w-full justify-between" />
          </div>
        </div>
      </div>
    </div>
  );
}
