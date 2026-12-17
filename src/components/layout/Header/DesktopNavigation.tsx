import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { MegaMenu } from "./MegaMenu";
import { cn } from "../../../lib/utils";
import {
  PRIMARY_CATEGORY_LINKS,
  STATIC_NAV_LINKS,
  useMegaMenuData,
} from "./headerConfig";

interface DesktopNavigationProps {
  className?: string;
  compact?: boolean;
}

export function DesktopNavigation({ className, compact = false }: DesktopNavigationProps) {
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const openedByHoverAtRef = useRef<number>(0);
  const location = useLocation();
  const { data: megaMenuCategories = [], isLoading: isMegaMenuLoading } = useMegaMenuData();

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const clearCloseTimer = () => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearCloseTimer();
    if (!showMegaMenu) {
      openedByHoverAtRef.current = Date.now();
    }
    setShowMegaMenu(true);
  };

  const handleMouseLeave = () => {
    clearCloseTimer();
    closeTimeoutRef.current = window.setTimeout(() => {
      setShowMegaMenu(false);
    }, 140);
  };

  useEffect(() => {
    setShowMegaMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowMegaMenu(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setShowMegaMenu(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      clearCloseTimer();
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navItems = [...PRIMARY_CATEGORY_LINKS, ...STATIC_NAV_LINKS];

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      className={cn(
        "flex items-center",
        compact
          ? "gap-3 lg:gap-5"
          : "gap-2.5 xl:gap-4 2xl:gap-5",
        className
      )}
    >
      {/* Categories Dropdown Trigger */}
      <div
        className="static"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button
          type="button"
          onClick={() => {
            if (showMegaMenu && Date.now() - openedByHoverAtRef.current < 350) {
              return;
            }
            setShowMegaMenu((prev) => !prev);
          }}
          aria-expanded={showMegaMenu}
          aria-haspopup="menu"
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[14px] 2xl:text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer",
            showMegaMenu
              ? "bg-[#0B1E3B] text-white"
              : "bg-slate-100/90 text-[#0B1E3B] hover:bg-[#0B1E3B] hover:text-white"
          )}
        >
          <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Categories</span>
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 shrink-0 transition-transform duration-200",
              showMegaMenu && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>

        {showMegaMenu && (
          <MegaMenu
            onClose={() => setShowMegaMenu(false)}
            categories={megaMenuCategories}
            isLoading={isMegaMenuLoading}
          />
        )}
      </div>

      {/* Category & Store Links */}
      {navItems.map((item) => {
        const active = isActive(item.path);
        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative inline-flex items-center gap-1.5 py-2 text-[14px] 2xl:text-[15px] font-medium whitespace-nowrap transition-colors",
              active
                ? "text-[#1E3A8A] font-semibold"
                : "text-slate-700 hover:text-[#1E3A8A]"
            )}
          >
            <span>{item.name}</span>
            {item.badge && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold uppercase leading-none tracking-wide bg-rose-600 text-white">
                {item.badge}
              </span>
            )}
            {active && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1E3A8A] rounded-full"
                aria-hidden="true"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
