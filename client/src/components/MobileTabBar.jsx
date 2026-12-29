import { NavLink } from 'react-router-dom';
import { Icon } from './ui/Icon.jsx';

const TABS = [
  { to: '/backlog', label: 'Backlog', icon: 'stack' },
  { to: '/discover', label: 'Discover', icon: 'compass' },
  { to: '/profile', label: 'Profile', icon: 'person' },
];

function tabClass({ isActive }) {
  return [
    'flex h-[72px] flex-1 flex-col items-center justify-center gap-1',
    isActive ? 'text-brand' : 'text-content-muted',
  ].join(' ');
}

export default function MobileTabBar() {
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-edge
                 bg-surface-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className={tabClass}>
          <Icon name={tab.icon} size={23} />
          <span className="text-[12.5px] font-semibold">{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
