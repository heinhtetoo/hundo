import { useAuth } from '../context/AuthContext.jsx';
import { AppLayout } from './AppLayout.jsx';
import PublicLayout from './PublicLayout.jsx';
import { SlowStart } from './SlowStart.jsx';

// For addresses that belong to nobody: the frame depends on who is looking.
export function AnyLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <SlowStart />;
  return isAuthenticated ? <AppLayout /> : <PublicLayout />;
}
