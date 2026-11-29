import { Bookmark, Compass, Home, Radio, Upload } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/live', label: 'Live', icon: Radio },
  { to: '/browse', label: 'Browse', icon: Compass },
  { to: '/my-list', label: 'My List', icon: Bookmark },
  { to: '/studio', label: 'Studio', icon: Upload },
];

export function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Primary">
      {TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
          <Icon size={22} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
