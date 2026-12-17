import { create } from 'zustand';

export interface AuthUser {
  id: string;
  userCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
  permissions: string[];
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;       // true during session restoration at app start
  isInitialized: boolean;  // true once session check is complete

  setAccessToken: (token: string | null) => void;
  setUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
  setInitialized: () => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,
  isInitialized: false,

  setAccessToken: (token) => set({ accessToken: token }),

  setUser: (user) => set({
    user,
    isAuthenticated: !!user,
  }),

  setLoading: (loading) => set({ isLoading: loading }),

  setInitialized: () => set({ isLoading: false, isInitialized: true }),

  clearAuth: () => set({
    user: null,
    accessToken: null,
    isAuthenticated: false,
  }),
}));
