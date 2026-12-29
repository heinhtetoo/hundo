import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { START_PAGE } from './CrashPage.jsx';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { SiteCredit } from './SiteCredit.jsx';
import { SlowStart } from './SlowStart.jsx';
import { Logo } from './ui/Logo.jsx';

const TEXT_LINK =
  'flex h-11 items-center font-medium text-content-muted ' +
  'transition-colors hover:text-content';
const OUTLINED =
  'px-3 rounded-[9px] border-[1.5px] border-control font-semibold ' +
  'text-content hover:border-content md:px-4';
const OUTLINED_WHEN_WIDE =
  'lg:px-4 lg:rounded-[9px] lg:border-[1.5px] lg:border-control ' +
  'lg:font-semibold lg:text-content lg:hover:border-content';

function PublicBar({ pathname }) {
  const isLanding = pathname === '/';
  return (
    <nav
      aria-label="Main"
      className="shrink-0 border-b border-edge-subtle bg-surface"
    >
      <div className="page flex h-[60px] items-center gap-4 text-[15px] md:h-[70px] md:gap-7 md:text-base">
        <Link to="/" className="mr-auto flex h-11 shrink-0 items-center">
          <Logo className="h-[26px] md:h-[30px]" />
        </Link>
        <Link
          to="/login"
          className={`${TEXT_LINK} ${
            pathname === '/login' ? 'max-lg:hidden' : ''
          } ${isLanding ? 'max-[359px]:hidden' : ''}`}
        >
          Sign in
        </Link>
        <Link
          to="/register"
          className={`${TEXT_LINK} ${
            isLanding ? OUTLINED : OUTLINED_WHEN_WIDE
          } ${pathname === '/register' ? 'max-lg:hidden' : ''}`}
        >
          Create account
        </Link>
      </div>
    </nav>
  );
}

const GUEST_PAGES = ['/', '/login', '/register'];

export default function PublicLayout() {
  const { pathname } = useLocation();
  const { isAuthenticated, isProbablySignedIn } = useAuth();

  // Signed-in people pass through here on their way to the backlog.
  if (isProbablySignedIn && GUEST_PAGES.includes(pathname)) {
    return isAuthenticated ? <Outlet /> : <SlowStart />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicBar pathname={pathname} />
      <main className="flex flex-1 flex-col">
        <ErrorBoundary resetKey={pathname} wayOut={START_PAGE}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <SiteCredit />
    </div>
  );
}
