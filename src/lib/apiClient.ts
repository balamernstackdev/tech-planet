import axios, { AxiosError } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/authStore';

const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL || 'https://api-tech-planet.onrender.com/api/v1';
const baseURL = rawBaseUrl.replace(/\/+$/, '');

// Paths that must never trigger a refresh loop
const NO_REFRESH_URLS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  withCredentials: true, // Send refresh token cookie on every request
  headers: { 'Content-Type': 'application/json' },
});

// ─── Refresh queue ──────────────────────────────────────────────────────────
// Prevents concurrent 401s from triggering multiple refresh requests
let isRefreshing = false;
let refreshQueue: Array<{ resolve: (token: string) => void; reject: (err: any) => void }> = [];

function processQueue(error: any, token: string | null) {
  refreshQueue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve(token!)));
  refreshQueue = [];
}

// ─── Request interceptor ────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor ───────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    const isNoRefreshRoute = NO_REFRESH_URLS.some(path =>
      originalRequest?.url?.includes(path)
    );

    if (error.response?.status === 401 && !originalRequest._retry && !isNoRefreshRoute) {
      if (isRefreshing) {
        // Queue this request and wait for the in-flight refresh
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers['Authorization'] = `Bearer ${token}`;
          return apiClient(originalRequest);
        }).catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(
          `${baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const newToken: string = data.data.accessToken;
        useAuthStore.getState().setAccessToken(newToken);
        processQueue(null, newToken);

        originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().clearAuth();
        // Only redirect to login if user is on a protected page
        const publicPaths = ['/', '/products', '/product/', '/category/', '/brands', '/login', '/register'];
        const isPublic = publicPaths.some(p => window.location.pathname.startsWith(p));
        if (!isPublic) {
          window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Normalize error response
    const normalizedError: any = {
      success: false,
      message: 'An unexpected error occurred',
      status: error.response?.status,
    };

    if (error.response?.data) {
      const d = error.response.data as any;
      normalizedError.message = d.message || normalizedError.message;
      normalizedError.errors = d.errors || [];
    } else if (error.message === 'Network Error') {
      normalizedError.message = 'Network Error';
      normalizedError.status = undefined;
    }

    return Promise.reject(normalizedError);
  }
);

export default apiClient;
