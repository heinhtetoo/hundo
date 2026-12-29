import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import Navbar from './Navbar.jsx';
import MobileTabBar from './MobileTabBar.jsx';
import { SiteCredit } from './SiteCredit.jsx';

export function AppLayout() {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col pb-[72px] md:pb-0">
      {isAuthenticated && <Navbar />}
      <main className="flex-1">
        <ErrorBoundary resetKey={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      {isAuthenticated && <SiteCredit />}
      {isAuthenticated && <MobileTabBar />}
    </div>
  );
}
