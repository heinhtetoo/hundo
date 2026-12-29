import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading, isUnreachable, hasSignedOut } =
    useAuth();
  const location = useLocation();

  if (isLoading || isUnreachable) return null;
  if (!isAuthenticated) {
    // After signing out on purpose, the next person starts at the backlog.
    const state = hasSignedOut ? null : { from: location };
    return <Navigate to="/login" replace state={state} />;
  }
  return children;
}
