import { createContext, useContext, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore, type AuthUser } from '../store/authStore';
import { authService } from '../services/authService';
import { cartService } from '../services/cartService';
import { wishlistService } from '../services/wishlistService';
import { CART_QUERY_KEY } from '../hooks/useCart';
import { WISHLIST_QUERY_KEY } from '../hooks/useWishlist';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const {
    user, isAuthenticated, isLoading, isInitialized,
    setAccessToken, setUser, clearAuth, setInitialized
  } = useAuthStore();

  const qc = useQueryClient();

  useEffect(() => {
    authService.initSession();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(async (email: string, password: string) => {
    const response = await authService.login(email, password);
    setAccessToken(response.accessToken);
    setUser(response.user);
    setInitialized();

    // Merge guest cart into customer cart after login
    try {
      const merged = await cartService.mergeCart();
      qc.setQueryData(CART_QUERY_KEY, merged);
    } catch {
      // Non-critical — cart still usable even if merge fails
      qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
    }

    // Merge guest wishlist into customer wishlist after login
    try {
      const guestWishlistStr = localStorage.getItem('tech_planet_guest_wishlist');
      if (guestWishlistStr) {
        const guestWishlist = JSON.parse(guestWishlistStr) as string[];
        if (guestWishlist.length > 0) {
          const mergedWishlist = await wishlistService.mergeWishlist(guestWishlist);
          qc.setQueryData(WISHLIST_QUERY_KEY, mergedWishlist);
          localStorage.removeItem('tech_planet_guest_wishlist');
        }
      }
    } catch {
      qc.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
    }
    
    return response.user;
  }, [setAccessToken, setUser, setInitialized, qc]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Best-effort
    }
    clearAuth();
    qc.setQueryData(CART_QUERY_KEY, undefined);
    qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
    qc.removeQueries({ queryKey: WISHLIST_QUERY_KEY });
  }, [clearAuth, qc]);


  const updateUser = useCallback((data: Partial<AuthUser>) => {
    if (user) {
      setUser({ ...user, ...data });
    }
  }, [user, setUser]);

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated, isLoading, isInitialized,
      login, logout, updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
