import apiClient from '../lib/apiClient';
import { useAuthStore, type AuthUser } from '../store/authStore';
import type { ApiResponse } from '../types/api';

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', { email, password });
    return data.data;
  },

  register: async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },

  me: async (): Promise<AuthUser> => {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>('/auth/me');
    return data.data;
  },

  refresh: async (): Promise<string> => {
    const { data } = await apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh');
    return data.data.accessToken;
  },

  logout: async () => {
    await apiClient.post('/auth/logout');
  },

  forgotPassword: async (email: string) => {
    const { data } = await apiClient.post('/auth/forgot-password', { email });
    return data;
  },

  resetPassword: async (token: string, password: string) => {
    const { data } = await apiClient.post('/auth/reset-password', { token, password });
    return data;
  },

  verifyEmail: async (token: string) => {
    const { data } = await apiClient.post('/auth/verify-email', { token });
    return data;
  },

  resendVerification: async () => {
    const { data } = await apiClient.post('/auth/resend-verification');
    return data;
  },

  // Initialize session on app boot:
  // Attempt to use the refresh cookie to get an access token, then fetch /me
  initSession: async (): Promise<AuthUser | null> => {
    const store = useAuthStore.getState();
    try {
      const token = await authService.refresh();
      store.setAccessToken(token);
      const user = await authService.me();
      store.setUser(user);
      return user;
    } catch {
      store.clearAuth();
      return null;
    } finally {
      store.setInitialized();
    }
  }
};
