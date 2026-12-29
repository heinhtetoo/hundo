import { Link, NavLink } from 'react-router-dom';
import { confirmLeaving } from '../lib/leaveGuard.js';
import { useAuth } from '../context/AuthContext.jsx';
import { GameSearch } from './GameSearch.jsx';
import { Logo } from './ui/Logo.jsx';

const LINKS = [
  { to: '/backlog', label: 'Backlog' },
  { to: '/discover', label: 'Discover' },
  { to: '/profile', label: 'Profile' },
];

function navLinkClass({ isActive }) {
  return [
    'flex h-full items-center border-b-2 pt-0.5 font-medium transition-colors',
    isActive
      ? 'border-brand text-content'
      : 'border-transparent text-content-muted hover:text-content',
  ].join(' ');
}

export default function Navbar() {
  const { logout } = useAuth();

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 z-40 border-b border-edge-subtle bg-surface"
    >
      <div className="page relative flex h-[60px] items-center gap-3 md:h-[70px] md:gap-8">
        <Link to="/backlog" className="flex h-11 shrink-0 items-center">
          <Logo className="h-[26px] md:h-[30px]" />
        </Link>
        <div className="hidden h-full gap-7 md:flex">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>
        <GameSearch />
        <button
          type="button"
          onClick={() => confirmLeaving(logout)}
          className="h-11 shrink-0 font-medium text-content-muted transition-colors hover:text-content"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
