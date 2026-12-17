import { User, LogOut, Heart, Package, MapPin, Settings } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../auth/AuthContext";
import { cn } from "../../../lib/utils";

export function AccountDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    navigate("/");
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
        aria-label={isAuthenticated && user ? `Account (${user.firstName})` : "Account"}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        title={isAuthenticated && user ? `Hi, ${user.firstName}` : "Account"}
      >
        <User className="h-5 w-5" />
        {isAuthenticated && user && (
          <span
            className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white"
            aria-hidden="true"
          />
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2"
        >
          {isAuthenticated && user ? (
            <>
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900">
                  Hi, {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
              <ul className="py-1.5">
                <li>
                  <Link
                    to="/account"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1E3A8A] transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    <Settings className="w-4 h-4 text-slate-400" /> My Account
                  </Link>
                </li>
                <li>
                  <Link
                    to="/account/orders"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1E3A8A] transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    <Package className="w-4 h-4 text-slate-400" /> Orders
                  </Link>
                </li>
                <li>
                  <Link
                    to="/wishlist"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1E3A8A] transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    <Heart className="w-4 h-4 text-slate-400" /> Wishlist
                  </Link>
                </li>
                <li>
                  <Link
                    to="/account/addresses"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1E3A8A] transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    <MapPin className="w-4 h-4 text-slate-400" /> Addresses
                  </Link>
                </li>
              </ul>
              <div className="border-t border-slate-100 pt-1.5">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-2 w-full text-left text-sm text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </>
          ) : (
            <div className="px-4 py-3">
              <p className="text-sm font-medium text-slate-800 mb-3">
                Sign in for the best experience
              </p>
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block w-full bg-[#0B1E3B] text-white text-center py-2 rounded-lg font-medium text-sm hover:bg-[#1E3A8A] transition-colors mb-2"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="block w-full bg-white border border-slate-200 text-slate-800 text-center py-2 rounded-lg font-medium text-sm hover:bg-slate-50 transition-colors"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
