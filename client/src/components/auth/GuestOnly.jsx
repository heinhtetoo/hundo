import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

// Signed-in people skip these pages. Signing in ends here too, and leads to
// the page that asked for it.
export function GuestOnly({ children }) {
  const { isAuthenticated, isProbablySignedIn } = useAuth();
  const { state } = useLocation();

  if (isAuthenticated) {
    const { pathname = '/backlog', search, hash } = state?.from ?? {};
    return <Navigate to={{ pathname, search, hash }} replace />;
  }
  if (isProbablySignedIn) return null;
  return children;
}
