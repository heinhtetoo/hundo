import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import Navbar from './Navbar.jsx';
import MobileTabBar from './MobileTabBar.jsx';
import { ServerDown } from './ServerDown.jsx';
import { SiteCredit } from './SiteCredit.jsx';
import { SlowStart } from './SlowStart.jsx';

export function AppLayout() {
  const { isAuthenticated, isLoading, isUnreachable } = useAuth();
  const { pathname } = useLocation();

  if (isLoading) return <SlowStart />;
  if (isUnreachable) return <ServerDown />;

  return (
    <div className="flex min-h-screen flex-col pb-[72px] md:pb-0">
      {isAuthenticated && <Navbar />}
      <main className="flex flex-1 flex-col">
        <ErrorBoundary resetKey={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      {isAuthenticated && <SiteCredit />}
      {isAuthenticated && <MobileTabBar />}
    </div>
  );
}
