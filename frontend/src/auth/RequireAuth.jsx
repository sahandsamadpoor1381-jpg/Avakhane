import { Navigate, useLocation } from 'react-router';
import { useAuth } from './AuthContext.jsx';

export default function RequireAuth({ children }) {
  const { user, loading, error } = useAuth();
  const location = useLocation();
  if (loading) return <div className="shell state-page" role="status">در حال بررسی حساب...</div>;
  if (error) return <div className="shell state-page" role="alert">{error} لطفاً صفحه را تازه‌سازی کنید.</div>;
  if (!user) return <Navigate to="/login/" replace state={{ from: location.pathname }} />;
  return children;
}
