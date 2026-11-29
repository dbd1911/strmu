import { Search, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from './Logo';
import { useMedia } from '../lib/hooks';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/live', label: 'Live TV' },
  { to: '/browse/movies', label: 'Movies' },
  { to: '/browse/series', label: 'TV Shows' },
  { to: '/browse/creators', label: 'Creators' },
  { to: '/my-list', label: 'My List' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const input = useRef<HTMLInputElement>(null);
  const mobile = useMedia('(max-width: 900px)');

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!loc.pathname.startsWith('/search')) {
      setOpen(false);
      setQ('');
    }
  }, [loc.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => input.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submit = (v: string) => {
    setQ(v);
    nav(`/search?q=${encodeURIComponent(v)}`, { replace: loc.pathname.startsWith('/search') });
  };

  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="header-logo" aria-label="STRMU home">
          <Logo />
        </Link>
        <nav className="header-nav" aria-label="Primary">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label === 'Live TV' && <span className="live-dot" />}
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-right">
          <div className={`search-box${open ? ' open' : ''}`}>
            <button
              className="icon-btn ghost"
              aria-label="Search"
              onClick={() => {
                if (mobile) return nav('/search');
                setOpen(true);
                setTimeout(() => input.current?.focus(), 0);
              }}
            >
              <Search size={20} />
            </button>
            <input
              ref={input}
              value={q}
              placeholder="Movies, shows, creators…"
              onChange={(e) => submit(e.target.value)}
              onBlur={() => !q && setOpen(false)}
              aria-label="Search STRMU"
            />
            {open && q && (
              <button className="icon-btn ghost sm" aria-label="Clear search" onClick={() => submit('')}>
                <X size={16} />
              </button>
            )}
          </div>
          <Link to="/studio" className="btn btn-outline btn-sm header-studio">
            <Upload size={16} /> <span>Creator Studio</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
