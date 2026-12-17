import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF'];

interface ProtectedRouteProps {
  requiredRole?: string[];
}

/**
 * Guards customer-only routes (/account/*).
 * - Unauthenticated → login
 * - Admin roles → /admin (they don't belong in /account)
 * - Wrong requiredRole → home
 */
export function ProtectedRoute({ requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, isInitialized, user } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) return null;

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Admin users should never land on customer routes
  if (user && user.role && ADMIN_ROLES.includes(user.role.toUpperCase())) {
    return <Navigate to="/admin" replace />;
  }

  if (requiredRole && user && user.role && !requiredRole.includes(user.role.toUpperCase())) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
